import { isWordDueForReview } from '../spaced-repetition/sm2';
import { analyzeExerciseAttempts } from '../lessons/analytics';
import { getLocalizedValue } from './localize';
import { resolveMissingPrerequisites } from './prerequisites';
import { getEnrichedLessons, getSuggestedPathOrder, getSkillMetadata } from './service';
import type {
  CurriculumSkillId,
  EnrichedLesson,
  ExerciseAttemptRecord,
  LessonProgress,
  LessonSession,
  LevelCode,
  RouteId,
  UILanguage,
  UserProfile,
  VocabItem,
} from '../../types';

export type PathRecommendationKind =
  | 'resume-lesson'
  | 'review-lesson'
  | 'reinforce-skill'
  | 'review-vocab'
  | 'next-lesson'
  | 'enrichment-lesson'
  | 'authentic-reading';

export interface PathRecommendation {
  id: string;
  priority: number;
  kind: PathRecommendationKind;
  title: string;
  reason: string;
  route: RouteId;
  params?: { lessonId?: string; readingId?: string; listeningId?: string; conversationId?: string };
  ctaLabel: string;
  skillFocus?: CurriculumSkillId[];
  level?: LevelCode;
  masteryNote?: string;
}

export interface SkillPerformanceSummary {
  skillId: CurriculumSkillId;
  attempts: number;
  correct: number;
  accuracy: number;
  hasSufficientEvidence: boolean;
}

/**
 * Computes honest per-skill performance from recorded attempts.
 * Never claims mastery from a single correct attempt (requires >= 3 attempts).
 */
export function computeSkillPerformance(
  exerciseAttempts: ExerciseAttemptRecord[]
): Record<CurriculumSkillId, SkillPerformanceSummary> {
  const buckets = new Map<CurriculumSkillId, { attempts: number; correct: number }>();

  const record = (skillId: CurriculumSkillId, isCorrect: boolean) => {
    const cur = buckets.get(skillId) ?? { attempts: 0, correct: 0 };
    cur.attempts += 1;
    if (isCorrect) cur.correct += 1;
    buckets.set(skillId, cur);
  };

  for (const attempt of exerciseAttempts) {
    switch (attempt.mistakeCategory) {
      case 'listening-comprehension':
        record('listening', attempt.isCorrect);
        break;
      case 'grammar-rule':
      case 'sentence-order':
        record('grammar', attempt.isCorrect);
        break;
      case 'diacritics-script':
        record('script-spelling', attempt.isCorrect);
        break;
      case 'vocab-recognition':
        record('vocabulary', attempt.isCorrect);
        break;
      case 'pronunciation':
        record('pronunciation', attempt.isCorrect);
        break;
      default:
        record('reading', attempt.isCorrect);
        break;
    }
  }

  const allSkills: CurriculumSkillId[] = [
    'reading',
    'listening',
    'speaking',
    'writing',
    'vocabulary',
    'grammar',
    'pronunciation',
    'script-spelling',
    'communication-interaction',
  ];

  const out = {} as Record<CurriculumSkillId, SkillPerformanceSummary>;
  for (const skillId of allSkills) {
    const b = buckets.get(skillId) ?? { attempts: 0, correct: 0 };
    out[skillId] = {
      skillId,
      attempts: b.attempts,
      correct: b.correct,
      accuracy: b.attempts > 0 ? Math.round((b.correct / b.attempts) * 100) : 0,
      hasSufficientEvidence: b.attempts >= 3,
    };
  }
  return out;
}

/**
 * Deterministic, explainable Arabic learning-path recommendation engine.
 * Requires zero AI calls and never claims mastery from a single attempt.
 */
export function getIntelligentPathRecommendations(params: {
  profile: UserProfile | null;
  lessonProgress: Record<string, LessonProgress>;
  lessonSessions: Record<string, LessonSession>;
  exerciseAttempts: ExerciseAttemptRecord[];
  vocabulary: VocabItem[];
  uiLang: UILanguage;
  lessons?: EnrichedLesson[];
}): PathRecommendation[] {
  const { profile, lessonProgress, lessonSessions, exerciseAttempts, vocabulary, uiLang } = params;
  const lessons = params.lessons ?? getSuggestedPathOrder();
  const learnerLevel: LevelCode = profile?.currentLevel ?? 'A0';
  const prereqNodes = lessons.map((l) => ({
    id: l.id,
    level: l.level,
    prerequisites: l.prerequisites,
  }));
  const overrides = new Set(
    Object.values(lessonSessions)
      .filter((s) => Boolean(s.metadata?.unlockedByOverride))
      .map((s) => s.lessonId)
  );

  const recs: PathRecommendation[] = [];

  // 1. Most recently active unfinished lesson
  const inProgress = lessons
    .filter((l) => {
      const s = lessonSessions[l.id];
      return (
        s &&
        s.completionStatus === 'in-progress' &&
        (s.currentStepIndex > 0 ||
          s.completedSectionIds.length > 0 ||
          Object.keys(s.exerciseAnswers).length > 0 ||
          s.timeSpentSeconds >= 10)
      );
    })
    .sort((a, b) =>
      (lessonSessions[b.id]?.lastActivityAt ?? '').localeCompare(
        lessonSessions[a.id]?.lastActivityAt ?? ''
      )
    );

  if (inProgress[0]) {
    const lesson = inProgress[0];
    recs.push({
      id: `resume-${lesson.id}`,
      priority: 1,
      kind: 'resume-lesson',
      title: getLocalizedValue(lesson.title, uiLang),
      reason:
        uiLang === 'ar'
          ? 'توقفت في منتصف هذا الدرس — الاستمرار من مكانك يحافظ على التركيز.'
          : uiLang === 'fr'
            ? 'Session en cours sauvegardée — reprenez où vous vous êtes arrêté.'
            : uiLang === 'es'
              ? 'Sesión guardada en progreso — continúa donde lo dejaste.'
              : 'You have saved progress in this lesson — pick up right where you left off.',
      route: 'lesson',
      params: { lessonId: lesson.id },
      ctaLabel:
        uiLang === 'ar' ? 'استئناف الدرس' : uiLang === 'fr' ? 'Reprendre' : uiLang === 'es' ? 'Reanudar' : 'Resume lesson',
      skillFocus: lesson.requiredSkills.slice(0, 2),
      level: lesson.level,
    });
  }

  // 2. Lessons flagged for review (below pass threshold)
  const needsReview = lessons.filter((l) => {
    const p = lessonProgress[l.id];
    const s = lessonSessions[l.id];
    const threshold = l.assessmentCriteria.minimumPassScore;
    return Boolean(
      p?.needsReview ||
        s?.completionStatus === 'needs-review' ||
        (p?.completed && (p.lastScore ?? p.bestScore) < threshold)
    );
  });

  if (needsReview[0]) {
    const lesson = needsReview[0];
    const lastScore = lessonProgress[lesson.id]?.lastScore ?? lessonProgress[lesson.id]?.bestScore;
    recs.push({
      id: `review-${lesson.id}`,
      priority: 2,
      kind: 'review-lesson',
      title: getLocalizedValue(lesson.title, uiLang),
      reason:
        uiLang === 'ar'
          ? `آخر نتيجة (${lastScore ?? 0}%) أقل من حد الإتقان (${lesson.assessmentCriteria.minimumPassScore}%). مراجعة سريعة ستقوّي الأساس.`
          : `Last score (${lastScore ?? 0}%) is below the ${lesson.assessmentCriteria.minimumPassScore}% target — a short review strengthens retention.`,
      route: 'lesson',
      params: { lessonId: lesson.id },
      ctaLabel:
        uiLang === 'ar' ? 'مراجعة الدرس' : uiLang === 'fr' ? 'Revoir' : uiLang === 'es' ? 'Repasar' : 'Review lesson',
      skillFocus: lesson.assessmentCriteria.requiredSkillIds,
      level: lesson.level,
      masteryNote:
        uiLang === 'ar'
          ? 'لا يُعدّ الدرس مُتقَناً من محاولة واحدة.'
          : 'Mastery requires consistent recall across multiple checks.',
    });
  }

  // 3. Repeated mistake / weakest skill reinforcement
  const analytics = analyzeExerciseAttempts(exerciseAttempts);
  const skillPerf = computeSkillPerformance(exerciseAttempts);
  const weakestSkill = Object.values(skillPerf)
    .filter((sp) => sp.attempts >= 2 && sp.accuracy < 75)
    .sort((a, b) => a.accuracy - b.accuracy)[0];

  if (weakestSkill) {
    const skillLabel = getLocalizedValue(getSkillMetadata(weakestSkill.skillId).label, uiLang);
    const route: RouteId =
      weakestSkill.skillId === 'listening'
        ? 'listening'
        : weakestSkill.skillId === 'vocabulary'
          ? 'review'
          : 'reading';

    recs.push({
      id: `skill-${weakestSkill.skillId}`,
      priority: 3,
      kind: 'reinforce-skill',
      title:
        uiLang === 'ar'
          ? `تقوية مهارة: ${skillLabel}`
          : uiLang === 'fr'
            ? `Renforcer : ${skillLabel}`
            : uiLang === 'es'
              ? `Reforzar: ${skillLabel}`
              : `Reinforce ${skillLabel}`,
      reason:
        uiLang === 'ar'
          ? `الدقة الحالية ${weakestSkill.accuracy}% من أصل ${weakestSkill.attempts} محاولات — تدريب مركّز قصير سيساعدك.`
          : `Current accuracy is ${weakestSkill.accuracy}% across ${weakestSkill.attempts} attempt(s) — targeted practice will help stabilize this skill.`,
      route,
      ctaLabel:
        uiLang === 'ar' ? 'بدء التدريب' : uiLang === 'fr' ? 'Pratiquer' : uiLang === 'es' ? 'Practicar' : 'Practice now',
      skillFocus: [weakestSkill.skillId],
    });
  } else if (analytics.topMistakeCategory && analytics.topMistakeCategory.count >= 2) {
    const route: RouteId =
      analytics.topMistakeCategory.category === 'listening-comprehension' ? 'listening' : 'reading';
    recs.push({
      id: `mistake-${analytics.topMistakeCategory.category}`,
      priority: 3,
      kind: 'reinforce-skill',
      title:
        uiLang === 'ar' ? 'مراجعة الأخطاء المتكررة' : 'Address repeated misses',
      reason:
        uiLang === 'ar'
          ? `تم رصد ${analytics.topMistakeCategory.count} أخطاء متكررة في التمارين الأخيرة.`
          : `${analytics.topMistakeCategory.count} repeated misses detected in recent exercises.`,
      route,
      ctaLabel: uiLang === 'ar' ? 'تدرّب الآن' : 'Practice',
    });
  }

  // 4. Spaced repetition due vocabulary
  const dueCount = vocabulary.filter((v) => isWordDueForReview(v)).length;
  if (dueCount >= 3) {
    recs.push({
      id: 'vocab-due',
      priority: 4,
      kind: 'review-vocab',
      title:
        uiLang === 'ar'
          ? `مراجعة ${dueCount} مفردة مستحقة`
          : `Review ${dueCount} due vocabulary card(s)`,
      reason:
        uiLang === 'ar'
          ? 'حان موعد مراجعة هذه الكلمات حسب التكرار المتباعد لتثبيتها.'
          : 'Spaced repetition indicates these Arabic words are ready to recall today.',
      route: 'review',
      ctaLabel: uiLang === 'ar' ? 'مراجعة المفردات' : 'Start review',
      skillFocus: ['vocabulary'],
    });
  }

  // 5. Next unlocked core lesson in monotonic CEFR order (A0 → A1 → A2 → B1)
  const completedCount = Object.values(lessonProgress).filter((p) => p.completed).length;
  const availableLessons = lessons.filter((l) => {
    if (lessonProgress[l.id]?.completed) return false;
    const node = { id: l.id, level: l.level, prerequisites: l.prerequisites };
    return resolveMissingPrerequisites(node, prereqNodes, lessonProgress, learnerLevel, overrides.has(l.id)).length === 0;
  });

  const nextCore =
    availableLessons.find((l) => l.role === 'core' && l.id !== inProgress[0]?.id) ??
    availableLessons.find((l) => l.id !== inProgress[0]?.id);

  if (nextCore) {
    const prereqsMet = nextCore.prerequisites.length > 0;
    recs.push({
      id: `next-${nextCore.id}`,
      priority: inProgress[0] ? 5 : 1,
      kind: nextCore.role === 'enrichment' ? 'enrichment-lesson' : 'next-lesson',
      title: getLocalizedValue(nextCore.title, uiLang),
      reason:
        completedCount === 0
          ? uiLang === 'ar'
            ? 'أفضل نقطة بداية لبناء أساس متين في الحروف والنطق.'
            : 'Best starting point for a clear foundation in Arabic script and sounds.'
          : prereqsMet
            ? uiLang === 'ar'
              ? `اكتملت المتطلبات السابقة لدرس مستوى ${nextCore.level} — أنت جاهز للمتابعة.`
              : `Prerequisites are satisfied for this ${nextCore.level} lesson — ready when you are.`
            : uiLang === 'ar'
              ? `الدرس التالي المناسب لمستواك الحالي (${nextCore.level}).`
              : `Next open lesson matched to your ${nextCore.level} progression.`,
      route: 'lesson',
      params: { lessonId: nextCore.id },
      ctaLabel:
        completedCount === 0
          ? uiLang === 'ar' ? 'ابدأ الدرس' : 'Start lesson'
          : uiLang === 'ar' ? 'افتح الدرس' : 'Open lesson',
      skillFocus: nextCore.requiredSkills.slice(0, 2),
      level: nextCore.level,
    });
  }

  return recs.sort((a, b) => a.priority - b.priority).slice(0, 4);
}

/**
 * Convenience helper exposing full enriched curriculum count for tests/UI.
 */
export function getAllAvailableLessonCount(): number {
  return getEnrichedLessons().length;
}
