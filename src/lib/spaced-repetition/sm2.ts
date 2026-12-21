import type {
  UILanguage,
  VocabItem,
  VocabKnowledgeStage,
  VocabPracticeActivityType,
  VocabReviewEntry,
  VocabStatus,
} from '../../types';

export type ReviewQuality = 1 | 2 | 3 | 4; // 1=Again, 2=Hard, 3=Good, 4=Easy

export const MAX_INTERVAL_DAYS = 365;
export const MAX_REVIEW_HISTORY = 20;
const DAY_MS = 24 * 60 * 60 * 1000;

export interface CalculateReviewOptions {
  now?: Date;
  mode?: VocabPracticeActivityType | 'flashcard';
}

function computeNextScheduleState(
  item: Pick<VocabItem, 'interval' | 'easeFactor' | 'repetitions' | 'status' | 'lapseCount'>,
  quality: ReviewQuality
): {
  interval: number;
  easeFactor: number;
  repetitions: number;
  status: VocabStatus;
  isCorrect: boolean;
  lapseCount: number;
} {
  const prevInterval = Math.max(0, item.interval ?? 0);
  const prevEase = Math.min(5.0, Math.max(1.3, item.easeFactor ?? 2.5));
  const prevReps = Math.max(0, item.repetitions ?? 0);
  const prevLapses = Math.max(0, item.lapseCount ?? 0);

  let interval = prevInterval;
  let repetitions = prevReps;
  let nextStatus: VocabStatus = item.status ?? 'new';
  let isCorrect = quality >= 3;
  let lapseCount = prevLapses;

  // Map 1..4 to SM-2 0..5 scale
  const qMap: Record<ReviewQuality, number> = {
    1: 1, // Again
    2: 3, // Hard
    3: 4, // Good
    4: 5, // Easy
  };
  const q = qMap[quality];

  if (quality === 1) {
    repetitions = 0;
    interval = 0.01; // ~15 minutes -> due again soon today
    nextStatus = 'learning';
    isCorrect = false;
    lapseCount = prevReps > 0 || prevInterval >= 1 ? prevLapses + 1 : prevLapses;
  } else {
    if (repetitions === 0) {
      interval = quality === 4 ? 4 : quality === 3 ? 1 : 0.5;
    } else if (repetitions === 1) {
      interval = quality === 4 ? 8 : quality === 3 ? 4 : 2;
    } else {
      const base = Math.max(1, prevInterval);
      const mult = quality === 2 ? 1.2 : quality === 4 ? prevEase * 1.3 : prevEase;
      interval = Math.max(1, Math.round(base * mult));
    }
    // Cap unrealistic multi-year intervals so words stay revisited periodically.
    interval = Math.min(MAX_INTERVAL_DAYS, interval);
    repetitions += 1;

    if (interval >= 21 && repetitions >= 3) {
      nextStatus = 'mastered';
    } else if (repetitions >= 2) {
      nextStatus = 'reviewing';
    } else {
      nextStatus = 'learning';
    }
  }

  const rawEase = prevEase + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  const easeFactor = Math.min(5.0, Math.max(1.3, Number(rawEase.toFixed(2))));

  return {
    interval,
    easeFactor,
    repetitions,
    status: nextStatus,
    isCorrect,
    lapseCount,
  };
}

/**
 * Returns how many days a word is overdue (0 if not due yet or never reviewed).
 */
export function getOverdueDays(item: VocabItem, now: Date = new Date()): number {
  if (!item.nextReviewDate || !item.lastReviewDate) return 0;
  const diffMs = now.getTime() - new Date(item.nextReviewDate).getTime();
  return diffMs > 0 ? Number((diffMs / DAY_MS).toFixed(2)) : 0;
}

/**
 * Computes an honest recall confidence score (0..100).
 * Accounts for repetition history, lapses, accuracy, and overdue decay —
 * a word ignored long past its interval never stays falsely "mastered".
 */
export function computeRecallConfidence(item: VocabItem, now: Date = new Date()): number {
  const correct = item.correctCount ?? 0;
  const incorrect = item.incorrectCount ?? 0;
  const total = correct + incorrect;
  const reps = item.repetitions ?? 0;
  const interval = item.interval ?? 0;
  const lapses = item.lapseCount ?? 0;

  if (total === 0 && !item.lastReviewDate) {
    return 0;
  }

  const accuracy = total > 0 ? correct / total : 0.5;
  const repScore = Math.min(1, reps / 5) * 40;
  const intervalScore = Math.min(1, interval / 30) * 30;
  const accuracyScore = accuracy * 30;
  const lapsePenalty = Math.min(25, lapses * 6);

  let raw = repScore + intervalScore + accuracyScore - lapsePenalty;

  const overdueDays = getOverdueDays(item, now);
  if (overdueDays > 0 && interval > 0) {
    // Gradual decay relative to the scheduled interval length
    const overdueRatio = overdueDays / Math.max(1, interval);
    const decay = Math.min(45, overdueRatio * 20);
    raw -= decay;
  }

  return Math.max(0, Math.min(100, Math.round(raw)));
}

/**
 * Derives an honest learner knowledge stage that avoids permanent mastery illusions.
 */
export function deriveVocabKnowledgeStage(
  item: VocabItem,
  now: Date = new Date()
): VocabKnowledgeStage {
  const correct = item.correctCount ?? 0;
  const incorrect = item.incorrectCount ?? 0;
  const total = correct + incorrect;
  const reps = item.repetitions ?? 0;
  const interval = item.interval ?? 0;
  const confidence = computeRecallConfidence(item, now);
  const overdueDays = getOverdueDays(item, now);

  if (item.acquisitionStage === 'encountered' && !item.createdAt && total === 0) {
    return 'encountered';
  }

  if (total === 0 && !item.lastReviewDate) {
    return 'saved';
  }

  // Repeated misses, recent lapse, or severely overdue word
  const recentHistory = item.reviewHistory ?? [];
  const lastEntry = recentHistory[recentHistory.length - 1];
  const lastFailed = lastEntry?.quality === 1;
  const severelyOverdue = interval >= 1 && overdueDays > Math.max(7, interval * 1.5);
  const poorAccuracy = total >= 2 && correct / total < 0.5;

  if (lastFailed || severelyOverdue || poorAccuracy) {
    return 'needs-review';
  }

  if (interval >= 21 && reps >= 3 && confidence >= 75 && !severelyOverdue) {
    return 'strongly-recalled';
  }

  if (interval >= 7 && reps >= 2 && confidence >= 55) {
    return 'familiar';
  }

  if (reps >= 2 || interval >= 2) {
    return 'in-review';
  }

  return 'learning';
}

/**
 * Returns whether a word is considered difficult / struggling.
 */
export function isDifficultWord(item: VocabItem, now: Date = new Date()): boolean {
  const correct = item.correctCount ?? 0;
  const incorrect = item.incorrectCount ?? 0;
  const total = correct + incorrect;
  const lapses = item.lapseCount ?? 0;
  if (lapses >= 2) return true;
  if (incorrect >= 2 && correct / Math.max(1, total) < 0.6) return true;
  const stage = deriveVocabKnowledgeStage(item, now);
  return stage === 'needs-review';
}

/**
 * SM-2 Spaced Repetition calculation adapted for Arabic vocabulary review.
 * Preserves full backward compatibility with Phase 1–3 callers while appending
 * bounded review history, tracking lapses, firstLearnedAt, and recallConfidence.
 */
export function calculateNextReview(
  item: VocabItem,
  quality: ReviewQuality,
  options: CalculateReviewOptions = {}
): Partial<VocabItem> {
  const now = options.now ?? new Date();
  const correctCount = item.correctCount ?? 0;
  const incorrectCount = item.incorrectCount ?? 0;

  const schedule = computeNextScheduleState(item, quality);
  const nextDate = new Date(now.getTime() + schedule.interval * DAY_MS);

  const historyEntry: VocabReviewEntry = {
    at: now.toISOString(),
    quality,
    intervalDays: schedule.interval,
    easeFactor: schedule.easeFactor,
    mode: options.mode ?? 'flashcard',
  };
  const nextHistory = [...(item.reviewHistory ?? []), historyEntry].slice(-MAX_REVIEW_HISTORY);

  const nextCorrect = schedule.isCorrect ? correctCount + 1 : correctCount;
  const nextIncorrect = schedule.isCorrect ? incorrectCount : incorrectCount + 1;
  const firstLearnedAt =
    item.firstLearnedAt ?? (quality >= 3 ? now.toISOString() : undefined);

  const projected: VocabItem = {
    ...item,
    interval: schedule.interval,
    easeFactor: schedule.easeFactor,
    repetitions: schedule.repetitions,
    status: schedule.status,
    correctCount: nextCorrect,
    incorrectCount: nextIncorrect,
    lapseCount: schedule.lapseCount,
    lastReviewDate: now.toISOString(),
    nextReviewDate: nextDate.toISOString(),
    firstLearnedAt,
    reviewHistory: nextHistory,
  };

  return {
    interval: schedule.interval,
    easeFactor: schedule.easeFactor,
    repetitions: schedule.repetitions,
    status: schedule.status,
    correctCount: nextCorrect,
    incorrectCount: nextIncorrect,
    lapseCount: schedule.lapseCount,
    lastReviewDate: now.toISOString(),
    nextReviewDate: nextDate.toISOString(),
    firstLearnedAt,
    acquisitionStage: 'reviewed',
    recallConfidence: computeRecallConfidence(projected, now),
    reviewHistory: nextHistory,
  };
}

/**
 * Predicts exact next-interval labels for each rating button based on the actual word state.
 */
export function previewReviewIntervals(
  item: VocabItem,
  lang: UILanguage
): Record<ReviewQuality, string> {
  return {
    1: formatIntervalLabel(computeNextScheduleState(item, 1).interval, lang),
    2: formatIntervalLabel(computeNextScheduleState(item, 2).interval, lang),
    3: formatIntervalLabel(computeNextScheduleState(item, 3).interval, lang),
    4: formatIntervalLabel(computeNextScheduleState(item, 4).interval, lang),
  };
}

export function isWordDueForReview(item: VocabItem, now: Date = new Date()): boolean {
  if (!item.nextReviewDate) return true;
  return new Date(item.nextReviewDate).getTime() <= now.getTime();
}

export function formatIntervalLabel(intervalDays: number | undefined, lang: UILanguage): string {
  if (!intervalDays || intervalDays < 0.05) {
    if (lang === 'ar') return 'قريباً';
    if (lang === 'fr') return 'Bientôt';
    if (lang === 'es') return 'Pronto';
    return 'Soon';
  }
  if (intervalDays < 1) {
    const hrs = Math.max(1, Math.round(intervalDays * 24));
    return lang === 'ar' ? `${hrs} س` : `${hrs}h`;
  }
  if (intervalDays < 30) {
    const d = Math.round(intervalDays);
    if (lang === 'ar') return `${d} ي`;
    if (lang === 'fr') return `${d}j`;
    return `${d}d`;
  }
  const m = Math.round(intervalDays / 30);
  if (lang === 'ar') return `${m} ش`;
  if (lang === 'fr') return `${m} mois`;
  return `${m}mo`;
}
