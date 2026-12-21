import { LEVEL_INDEX } from '../../data/curriculum/levels';
import type {
  AssessmentBlueprint,
  AssessmentDimension,
  AssessmentHistoryRecord,
  AssessmentResult,
  ExerciseAttemptRecord,
  LevelCode,
} from '../../types';

/**
 * Generates targeted unit-check blueprint reusing the same adaptive assessment engine.
 */
export function createUnitAssessmentBlueprint(unitId: string, level: LevelCode): AssessmentBlueprint {
  return {
    id: `bp-unit-${unitId}`,
    type: 'unit-check',
    title: {
      en: `Unit Check (${level})`,
      fr: `Vérification d’unité (${level})`,
      es: `Control de unidad (${level})`,
      ar: `تحقّق من الوحدة (${level})`,
    },
    description: {
      en: 'A brief check covering the core concepts practiced in this unit.',
      ar: 'اختبار قصير يغطي المفاهيم الرئيسة في هذه الوحدة.',
    },
    dimensions: ['script-reading', 'vocabulary', 'grammar', 'listening', 'writing', 'communication'],
    minQuestions: 3,
    maxQuestions: 6,
    minItemsPerDimensionForEvidence: 1,
    targetUnitId: unitId,
    targetLevel: level,
    allowSkip: true,
    revealAnswersImmediately: true,
  };
}

/**
 * Generates a level reassessment blueprint for learners checking progress across a CEFR level.
 */
export function createLevelAssessmentBlueprint(level: LevelCode): AssessmentBlueprint {
  return {
    id: `bp-level-${level}`,
    type: 'level-check',
    title: {
      en: `${level} Proficiency Check`,
      fr: `Bilan de niveau ${level}`,
      es: `Evaluación de nivel ${level}`,
      ar: `تقييم مستوى ${level}`,
    },
    description: {
      en: `Checks balanced readiness across skills around level ${level}.`,
      ar: `يتحقق من الجاهزية المتوازنة عبر المهارات حول مستوى ${level}.`,
    },
    dimensions: ['script-reading', 'vocabulary', 'grammar', 'listening', 'writing', 'communication'],
    minQuestions: 6,
    maxQuestions: 10,
    minItemsPerDimensionForEvidence: 1,
    targetLevel: level,
    allowSkip: true,
    revealAnswersImmediately: false,
  };
}

/**
 * Detects recurring mistake concepts from Phase 1 attempts and creates a short
 * targeted remediation blueprint when needed (never interrupting active lessons).
 */
export function createRemediationBlueprint(
  exerciseAttempts: ExerciseAttemptRecord[]
): AssessmentBlueprint | null {
  const missCounts = new Map<string, number>();
  for (const att of exerciseAttempts) {
    if (!att.isCorrect && att.conceptKey) {
      missCounts.set(att.conceptKey, (missCounts.get(att.conceptKey) ?? 0) + 1);
    }
  }
  const topConcepts = Array.from(missCounts.entries())
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([concept]) => concept);

  if (topConcepts.length === 0) return null;

  return {
    id: `bp-remediation-${topConcepts[0]}`,
    type: 'remediation',
    title: {
      en: 'Targeted Skill Remediation',
      ar: 'مراجعة مركّزة للنقاط الصعبة',
    },
    description: {
      en: 'Short adaptive practice focused on concepts missed more than once recently.',
      ar: 'تدريب قصير يركّز على المفاهيم التي تكررت فيها الأخطاء مؤخراً.',
    },
    dimensions: ['script-reading', 'vocabulary', 'grammar', 'listening', 'writing', 'communication'],
    minQuestions: 3,
    maxQuestions: 5,
    minItemsPerDimensionForEvidence: 1,
    focusConceptKeys: topConcepts,
    allowSkip: true,
    revealAnswersImmediately: true,
  };
}

/**
 * Converts a full AssessmentResult into a compact localStorage/IndexedDB history record.
 */
export function toAssessmentHistoryRecord(result: AssessmentResult): AssessmentHistoryRecord {
  const skillScores: AssessmentHistoryRecord['skillScores'] = {};
  for (const dim of Object.keys(result.skillEstimates) as AssessmentDimension[]) {
    const est = result.skillEstimates[dim];
    skillScores[dim] = {
      level: est.estimatedLevel,
      accuracyPct: est.accuracyPct,
      evidenceStatus: est.evidenceStatus,
    };
  }

  return {
    id: result.id,
    date: result.completedAt.slice(0, 10),
    completedAt: result.completedAt,
    type: result.type,
    estimatedLevel: result.estimatedLevel,
    confidence: result.confidence,
    coveragePct: result.coveragePct,
    overallAccuracyPct: result.overallAccuracyPct,
    totalAnswered: result.totalAnswered,
    totalSkipped: result.totalSkipped,
    durationSeconds: result.durationSeconds,
    skillScores,
    conceptsNeedingAttention: result.conceptsNeedingAttention,
    recommendedStartLessonId: result.guidance.immediateStartLessonIds[0],
    explanationLanguage: result.explanationLanguage,
    targetUnitId: result.targetUnitId,
    targetLevel: result.targetLevel,
  };
}

/**
 * Compares two assessments honestly without exaggerating minor percentage fluctuations.
 */
export function compareAssessments(
  previous: AssessmentHistoryRecord,
  current: AssessmentHistoryRecord
): {
  levelDelta: number;
  accuracyDelta: number | null;
  summary: string;
} {
  const levelDelta = LEVEL_INDEX[current.estimatedLevel] - LEVEL_INDEX[previous.estimatedLevel];
  const accuracyDelta =
    current.overallAccuracyPct !== null && previous.overallAccuracyPct !== null
      ? current.overallAccuracyPct - previous.overallAccuracyPct
      : null;

  if (levelDelta > 0) {
    return {
      levelDelta,
      accuracyDelta,
      summary: `Estimated level moved up from ${previous.estimatedLevel} to ${current.estimatedLevel}.`,
    };
  }
  if (levelDelta < 0) {
    return {
      levelDelta,
      accuracyDelta,
      summary: `Latest estimate (${current.estimatedLevel}) is lower than before (${previous.estimatedLevel}) — a great chance to shore up foundations.`,
    };
  }
  if (accuracyDelta !== null && Math.abs(accuracyDelta) >= 8) {
    return {
      levelDelta: 0,
      accuracyDelta,
      summary:
        accuracyDelta > 0
          ? `Same level (${current.estimatedLevel}), with stronger accuracy (+${accuracyDelta}%).`
          : `Same level (${current.estimatedLevel}), with slightly lower accuracy (${accuracyDelta}%).`,
    };
  }
  return {
    levelDelta: 0,
    accuracyDelta,
    summary: `Consistent estimate at ${current.estimatedLevel} (minor fluctuations are normal).`,
  };
}
