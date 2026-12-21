import { checkOrderAnswer, evaluateTextAnswer } from '../exercises/scoring';
import { normalizeForMatch } from '../utilities/tokenize';
import type {
  AssessmentQuestion,
  AssessmentResponseInput,
  ScoredAssessmentResponse,
} from '../../types';

/**
 * Scores a single assessment response across all 11 supported question types.
 * Reuses Phase 1 Arabic-aware evaluation (tashkīl/hamza/variant/near-miss handling).
 * Never treats skipped or empty responses as correct.
 */
export function scoreAssessmentResponse(
  question: AssessmentQuestion,
  input: AssessmentResponseInput,
  answeredAt = new Date().toISOString()
): ScoredAssessmentResponse {
  const timeSpentSeconds = Math.max(0, Math.round(input.timeSpentSeconds ?? 0));

  if (input.skipped || input.audioUnavailable) {
    return {
      questionId: question.id,
      type: question.type,
      dimension: question.dimension,
      level: question.level,
      difficulty: question.difficulty,
      conceptKey: question.conceptKey,
      skipped: true,
      audioUnavailable: input.audioUnavailable,
      isCorrect: false,
      scoreRatio: 0,
      submittedSummary: input.audioUnavailable ? '[audio-unavailable]' : '[skipped]',
      matchKind: 'skipped',
      timeSpentSeconds,
      answeredAt,
    };
  }

  // Option-based types
  if (
    question.type === 'multiple-choice' ||
    question.type === 'true-false' ||
    question.type === 'image-id' ||
    question.type === 'listening-comprehension' ||
    question.type === 'reading-comprehension' ||
    question.type === 'contextual-dialogue'
  ) {
    const picked = input.selectedOptionId ?? '';
    const isCorrect = Boolean(picked && question.correctOptionId && picked === question.correctOptionId);
    const optText = question.options?.find((o) => o.id === picked)?.text ?? picked;
    return {
      questionId: question.id,
      type: question.type,
      dimension: question.dimension,
      level: question.level,
      difficulty: question.difficulty,
      conceptKey: question.conceptKey,
      skipped: false,
      isCorrect,
      scoreRatio: isCorrect ? 1 : 0,
      submittedSummary: optText,
      matchKind: !picked ? 'empty' : isCorrect ? 'exact' : 'incorrect',
      timeSpentSeconds,
      answeredAt,
    };
  }

  // Word matching (supports partial credit)
  if (question.type === 'word-matching') {
    const pairs = question.matchingPairs ?? [];
    const submitted = input.matchedPairs ?? [];
    if (!pairs.length) {
      return {
        questionId: question.id,
        type: question.type,
        dimension: question.dimension,
        level: question.level,
        difficulty: question.difficulty,
        conceptKey: question.conceptKey,
        skipped: false,
        isCorrect: false,
        scoreRatio: 0,
        submittedSummary: '',
        matchKind: 'empty',
        timeSpentSeconds,
        answeredAt,
      };
    }

    let matchedCorrect = 0;
    for (const pair of pairs) {
      if (submitted.some((s) => s.leftId === pair.id && s.rightId === pair.id)) {
        matchedCorrect += 1;
      }
    }
    const ratio = matchedCorrect / pairs.length;
    const isCorrect = matchedCorrect === pairs.length;
    return {
      questionId: question.id,
      type: question.type,
      dimension: question.dimension,
      level: question.level,
      difficulty: question.difficulty,
      conceptKey: question.conceptKey,
      skipped: false,
      isCorrect,
      scoreRatio: Number(ratio.toFixed(2)),
      submittedSummary: `${matchedCorrect}/${pairs.length}`,
      matchKind: isCorrect ? 'exact' : matchedCorrect > 0 ? 'partial-rubric' : 'incorrect',
      timeSpentSeconds,
      answeredAt,
    };
  }

  // Sentence order
  if (question.type === 'sentence-order') {
    const ordered = input.orderedWords ?? [];
    const expected = question.correctOrder ?? [];
    const isCorrect = checkOrderAnswer(ordered, expected);
    return {
      questionId: question.id,
      type: question.type,
      dimension: question.dimension,
      level: question.level,
      difficulty: question.difficulty,
      conceptKey: question.conceptKey,
      skipped: false,
      isCorrect,
      scoreRatio: isCorrect ? 1 : 0,
      submittedSummary: ordered.join(' '),
      matchKind: !ordered.length ? 'empty' : isCorrect ? 'exact' : 'incorrect',
      timeSpentSeconds,
      answeredAt,
    };
  }

  // Fill-in-the-blank, sentence-construction, short-written
  const rawText = (input.textAnswer ?? '').trim();
  const accepted = [
    ...(question.acceptedAnswers ?? []),
    ...(question.correctAnswer ? [question.correctAnswer] : []),
  ];

  if (accepted.length > 0) {
    const evalResult = evaluateTextAnswer(rawText, accepted, {
      preserveTashkeel: question.preserveTashkeel,
    });
    if (evalResult.isCorrect) {
      return {
        questionId: question.id,
        type: question.type,
        dimension: question.dimension,
        level: question.level,
        difficulty: question.difficulty,
        conceptKey: question.conceptKey,
        skipped: false,
        isCorrect: true,
        scoreRatio: 1,
        submittedSummary: rawText,
        matchKind: evalResult.matchKind,
        diacriticWarning: evalResult.diacriticWarning,
        timeSpentSeconds,
        answeredAt,
      };
    }

    // If open-response has requiredKeywords rubric, grant transparent partial/full check
    if (question.requiredKeywords && question.requiredKeywords.length > 0 && rawText.length > 0) {
      const normText = normalizeForMatch(rawText);
      const hits = question.requiredKeywords.filter((kw) =>
        normText.includes(normalizeForMatch(kw))
      ).length;
      const ratio = hits / question.requiredKeywords.length;
      return {
        questionId: question.id,
        type: question.type,
        dimension: question.dimension,
        level: question.level,
        difficulty: question.difficulty,
        conceptKey: question.conceptKey,
        skipped: false,
        isCorrect: ratio >= 1,
        scoreRatio: Number(ratio.toFixed(2)),
        submittedSummary: rawText,
        matchKind: ratio >= 1 ? 'variant' : ratio > 0 ? 'partial-rubric' : evalResult.matchKind,
        diacriticWarning: evalResult.diacriticWarning,
        timeSpentSeconds,
        answeredAt,
      };
    }

    return {
      questionId: question.id,
      type: question.type,
      dimension: question.dimension,
      level: question.level,
      difficulty: question.difficulty,
      conceptKey: question.conceptKey,
      skipped: false,
      isCorrect: false,
      scoreRatio: evalResult.matchKind === 'near-miss' ? 0.25 : 0,
      submittedSummary: rawText,
      matchKind: evalResult.matchKind,
      diacriticWarning: evalResult.diacriticWarning,
      timeSpentSeconds,
      answeredAt,
    };
  }

  // Open-ended short-written evaluated strictly with transparent keyword rubric (offline, no AI)
  if (!rawText) {
    return {
      questionId: question.id,
      type: question.type,
      dimension: question.dimension,
      level: question.level,
      difficulty: question.difficulty,
      conceptKey: question.conceptKey,
      skipped: false,
      isCorrect: false,
      scoreRatio: 0,
      submittedSummary: '',
      matchKind: 'empty',
      timeSpentSeconds,
      answeredAt,
    };
  }

  const keywords = question.requiredKeywords ?? [];
  if (keywords.length > 0) {
    const normText = normalizeForMatch(rawText);
    const hits = keywords.filter((kw) => normText.includes(normalizeForMatch(kw))).length;
    const ratio = hits / keywords.length;
    return {
      questionId: question.id,
      type: question.type,
      dimension: question.dimension,
      level: question.level,
      difficulty: question.difficulty,
      conceptKey: question.conceptKey,
      skipped: false,
      isCorrect: ratio >= 0.75,
      scoreRatio: Number(ratio.toFixed(2)),
      submittedSummary: rawText,
      matchKind: ratio >= 0.75 ? 'partial-rubric' : ratio > 0 ? 'partial-rubric' : 'incorrect',
      timeSpentSeconds,
      answeredAt,
    };
  }

  return {
    questionId: question.id,
    type: question.type,
    dimension: question.dimension,
    level: question.level,
    difficulty: question.difficulty,
    conceptKey: question.conceptKey,
    skipped: false,
    isCorrect: false,
    scoreRatio: 0,
    submittedSummary: rawText,
    matchKind: 'incorrect',
    timeSpentSeconds,
    answeredAt,
  };
}
