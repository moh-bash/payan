import { ASSESSMENT_DIMENSION_LABELS } from '../../data/assessments/questionBank';
import { ARABIC_LEVEL_ORDER, LEVEL_INDEX } from '../../data/curriculum/levels';
import { buildCurriculumPlacementGuidance } from './curriculumBridge';
import { scoreAssessmentResponse } from './scoring';
import type {
  AdaptiveSessionState,
  AssessmentBlueprint,
  AssessmentDimension,
  AssessmentQuestion,
  AssessmentResponseInput,
  AssessmentResult,
  LevelCode,
  LessonProgress,
  LocalizedText,
  ScoredAssessmentResponse,
  SkillProficiencyEstimate,
  UILanguage,
} from '../../types';

const DIFFICULTY_MIN = 1;
const DIFFICULTY_MAX = 7;

export function difficultyToLevel(score: number): LevelCode {
  if (score < 1.8) return 'A0';
  if (score < 2.8) return 'A1';
  if (score < 3.8) return 'A2';
  if (score < 4.8) return 'B1';
  if (score < 5.7) return 'B2';
  if (score < 6.5) return 'C1';
  return 'C2';
}

export function levelToInitialDifficulty(level?: LevelCode): number {
  switch (level) {
    case 'A1':
      return 2.0;
    case 'A2':
      return 2.8;
    case 'B1':
      return 3.6;
    case 'B2':
      return 4.4;
    case 'C1':
      return 5.2;
    case 'C2':
      return 6.0;
    case 'A0':
    default:
      return 1.6;
  }
}

function emptyDimensionCounts(): Record<AssessmentDimension, number> {
  return {
    'script-reading': 0,
    vocabulary: 0,
    grammar: 0,
    listening: 0,
    writing: 0,
    communication: 0,
  };
}

/**
 * Deterministic, transparent rule-based adaptive question selector.
 * Note: This is NOT calibrated IRT — it balances blueprint skill coverage,
 * avoids repeating concepts, handles missing Arabic audio gracefully,
 * and adjusts difficulty gently based on rolling performance.
 */
export function selectNextQuestion(
  state: AdaptiveSessionState,
  questionBank: AssessmentQuestion[]
): AssessmentQuestion | null {
  const { blueprint, askedQuestionIds, testedConceptKeys, dimensionCounts, abilityEstimate } = state;

  const askedSet = new Set(askedQuestionIds);
  const testedConceptSet = new Set(testedConceptKeys);

  let pool = questionBank.filter((q) => {
    if (askedSet.has(q.id)) return false;
    if (!blueprint.dimensions.includes(q.dimension)) return false;
    if (!state.audioAvailable && q.type === 'listening-comprehension') return false;
    if (blueprint.targetUnitId && q.unitId && q.unitId !== blueprint.targetUnitId) return false;
    if (
      blueprint.focusConceptKeys &&
      blueprint.focusConceptKeys.length > 0 &&
      !blueprint.focusConceptKeys.includes(q.conceptKey)
    ) {
      return false;
    }
    return true;
  });

  // Relax focusConceptKeys if the exact filtered pool runs empty
  if (pool.length === 0 && blueprint.focusConceptKeys?.length) {
    pool = questionBank.filter(
      (q) =>
        !askedSet.has(q.id) &&
        blueprint.dimensions.includes(q.dimension) &&
        (state.audioAvailable || q.type !== 'listening-comprehension')
    );
  }

  // Relax targetUnitId if unit-only items are exhausted
  if (pool.length === 0 && blueprint.targetUnitId) {
    pool = questionBank.filter(
      (q) =>
        !askedSet.has(q.id) &&
        blueprint.dimensions.includes(q.dimension) &&
        (state.audioAvailable || q.type !== 'listening-comprehension')
    );
  }

  if (pool.length === 0) return null;

  // Prefer underrepresented dimensions in the blueprint
  const minCount = Math.min(...blueprint.dimensions.map((d) => {
    if (!state.audioAvailable && d === 'listening') return Number.MAX_SAFE_INTEGER;
    return dimensionCounts[d] ?? 0;
  }));

  const scoredCandidates = pool.map((q) => {
    const dimCount = dimensionCounts[q.dimension] ?? 0;
    const isUnderrepresented = dimCount === minCount;
    const conceptAlreadyTested = testedConceptSet.has(q.conceptKey);
    const diffGap = Math.abs(q.difficulty - abilityEstimate);

    // Lower score = higher selection priority (deterministic tie-break by ID)
    const priorityScore =
      (isUnderrepresented ? 0 : 10) +
      dimCount * 1.8 +
      (conceptAlreadyTested ? 6 : 0) +
      diffGap * 1.5;

    return { q, priorityScore };
  });

  scoredCandidates.sort((a, b) => {
    if (a.priorityScore !== b.priorityScore) return a.priorityScore - b.priorityScore;
    return a.q.id.localeCompare(b.q.id);
  });

  return scoredCandidates[0]?.q ?? null;
}

export function createAdaptiveSession(params: {
  blueprint: AssessmentBlueprint;
  questionBank: AssessmentQuestion[];
  startingLevel?: LevelCode;
  audioAvailable?: boolean;
  startedAt?: string;
}): AdaptiveSessionState {
  const { blueprint, questionBank, startingLevel, audioAvailable = true } = params;
  const base: AdaptiveSessionState = {
    blueprint,
    startedAt: params.startedAt ?? new Date().toISOString(),
    abilityEstimate: levelToInitialDifficulty(startingLevel ?? blueprint.targetLevel),
    consecutiveCorrect: 0,
    consecutiveIncorrect: 0,
    askedQuestionIds: [],
    testedConceptKeys: [],
    dimensionCounts: emptyDimensionCounts(),
    responses: [],
    currentQuestionId: null,
    audioAvailable,
    isComplete: false,
  };

  const first = selectNextQuestion(base, questionBank);
  if (!first) {
    return { ...base, isComplete: true, stopReason: 'bank-exhausted' };
  }
  return { ...base, currentQuestionId: first.id };
}

function shouldStopSession(
  state: AdaptiveSessionState,
  nextCandidate: AssessmentQuestion | null
): AdaptiveSessionState['stopReason'] | null {
  if (state.responses.length >= state.blueprint.maxQuestions) {
    return 'max-questions';
  }
  if (!nextCandidate) {
    return 'bank-exhausted';
  }
  if (state.responses.length >= state.blueprint.minQuestions) {
    const activeDims = state.blueprint.dimensions.filter(
      (d) => state.audioAvailable || d !== 'listening'
    );
    const allCovered = activeDims.every(
      (d) =>
        state.responses.filter((r) => r.dimension === d && !r.skipped).length >=
        state.blueprint.minItemsPerDimensionForEvidence
    );
    if (allCovered && state.responses.length >= Math.min(state.blueprint.maxQuestions, 12)) {
      return 'sufficient-evidence';
    }
  }
  return null;
}

export function submitAdaptiveAnswer(
  state: AdaptiveSessionState,
  input: AssessmentResponseInput,
  questionBank: AssessmentQuestion[]
): AdaptiveSessionState {
  if (state.isComplete) return state;

  const question = questionBank.find((q) => q.id === input.questionId);
  if (!question) return state;

  const scored = scoreAssessmentResponse(question, input);

  let nextAbility = state.abilityEstimate;
  let nextCorrectStreak = state.consecutiveCorrect;
  let nextIncorrectStreak = state.consecutiveIncorrect;

  if (!scored.skipped) {
    if (scored.scoreRatio >= 0.75) {
      nextCorrectStreak += 1;
      nextIncorrectStreak = 0;
      // Gentle adaptive step up — avoids jumping wildly after a single lucky guess
      const step = nextCorrectStreak >= 2 ? 0.65 : 0.4;
      nextAbility = Math.min(DIFFICULTY_MAX, Number((nextAbility + step).toFixed(2)));
    } else if (scored.scoreRatio <= 0.25) {
      nextIncorrectStreak += 1;
      nextCorrectStreak = 0;
      const step = nextIncorrectStreak >= 2 ? 0.65 : 0.4;
      nextAbility = Math.max(DIFFICULTY_MIN, Number((nextAbility - step).toFixed(2)));
    } else {
      // Partial credit keeps estimate steady
      nextCorrectStreak = 0;
      nextIncorrectStreak = 0;
    }
  }

  const nextState: AdaptiveSessionState = {
    ...state,
    abilityEstimate: nextAbility,
    consecutiveCorrect: nextCorrectStreak,
    consecutiveIncorrect: nextIncorrectStreak,
    askedQuestionIds: [...state.askedQuestionIds, question.id],
    testedConceptKeys: state.testedConceptKeys.includes(question.conceptKey)
      ? state.testedConceptKeys
      : [...state.testedConceptKeys, question.conceptKey],
    dimensionCounts: {
      ...state.dimensionCounts,
      [question.dimension]: (state.dimensionCounts[question.dimension] ?? 0) + (scored.skipped ? 0 : 1),
    },
    responses: [...state.responses, scored],
    currentQuestionId: null,
  };

  const nextCandidate = selectNextQuestion(nextState, questionBank);
  const stopReason = shouldStopSession(nextState, nextCandidate);

  if (stopReason) {
    return {
      ...nextState,
      isComplete: true,
      stopReason,
      currentQuestionId: null,
    };
  }

  return {
    ...nextState,
    currentQuestionId: nextCandidate?.id ?? null,
  };
}

function buildSkillEstimate(
  dimension: AssessmentDimension,
  responses: ScoredAssessmentResponse[],
  minForEvidence: number
): SkillProficiencyEstimate {
  const label = ASSESSMENT_DIMENSION_LABELS[dimension];
  const dimAll = responses.filter((r) => r.dimension === dimension);
  const answered = dimAll.filter((r) => !r.skipped);
  const skipped = dimAll.filter((r) => r.skipped);
  const correctCount = answered.filter((r) => r.scoreRatio >= 0.75).length;

  if (answered.length === 0) {
    return {
      dimension,
      label,
      estimatedLevel: null,
      accuracyPct: null,
      answeredCount: 0,
      skippedCount: skipped.length,
      correctCount: 0,
      evidenceStatus: 'insufficient-evidence',
      confidence: 'low',
      note: {
        en: 'Not yet assessed reliably (no answered questions in this skill).',
        fr: 'Non évalué de façon fiable (aucune réponse dans cette compétence).',
        es: 'Aún no evaluado de forma fiable (sin respuestas en esta habilidad).',
        ar: 'لم يُقيَّم بعد بدقة كافية (لا توجد إجابات في هذه المهارة).',
      },
    };
  }

  const avgScore =
    answered.reduce((sum, r) => sum + r.scoreRatio, 0) / answered.length;
  const accuracyPct = Math.round(avgScore * 100);

  // Estimate dimension level conservatively from highest demonstrated item difficulty
  const masteredDiffs = answered
    .filter((r) => r.scoreRatio >= 0.75)
    .map((r) => r.difficulty);
  const avgDiff = answered.reduce((s, r) => s + r.difficulty, 0) / answered.length;

  let rawDimScore: number;
  if (masteredDiffs.length > 0) {
    rawDimScore = Math.max(...masteredDiffs) * 0.65 + avgDiff * 0.35;
    if (accuracyPct < 50) rawDimScore -= 0.7;
  } else {
    rawDimScore = Math.max(1, Math.min(...answered.map((r) => r.difficulty)) - 0.8);
  }

  const estimatedLevel = difficultyToLevel(Math.max(1, Math.min(7, rawDimScore)));
  const evidenceStatus: SkillProficiencyEstimate['evidenceStatus'] =
    answered.length >= Math.max(3, minForEvidence + 1)
      ? 'assessed'
      : answered.length >= minForEvidence
        ? 'preliminary'
        : 'insufficient-evidence';

  const confidence: SkillProficiencyEstimate['confidence'] =
    evidenceStatus === 'assessed'
      ? 'high'
      : evidenceStatus === 'preliminary'
        ? 'medium'
        : 'low';

  const note: LocalizedText =
    evidenceStatus === 'insufficient-evidence'
      ? {
          en: `Preliminary signal only (${answered.length} item answered) — more items needed before confirming mastery.`,
          fr: `Indice préliminaire uniquement (${answered.length} question) — plus de réponses nécessaires.`,
          es: `Señal preliminar únicamente (${answered.length} pregunta) — se necesitan más respuestas.`,
          ar: `مؤشر أولي فقط (${answered.length} سؤال) — نحتاج مزيداً من الأدلة لتأكيد المستوى.`,
        }
      : {
          en: `${accuracyPct}% accuracy across ${answered.length} item(s).`,
          fr: `${accuracyPct}% de réussite sur ${answered.length} question(s).`,
          es: `${accuracyPct}% de acierto en ${answered.length} pregunta(s).`,
          ar: `دقة ${accuracyPct}% عبر ${answered.length} سؤال.`,
        };

  return {
    dimension,
    label,
    estimatedLevel,
    accuracyPct,
    answeredCount: answered.length,
    skippedCount: skipped.length,
    correctCount,
    evidenceStatus,
    confidence,
    note,
  };
}

export function finalizeAssessmentResult(params: {
  state: AdaptiveSessionState;
  explanationLanguage: UILanguage;
  lessonProgress?: Record<string, LessonProgress>;
  completedAt?: string;
}): AssessmentResult {
  const { state, explanationLanguage, lessonProgress = {} } = params;
  const completedAt = params.completedAt ?? new Date().toISOString();
  const answered = state.responses.filter((r) => !r.skipped);
  const skipped = state.responses.filter((r) => r.skipped);

  const skillEstimates = {} as Record<AssessmentDimension, SkillProficiencyEstimate>;
  for (const dim of Object.keys(ASSESSMENT_DIMENSION_LABELS) as AssessmentDimension[]) {
    skillEstimates[dim] = buildSkillEstimate(
      dim,
      state.responses,
      state.blueprint.minItemsPerDimensionForEvidence
    );
  }

  const blueprintDims = state.blueprint.dimensions;
  const coveredDims = blueprintDims.filter(
    (d) => skillEstimates[d].evidenceStatus !== 'insufficient-evidence'
  );
  const coveragePct = blueprintDims.length
    ? Math.round((coveredDims.length / blueprintDims.length) * 100)
    : 0;

  const overallAccuracyPct = answered.length
    ? Math.round((answered.reduce((s, r) => s + r.scoreRatio, 0) / answered.length) * 100)
    : null;

  // Conservative overall estimate: avoid assigning high CEFR levels with weak evidence
  const rawOverall = difficultyToLevel(state.abilityEstimate);
  const estimatedLevel: LevelCode =
    answered.length < 3
      ? 'A0'
      : answered.length < 6 && LEVEL_INDEX[rawOverall] > LEVEL_INDEX['A2']
        ? 'A2'
        : rawOverall;

  const confidence: AssessmentResult['confidence'] =
    answered.length >= 10 && coveragePct >= 80
      ? 'high'
      : answered.length >= 6 && coveragePct >= 50
        ? 'medium'
        : 'low';

  const rankedSkills = blueprintDims
    .map((d) => skillEstimates[d])
    .filter((s) => s.answeredCount > 0 && s.accuracyPct !== null)
    .sort((a, b) => (b.accuracyPct ?? 0) - (a.accuracyPct ?? 0));

  const strongestDimensions = rankedSkills
    .filter((s) => (s.accuracyPct ?? 0) >= 65)
    .slice(0, 2)
    .map((s) => s.dimension);

  const weakestDimensions = [...rankedSkills]
    .reverse()
    .filter((s) => (s.accuracyPct ?? 0) < 70)
    .slice(0, 2)
    .map((s) => s.dimension);

  const conceptsNeedingAttention = Array.from(
    new Set(
      answered
        .filter((r) => r.scoreRatio < 0.75)
        .map((r) => r.conceptKey)
    )
  );

  const durationSeconds = state.responses.reduce((s, r) => s + r.timeSpentSeconds, 0);

  const guidance = buildCurriculumPlacementGuidance({
    estimatedLevel,
    skillEstimates,
    conceptsNeedingAttention,
    responses: answered,
    lessonProgress,
  });

  const summary: LocalizedText = {
    en: `Estimated Arabic starting level: ${estimatedLevel} (${confidence} confidence, ${coveragePct}% skill coverage).`,
    fr: `Niveau d’arabe estimé : ${estimatedLevel} (confiance ${confidence === 'high' ? 'élevée' : confidence === 'medium' ? 'moyenne' : 'faible'}, couverture ${coveragePct}%).`,
    es: `Nivel inicial estimado de árabe: ${estimatedLevel} (confianza ${confidence === 'high' ? 'alta' : confidence === 'medium' ? 'media' : 'baja'}, cobertura ${coveragePct}%).`,
    ar: `المستوى المبدئي المقدّر في العربية: ${estimatedLevel} (درجة الثقة: ${confidence === 'high' ? 'عالية' : confidence === 'medium' ? 'متوسطة' : 'منخفضة'}، تغطية المهارات: ${coveragePct}%).`,
  };

  const methodologyNote: LocalizedText = {
    en: 'This is a transparent rule-based adaptive estimate — not a calibrated IRT exam or formal certification. You can adjust your starting level anytime.',
    fr: 'Ce résultat est une estimation adaptative transparente fondée sur des règles — et non un examen certifié. Vous pouvez ajuster votre niveau à tout moment.',
    es: 'Esta es una estimación adaptativa transparente basada en reglas, no una certificación formal. Puedes ajustar tu nivel en cualquier momento.',
    ar: 'هذا تقدير تكيّفي إرشادي مبني على قواعد واضحة وليس شهادة رسمية. يمكنك تعديل مستواك في أي وقت.',
  };

  const id = `asm-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  // Ensure returned level exists in ARABIC_LEVEL_ORDER (safety invariant)
  const safeLevel = ARABIC_LEVEL_ORDER.includes(estimatedLevel) ? estimatedLevel : 'A0';

  return {
    id,
    type: state.blueprint.type,
    completedAt,
    explanationLanguage,
    estimatedLevel: safeLevel,
    confidence,
    coveragePct,
    totalQuestionsPresented: state.responses.length,
    totalAnswered: answered.length,
    totalSkipped: skipped.length,
    overallAccuracyPct,
    durationSeconds,
    skillEstimates,
    strongestDimensions,
    weakestDimensions,
    conceptsNeedingAttention,
    responses: state.responses,
    guidance,
    summary,
    methodologyNote,
    targetUnitId: state.blueprint.targetUnitId,
    targetLevel: state.blueprint.targetLevel,
  };
}
