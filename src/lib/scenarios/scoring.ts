import type { ConversationHistoryRecord } from '../database/db';
import type {
  CommunicationScenario,
  ScenarioActivity,
  ScenarioActivityAttempt,
  ScenarioProgressStatus,
} from '../../types/scenarios';

export interface ActivityEvaluationResult {
  isCorrect: boolean;
  score: number; // 0-100
  feedbackKey: 'best' | 'acceptable' | 'inappropriate' | 'correct' | 'incorrect';
  explanation: string;
}

export function evaluateScenarioOptionActivity(
  activity: Extract<
    ScenarioActivity,
    {
      kind:
        | 'complete-conversation'
        | 'natural-response'
        | 'what-would-you-say'
        | 'contextual-vocab'
        | 'comprehension';
    }
  >,
  selectedOptionId: string
): ActivityEvaluationResult {
  const option = activity.options.find((o) => o.id === selectedOptionId);
  const isExact = selectedOptionId === activity.correctOptionId;
  const isAcceptable =
    activity.kind === 'natural-response' &&
    Boolean(activity.acceptableOptionIds?.includes(selectedOptionId));

  if (isExact) {
    return {
      isCorrect: true,
      score: 100,
      feedbackKey: option?.appropriateness ?? 'best',
      explanation: option?.feedback.en ?? activity.explanation.en,
    };
  }
  if (isAcceptable) {
    return {
      isCorrect: true,
      score: 75,
      feedbackKey: 'acceptable',
      explanation: option?.feedback.en ?? activity.explanation.en,
    };
  }
  return {
    isCorrect: false,
    score: 0,
    feedbackKey: option?.appropriateness ?? 'inappropriate',
    explanation: option?.feedback.en ?? activity.explanation.en,
  };
}

export function evaluateArrangeDialogueActivity(
  activity: Extract<ScenarioActivity, { kind: 'arrange-dialogue' }>,
  submittedOrder: string[]
): ActivityEvaluationResult {
  if (submittedOrder.length !== activity.correctOrder.length) {
    return { isCorrect: false, score: 0, feedbackKey: 'incorrect', explanation: activity.explanation.en };
  }
  let matches = 0;
  for (let i = 0; i < activity.correctOrder.length; i += 1) {
    if (submittedOrder[i] === activity.correctOrder[i]) matches += 1;
  }
  const score = Math.round((matches / activity.correctOrder.length) * 100);
  const isCorrect = matches === activity.correctOrder.length;
  return {
    isCorrect,
    score,
    feedbackKey: isCorrect ? 'correct' : 'incorrect',
    explanation: activity.explanation.en,
  };
}

export function evaluateMatchSpeakerActivity(
  activity: Extract<ScenarioActivity, { kind: 'match-speaker' }>,
  assignments: Record<string, string>
): ActivityEvaluationResult {
  const total = activity.lines.length;
  if (total === 0) {
    return { isCorrect: false, score: 0, feedbackKey: 'incorrect', explanation: activity.explanation.en };
  }
  let correctCount = 0;
  for (const line of activity.lines) {
    if (assignments[line.id] === line.correctCharacterId) correctCount += 1;
  }
  const score = Math.round((correctCount / total) * 100);
  const isCorrect = correctCount === total;
  return {
    isCorrect,
    score,
    feedbackKey: isCorrect ? 'correct' : 'incorrect',
    explanation: activity.explanation.en,
  };
}

export function evaluateBuildResponseActivity(
  activity: Extract<ScenarioActivity, { kind: 'build-response' }>,
  submittedTokens: string[]
): ActivityEvaluationResult {
  const normalize = (arr: string[]) => arr.map((t) => t.trim()).join(' ');
  const submitted = normalize(submittedTokens);
  const accepted = [activity.correctOrder, ...(activity.acceptedOrders ?? [])].map(normalize);
  const isCorrect = accepted.includes(submitted);
  return {
    isCorrect,
    score: isCorrect ? 100 : 0,
    feedbackKey: isCorrect ? 'correct' : 'incorrect',
    explanation: activity.explanation.en,
  };
}

export function computeActivityAggregateScore(
  results: Record<string, ScenarioActivityAttempt>,
  activities: ScenarioActivity[]
): {
  overallScore: number;
  comprehensionScore: number | undefined;
  answeredCount: number;
  correctCount: number;
} {
  const answered = activities.filter((a) => Boolean(results[a.id]));
  if (answered.length === 0) {
    return { overallScore: 0, comprehensionScore: undefined, answeredCount: 0, correctCount: 0 };
  }
  const sum = answered.reduce((acc, a) => acc + (results[a.id]?.score ?? 0), 0);
  const correctCount = answered.filter((a) => results[a.id]?.isCorrect).length;

  const compActs = answered.filter((a) => a.kind === 'comprehension');
  const comprehensionScore =
    compActs.length > 0
      ? Math.round(compActs.reduce((acc, a) => acc + (results[a.id]?.score ?? 0), 0) / compActs.length)
      : undefined;

  return {
    overallScore: Math.round(sum / answered.length),
    comprehensionScore,
    answeredCount: answered.length,
    correctCount,
  };
}

/**
 * Computes an honest status for a communication scenario.
 * Never marks a scenario as "strong-performance" merely for opening or completing it once.
 */
export function computeScenarioStatus(
  scenario: CommunicationScenario,
  record?: ConversationHistoryRecord
): ScenarioProgressStatus {
  if (!record) return 'not-started';
  const results = record.activityResults ?? {};
  const answeredCount = scenario.activities.filter((a) => Boolean(results[a.id])).length;
  const required = Math.max(1, scenario.assessmentCriteria.requiredActivityCount);

  if (!record.completed && answeredCount === 0 && !record.rolePlayCompleted) {
    if ((record.currentTurnIndex ?? 0) > 0) return 'in-progress';
    return 'started';
  }

  if (answeredCount > 0) {
    const score =
      record.activityScore ??
      computeActivityAggregateScore(results, scenario.activities).overallScore;

    if (answeredCount < required && !record.completed) {
      return 'in-progress';
    }
    if (score < scenario.assessmentCriteria.minimumPassScore) {
      return 'needs-practice';
    }
    if (
      score >= scenario.assessmentCriteria.strongPerformanceScore &&
      (record.rolePlayCompleted || answeredCount >= scenario.activities.length)
    ) {
      return 'strong-performance';
    }
    if (record.completed) {
      return 'completed';
    }
    return 'in-progress';
  }

  return record.completed ? 'completed' : 'in-progress';
}
