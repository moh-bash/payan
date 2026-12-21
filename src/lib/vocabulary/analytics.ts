import { CURRICULUM_VOCAB } from '../../data/vocabulary/lexicon';
import type {
  LevelCode,
  VocabAnalyticsSummary,
  VocabItem,
  VocabLevelBreakdown,
  VocabStageCounts,
  VocabTopicBreakdown,
} from '../../types';
import { enrichVocabItem } from './service';

const TRACKED_LEVELS: LevelCode[] = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

/**
 * Computes honest vocabulary progress analytics.
 * Strictly separates saved words from recalled / familiar / strongly-recalled words.
 */
export function computeVocabAnalytics(
  savedVocab: VocabItem[],
  now: Date = new Date()
): VocabAnalyticsSummary {
  const enriched = savedVocab.map((v) => enrichVocabItem(v, now));

  const stageCounts: VocabStageCounts = {
    encountered: 0,
    saved: 0,
    learning: 0,
    'in-review': 0,
    familiar: 0,
    'strongly-recalled': 0,
    'needs-review': 0,
  };

  let verifiedSavedCount = 0;
  let aiSavedCount = 0;
  let userSavedCount = 0;
  let dueCount = 0;
  let newInDeckCount = 0;
  let difficultCount = 0;
  let totalCorrect = 0;
  let totalIncorrect = 0;
  let reviewedItemsCount = 0;
  let confidenceSum = 0;
  let recentReviewsLast7Days = 0;
  const weekAgoMs = now.getTime() - 7 * 24 * 60 * 60 * 1000;

  const topicMap = new Map<
    string,
    {
      totalSaved: number;
      due: number;
      needsReview: number;
      stronglyRecalled: number;
      correct: number;
      incorrect: number;
    }
  >();

  for (const item of enriched) {
    stageCounts[item.knowledgeStage] += 1;
    if (item.source === 'ai') aiSavedCount += 1;
    else if (item.source === 'user') userSavedCount += 1;
    else verifiedSavedCount += 1;

    if (item.isDue) dueCount += 1;
    if (item.knowledgeStage === 'saved') newInDeckCount += 1;
    if (item.isDifficult) difficultCount += 1;

    const c = item.correctCount ?? 0;
    const inc = item.incorrectCount ?? 0;
    totalCorrect += c;
    totalIncorrect += inc;
    if (c + inc > 0 || item.lastReviewDate) {
      reviewedItemsCount += 1;
      confidenceSum += item.recallConfidence;
    }

    for (const h of item.reviewHistory ?? []) {
      if (new Date(h.at).getTime() >= weekAgoMs) {
        recentReviewsLast7Days += 1;
      }
    }

    const t = topicMap.get(item.topic) ?? {
      totalSaved: 0,
      due: 0,
      needsReview: 0,
      stronglyRecalled: 0,
      correct: 0,
      incorrect: 0,
    };
    t.totalSaved += 1;
    if (item.isDue) t.due += 1;
    if (item.knowledgeStage === 'needs-review') t.needsReview += 1;
    if (item.knowledgeStage === 'strongly-recalled') t.stronglyRecalled += 1;
    t.correct += c;
    t.incorrect += inc;
    topicMap.set(item.topic, t);
  }

  const byTopic: VocabTopicBreakdown[] = Array.from(topicMap.entries())
    .map(([topic, stats]) => ({
      topic,
      totalSaved: stats.totalSaved,
      due: stats.due,
      needsReview: stats.needsReview,
      stronglyRecalled: stats.stronglyRecalled,
      accuracyPct:
        stats.correct + stats.incorrect > 0
          ? Math.round((stats.correct / (stats.correct + stats.incorrect)) * 100)
          : null,
    }))
    .sort((a, b) => b.totalSaved - a.totalSaved);

  const byLevel: VocabLevelBreakdown[] = TRACKED_LEVELS.map((level) => {
    const totalCurriculum = CURRICULUM_VOCAB.filter((w) => w.level === level).length;
    const savedAtLevel = enriched.filter((w) => w.level === level);
    const stronglyRecalled = savedAtLevel.filter(
      (w) => w.knowledgeStage === 'strongly-recalled'
    ).length;
    return {
      level,
      totalSaved: savedAtLevel.length,
      totalCurriculum,
      stronglyRecalled,
    };
  }).filter((row) => row.totalCurriculum > 0 || row.totalSaved > 0);

  const totalAttempts = totalCorrect + totalIncorrect;

  return {
    totalSaved: enriched.length,
    totalCurriculum: CURRICULUM_VOCAB.length,
    verifiedSavedCount,
    aiSavedCount,
    userSavedCount,
    dueCount,
    newInDeckCount,
    difficultCount,
    reviewedTotal: totalAttempts,
    totalCorrect,
    totalIncorrect,
    accuracyPct: totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null,
    averageConfidence:
      reviewedItemsCount > 0 ? Math.round(confidenceSum / reviewedItemsCount) : null,
    stageCounts,
    byTopic,
    byLevel,
    recentReviewsLast7Days,
  };
}
