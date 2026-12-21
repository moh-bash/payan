import { LEVEL_INDEX } from '../../data/curriculum/levels';
import { getSuggestedPathOrder } from '../curriculum/service';
import type {
  AssessmentDimension,
  CurriculumPlacementGuidance,
  CurriculumSkillId,
  KnowledgeClassification,
  LevelCode,
  LessonProgress,
  ScoredAssessmentResponse,
  SkillProficiencyEstimate,
} from '../../types';

function dimensionToCurriculumSkills(dimension: AssessmentDimension): CurriculumSkillId[] {
  switch (dimension) {
    case 'script-reading':
      return ['script-spelling', 'reading'];
    case 'vocabulary':
      return ['vocabulary'];
    case 'grammar':
      return ['grammar'];
    case 'listening':
      return ['listening', 'pronunciation'];
    case 'writing':
      return ['writing'];
    case 'communication':
      return ['communication-interaction', 'speaking'];
  }
}

/**
 * Maps assessment evidence onto the Phase 2 Arabic curriculum.
 * Strictly distinguishes demonstrated / inferred / untested / completed knowledge
 * and never auto-marks skipped lessons as mastered.
 */
export function buildCurriculumPlacementGuidance(params: {
  estimatedLevel: LevelCode;
  skillEstimates: Record<AssessmentDimension, SkillProficiencyEstimate>;
  conceptsNeedingAttention: string[];
  responses: ScoredAssessmentResponse[];
  lessonProgress: Record<string, LessonProgress>;
}): CurriculumPlacementGuidance {
  const { estimatedLevel, skillEstimates, conceptsNeedingAttention, responses, lessonProgress } = params;
  const lessons = getSuggestedPathOrder();
  const estRank = LEVEL_INDEX[estimatedLevel];

  // Effective curriculum start caps at B1 because B2–C2 are planned levels with no published lessons yet
  const effectiveLevel: LevelCode = estRank > LEVEL_INDEX['B1'] ? 'B1' : estimatedLevel;
  const effectiveRank = LEVEL_INDEX[effectiveLevel];

  const demonstratedConcepts = new Set(
    responses.filter((r) => !r.skipped && r.scoreRatio >= 0.75).map((r) => r.conceptKey)
  );
  const weakConceptSet = new Set(conceptsNeedingAttention);

  const weakDimensions = (Object.values(skillEstimates) as SkillProficiencyEstimate[])
    .filter((s) => s.answeredCount > 0 && (s.accuracyPct ?? 100) < 65)
    .map((s) => s.dimension);
  const weakCurriculumSkills = new Set(weakDimensions.flatMap(dimensionToCurriculumSkills));

  const lessonClassifications: Record<string, KnowledgeClassification> = {};
  const immediateStartLessonIds: string[] = [];
  const demonstratedPrereqLessonIds: string[] = [];
  const foundationalDoNotSkipIds: string[] = [];
  const weakSkillLessonIds: string[] = [];
  const enrichmentLessonIds: string[] = [];

  for (const lesson of lessons) {
    const lessonRank = LEVEL_INDEX[lesson.level];
    const hasCompleted = Boolean(lessonProgress[lesson.id]?.completed);
    const matchesDemonstratedConcept = lesson.grammarConcepts.some((c) => demonstratedConcepts.has(c));
    const matchesWeakConcept = lesson.grammarConcepts.some((c) => weakConceptSet.has(c));
    const matchesWeakSkill = lesson.requiredSkills.some((sk) => weakCurriculumSkills.has(sk));

    if (hasCompleted) {
      lessonClassifications[lesson.id] = 'completed';
    } else if (matchesDemonstratedConcept && !matchesWeakConcept) {
      lessonClassifications[lesson.id] = 'demonstrated';
      demonstratedPrereqLessonIds.push(lesson.id);
    } else if (lessonRank < effectiveRank && !matchesWeakConcept) {
      lessonClassifications[lesson.id] = 'inferred';
    } else {
      lessonClassifications[lesson.id] = 'untested';
    }

    // Foundational lessons (script/vowels/nominal sentences) with weak evidence shouldn't be skipped blindly
    if (
      (lesson.id === 'ar-l1' || lesson.id === 'ar-l2' || lesson.id === 'ar-l4') &&
      !hasCompleted &&
      (matchesWeakConcept ||
        skillEstimates['script-reading'].evidenceStatus === 'insufficient-evidence' ||
        (skillEstimates['script-reading'].accuracyPct ?? 0) < 70 ||
        (lesson.id === 'ar-l4' && (skillEstimates.grammar.accuracyPct ?? 0) < 65))
    ) {
      foundationalDoNotSkipIds.push(lesson.id);
    }

    if (lesson.level === effectiveLevel && !hasCompleted && lesson.role === 'core') {
      immediateStartLessonIds.push(lesson.id);
    }
    if (
      !hasCompleted &&
      lessonRank <= effectiveRank &&
      (matchesWeakConcept || (matchesWeakSkill && lessonRank === effectiveRank))
    ) {
      weakSkillLessonIds.push(lesson.id);
    }
    if (!hasCompleted && lesson.role === 'enrichment' && lessonRank <= effectiveRank) {
      enrichmentLessonIds.push(lesson.id);
    }
  }

  // Fallback: ensure there's always at least one concrete starting lesson
  if (immediateStartLessonIds.length === 0 && lessons[0]) {
    const firstOpen = lessons.find((l) => !lessonProgress[l.id]?.completed) ?? lessons[0];
    immediateStartLessonIds.push(firstOpen.id);
  }

  const explanation =
    estRank > LEVEL_INDEX['B1']
      ? {
          en: `Your placement signal reached ${estimatedLevel}. Because B2–C2 lessons are still planned, we recommend entering at B1 while keeping foundational review optional.`,
          fr: `Votre estimation atteint ${estimatedLevel}. Les niveaux B2–C2 étant encore planifiés, nous recommandons de commencer en B1.`,
          es: `Tu estimación alcanzó ${estimatedLevel}. Como B2–C2 aún están planificados, recomendamos iniciar en B1.`,
          ar: `وصل تقديرك إلى ${estimatedLevel}. ولأن مستويات B2–C2 قيد الإعداد، ننصح بالبدء من مستوى B1 حالياً.`,
        }
      : {
          en: `Start in ${effectiveLevel} lessons immediately. Lower-level items you didn't directly test are marked as inferred rather than mastered so you can revisit any gap anytime.`,
          fr: `Commencez directement par les leçons ${effectiveLevel}. Les points non testés ne sont jamais marqués comme maîtrisés automatiquement.`,
          es: `Empieza en las lecciones de ${effectiveLevel}. Los temas no evaluados no se marcan automáticamente como dominados.`,
          ar: `ابدأ مباشرة بدروس مستوى ${effectiveLevel}. لا تُعدّ الدروس غير المختبرة متقَنة تلقائياً ويمكنك مراجعتها متى شئت.`,
        };

  return {
    recommendedLevel: estimatedLevel,
    immediateStartLessonIds: immediateStartLessonIds.slice(0, 3),
    demonstratedPrereqLessonIds: demonstratedPrereqLessonIds.slice(0, 4),
    foundationalDoNotSkipIds: Array.from(new Set(foundationalDoNotSkipIds)).slice(0, 3),
    weakSkillLessonIds: Array.from(new Set(weakSkillLessonIds)).slice(0, 4),
    enrichmentLessonIds: enrichmentLessonIds.slice(0, 3),
    lessonClassifications,
    explanation,
  };
}
