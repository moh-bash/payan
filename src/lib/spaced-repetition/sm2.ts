import type { UILanguage, VocabItem, VocabStatus } from '../../types';

export type ReviewQuality = 1 | 2 | 3 | 4; // 1=Again, 2=Hard, 3=Good, 4=Easy

/**
 * SM-2 Spaced Repetition calculation adapted for language vocabulary review.
 */
export function calculateNextReview(item: VocabItem, quality: ReviewQuality): Partial<VocabItem> {
  const now = new Date();
  const prevInterval = item.interval ?? 0;
  const prevEase = item.easeFactor ?? 2.5;
  const prevReps = item.repetitions ?? 0;
  const correctCount = item.correctCount ?? 0;
  const incorrectCount = item.incorrectCount ?? 0;

  let interval = prevInterval;
  let easeFactor = prevEase;
  let repetitions = prevReps;
  let nextStatus: VocabStatus = item.status ?? 'new';
  let isCorrect = quality >= 3;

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
  } else {
    if (repetitions === 0) {
      interval = quality === 4 ? 4 : quality === 3 ? 1 : 0.5;
    } else if (repetitions === 1) {
      interval = quality === 4 ? 8 : quality === 3 ? 4 : 2;
    } else {
      const mult = quality === 2 ? 1.2 : quality === 4 ? easeFactor * 1.3 : easeFactor;
      interval = Math.max(1, Math.round(prevInterval * mult));
    }
    repetitions += 1;

    if (interval >= 21 && repetitions >= 3) {
      nextStatus = 'mastered';
    } else if (repetitions >= 2) {
      nextStatus = 'reviewing';
    } else {
      nextStatus = 'learning';
    }
  }

  easeFactor = Math.max(1.3, Number((prevEase + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))).toFixed(2)));

  const nextDate = new Date(now.getTime() + interval * 24 * 60 * 60 * 1000);

  return {
    interval,
    easeFactor,
    repetitions,
    status: nextStatus,
    correctCount: isCorrect ? correctCount + 1 : correctCount,
    incorrectCount: isCorrect ? incorrectCount : incorrectCount + 1,
    lastReviewDate: now.toISOString(),
    nextReviewDate: nextDate.toISOString(),
  };
}

export function isWordDueForReview(item: VocabItem, now: Date = new Date()): boolean {
  if (!item.nextReviewDate) return true;
  return new Date(item.nextReviewDate).getTime() <= now.getTime();
}

export function formatIntervalLabel(intervalDays: number | undefined, lang: UILanguage): string {
  if (!intervalDays || intervalDays < 0.1) {
    if (lang === 'ar') return 'اليوم';
    if (lang === 'fr') return "Aujourd'hui";
    if (lang === 'es') return 'Hoy';
    return 'Today';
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
