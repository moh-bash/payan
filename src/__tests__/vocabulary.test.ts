import { describe, expect, it } from 'vitest';
import { CURRICULUM_VOCAB } from '../data/vocabulary/lexicon';
import { VOCAB_METADATA_OVERLAY, VOCAB_TOPIC_COLLECTIONS } from '../data/vocabulary/metadata';
import {
  calculateNextReview,
  computeRecallConfidence,
  deriveVocabKnowledgeStage,
  isDifficultWord,
  MAX_INTERVAL_DAYS,
  MAX_REVIEW_HISTORY,
  previewReviewIntervals,
} from '../lib/spaced-repetition/sm2';
import { ExportPayloadV4Schema, VocabItemSchema } from '../lib/validation/schemas';
import { buildAIVocabItem, validateAIGeneratedVocabSet } from '../lib/vocabulary/aiValidation';
import { computeVocabAnalytics } from '../lib/vocabulary/analytics';
import {
  buildVocabPracticeItems,
  evaluateVocabSentenceOrder,
  evaluateVocabSpelling,
} from '../lib/vocabulary/practice';
import { getVocabRecommendations } from '../lib/vocabulary/recommendations';
import {
  buildDailyReviewQueue,
  enrichVocabItem,
  findDuplicateVocab,
  getRelatedVocabItems,
  getVocabTranslation,
  getWordsForCollection,
  normalizeVocabEntry,
} from '../lib/vocabulary/service';
import type { VocabItem } from '../types';

function makeWord(overrides: Partial<VocabItem> = {}): VocabItem {
  return {
    id: 'test-w-1',
    word: 'كِتَابٌ',
    translation: 'Book',
    targetLanguage: 'ar',
    pronunciation: 'kitābun',
    partOfSpeech: 'noun',
    exampleSentence: 'هٰذَا كِتَابٌ مُفِيدٌ.',
    exampleTranslation: 'This is a useful book.',
    level: 'A0',
    topic: 'Objects',
    source: 'curriculum',
    ...overrides,
  };
}

describe('Phase 4 — Vocabulary metadata, normalization, and multi-sense support', () => {
  it('keys every metadata overlay entry to a real CURRICULUM_VOCAB ID', () => {
    const validIds = new Set(CURRICULUM_VOCAB.map((v) => v.id));
    for (const id of Object.keys(VOCAB_METADATA_OVERLAY)) {
      expect(validIds.has(id)).toBe(true);
    }
  });

  it('covers all 21 curriculum topics across curated collections', () => {
    const realTopics = new Set(CURRICULUM_VOCAB.map((v) => v.topic));
    const coveredTopics = new Set(VOCAB_TOPIC_COLLECTIONS.flatMap((c) => c.sourceTopics));
    for (const topic of realTopics) {
      expect(coveredTopics.has(topic)).toBe(true);
    }
    expect(getWordsForCollection('col-food').length).toBeGreaterThan(0);
  });

  it('preserves tashkil on stored words while detecting normalized Arabic duplicates', () => {
    const stored = normalizeVocabEntry(makeWord({ id: 'ar-v-6', word: 'كِتَابٌ' }));
    expect(stored.word).toBe('كِتَابٌ');
    expect(stored.normalizedWord).toBeDefined();
    expect(stored.verified).toBe(true);

    const dup = findDuplicateVocab({ word: 'كتاب' }, [stored]);
    expect(dup?.id).toBe('ar-v-6');

    const nonDup = findDuplicateVocab({ word: 'قلم' }, [stored]);
    expect(nonDup).toBeUndefined();
  });

  it('supports multi-sense entries and FR/ES/EN localization fallback', () => {
    const afwan = CURRICULUM_VOCAB.find((v) => v.id === 'ar-v-5')!;
    const enriched = enrichVocabItem(afwan);
    expect(enriched.senses.length).toBeGreaterThanOrEqual(2);
    expect(getVocabTranslation(enriched, 'fr')).toBe('De rien / Excusez-moi');
    expect(getVocabTranslation(enriched, 'es')).toBe('De nada / Disculpe');
    expect(getVocabTranslation(enriched, 'en')).toBe("You're welcome / Excuse me");
    expect(getVocabTranslation(makeWord({ translations: undefined }), 'fr')).toBe('Book');
  });

  it('resolves related vocabulary items via explicit links and shared roots', () => {
    const book = enrichVocabItem(CURRICULUM_VOCAB.find((v) => v.id === 'ar-v-6')!);
    const related = getRelatedVocabItems(book, 4);
    expect(related.length).toBeGreaterThan(0);
    expect(related.some((r) => r.id === 'ar-v-17' || r.id === 'ar-v-8')).toBe(true);
  });
});

describe('Phase 4 — Upgraded SM-2 scheduling & honest knowledge stages', () => {
  it('progresses intervals across Again/Hard/Good/Easy and records bounded review history', () => {
    const base = makeWord();
    const now = new Date('2026-12-01T10:00:00Z');

    const preview = previewReviewIntervals(base, 'en');
    expect(preview[1]).toBe('Soon');
    expect(preview[3]).toBe('1d');
    expect(preview[4]).toBe('4d');

    const step1 = calculateNextReview(base, 3, { now, mode: 'flashcard' });
    expect(step1.interval).toBe(1);
    expect(step1.repetitions).toBe(1);
    expect(step1.firstLearnedAt).toBe(now.toISOString());
    expect(step1.reviewHistory?.length).toBe(1);

    const step2 = calculateNextReview({ ...base, ...step1 }, 3, { now });
    expect(step2.interval).toBe(4);
    expect(step2.repetitions).toBe(2);

    const step3 = calculateNextReview({ ...base, ...step2 }, 4, { now });
    expect(step3.interval).toBeGreaterThanOrEqual(8);
    expect(step3.interval).toBeLessThanOrEqual(MAX_INTERVAL_DAYS);

    // Lapse resets repetitions and increments lapseCount
    const lapse = calculateNextReview({ ...base, ...step3 }, 1, { now, mode: 'spelling' });
    expect(lapse.repetitions).toBe(0);
    expect(lapse.lapseCount).toBe(1);
    expect(lapse.status).toBe('learning');

    // History cap holds
    let rolling: VocabItem = makeWord();
    for (let i = 0; i < 28; i++) {
      rolling = { ...rolling, ...calculateNextReview(rolling, 3, { now }) };
    }
    expect(rolling.reviewHistory?.length).toBe(MAX_REVIEW_HISTORY);
    expect(rolling.interval).toBeLessThanOrEqual(MAX_INTERVAL_DAYS);
  });

  it('decays recall confidence and avoids permanent mastery when severely overdue', () => {
    const learnedAt = new Date('2026-01-01T10:00:00Z');
    const dueAt = new Date('2026-01-25T10:00:00Z'); // 24-day interval
    const word = makeWord({
      interval: 24,
      repetitions: 4,
      correctCount: 5,
      incorrectCount: 0,
      status: 'mastered',
      lastReviewDate: learnedAt.toISOString(),
      nextReviewDate: dueAt.toISOString(),
      reviewHistory: [{ at: learnedAt.toISOString(), quality: 4, intervalDays: 24, easeFactor: 2.6 }],
    });

    // When reviewed on time: strongly recalled
    const onTimeNow = new Date('2026-01-20T10:00:00Z');
    expect(computeRecallConfidence(word, onTimeNow)).toBeGreaterThanOrEqual(75);
    expect(deriveVocabKnowledgeStage(word, onTimeNow)).toBe('strongly-recalled');

    // When ignored for 9 months: confidence drops and stage honestly reverts to needs-review
    const lateNow = new Date('2026-10-01T10:00:00Z');
    expect(computeRecallConfidence(word, lateNow)).toBeLessThan(75);
    expect(deriveVocabKnowledgeStage(word, lateNow)).toBe('needs-review');
    expect(isDifficultWord(word, lateNow)).toBe(true);
  });

  it('prioritizes difficult and overdue words first and caps daily review queue size', () => {
    const now = new Date('2026-12-20T12:00:00Z');
    const items: VocabItem[] = [
      ...Array.from({ length: 18 }, (_, i) =>
        makeWord({
          id: `due-${i}`,
          word: `كلمة-${i}`,
          correctCount: 2,
          incorrectCount: 0,
          repetitions: 2,
          interval: 2,
          lastReviewDate: new Date('2026-12-10T12:00:00Z').toISOString(),
          nextReviewDate: new Date('2026-12-12T12:00:00Z').toISOString(),
        })
      ),
      makeWord({
        id: 'hard-1',
        word: 'صَعْبٌ',
        correctCount: 1,
        incorrectCount: 4,
        lapseCount: 2,
        lastReviewDate: new Date('2026-12-18T12:00:00Z').toISOString(),
        nextReviewDate: new Date('2026-12-19T12:00:00Z').toISOString(),
      }),
      ...Array.from({ length: 8 }, (_, i) =>
        makeWord({
          id: `new-${i}`,
          word: `جديد-${i}`,
          correctCount: 0,
          incorrectCount: 0,
          nextReviewDate: now.toISOString(),
        })
      ),
    ];

    const result = buildDailyReviewQueue(items, { maxDue: 15, maxNew: 5, now });
    expect(result.queue.length).toBe(20);
    expect(result.queue[0].id).toBe('hard-1');
    expect(result.totalDue).toBe(19);
    expect(result.totalNewInDeck).toBe(8);
  });
});

describe('Phase 4 — Practice generator, recommendations, analytics, AI validation & backup', () => {
  it('generates all 6 practice activity types from real vocabulary records and scores Arabic spelling', () => {
    const sample = CURRICULUM_VOCAB.slice(0, 6);
    const modes = ['recognition', 'recall', 'listening', 'spelling', 'sentence-construction', 'contextual'] as const;
    for (const mode of modes) {
      const items = buildVocabPracticeItems(sample, mode, 'en', { maxItems: 4 });
      expect(items.length).toBeGreaterThan(0);
      expect(items[0].type).toBe(mode);
    }

    const noTashkeel = evaluateVocabSpelling('كتاب', 'كِتَابٌ');
    expect(noTashkeel.isCorrect).toBe(true);
    expect(noTashkeel.feedbackKind).toBe('normalized-tashkeel');

    const exact = evaluateVocabSpelling('كِتَابٌ', 'كِتَابٌ');
    expect(exact.isCorrect).toBe(true);
    expect(exact.feedbackKind).toBe('exact');

    const wrong = evaluateVocabSpelling('قلم', 'كِتَابٌ');
    expect(wrong.isCorrect).toBe(false);

    expect(evaluateVocabSentenceOrder(['هٰذَا', 'كِتَابٌ', 'مُفِيدٌ'], ['هٰذَا', 'كِتَابٌ', 'مُفِيدٌ'])).toBe(true);
    expect(evaluateVocabSentenceOrder(['مُفِيدٌ', 'كِتَابٌ', 'هٰذَا'], ['هٰذَا', 'كِتَابٌ', 'مُفِيدٌ'])).toBe(false);
  });

  it('produces deterministic recommendations and honest analytics distinguishing saved vs recalled', () => {
    const saved = [
      makeWord({ id: 'ar-v-6', word: 'كِتَابٌ' }), // saved only
      makeWord({
        id: 'ar-v-1',
        word: 'مَرْحَباً',
        correctCount: 0,
        incorrectCount: 3,
        lapseCount: 2,
        lastReviewDate: new Date().toISOString(),
        nextReviewDate: new Date(Date.now() - 1000).toISOString(),
      }),
    ];

    const recs = getVocabRecommendations(saved, 'A0');
    expect(recs[0].kind).toBe('difficult-words');

    const analytics = computeVocabAnalytics(saved);
    expect(analytics.totalSaved).toBe(2);
    expect(analytics.stageCounts.saved).toBe(1);
    expect(analytics.stageCounts['strongly-recalled']).toBe(0);
    expect(analytics.difficultCount).toBe(1);
  });

  it('validates AI vocabulary strictly, strips fake media URLs, and tags entries unverified', () => {
    const validated = validateAIGeneratedVocabSet({
      title: 'Café Arabic',
      topic: 'Food',
      words: [
        {
          word: 'فِنْجَانٌ',
          translation: 'Cup',
          pronunciation: 'finjānun',
          exampleSentence: 'أُرِيدُ فِنْجَانَ قَهْوَةٍ.',
          exampleTranslation: 'I want a cup of coffee.',
          imageUrl: 'https://fake.example.com/cup.png',
          audioUrl: 'https://fake.example.com/cup.mp3',
        },
        {
          word: 'not-arabic-text',
          translation: 'Should be skipped',
        },
        {
          word: 'فنجان', // normalized duplicate of فِنْجَانٌ
          translation: 'Duplicate cup',
        },
      ],
    });

    expect(validated.ok).toBe(true);
    expect(validated.words.length).toBe(1);
    expect(validated.rejectedCount).toBe(2);
    expect(validated.warnings.length).toBeGreaterThan(0);

    const item = buildAIVocabItem(validated.words[0], validated.topic, 'A1', 0);
    expect(item.source).toBe('ai');
    expect(item.verified).toBe(false);
    expect(item.imageMeta).toBeUndefined();
    expect(item.audioMeta).toBeUndefined();
  });

  it('accepts Phase 4 enriched VocabItem fields inside Dexie v4 backup schema', () => {
    const enriched = normalizeVocabEntry(
      makeWord({
        id: 'ar-v-6',
        word: 'كِتَابٌ',
        sourceLessonId: 'ar-l1',
        acquisitionStage: 'reviewed',
        encounterCount: 3,
        lapseCount: 0,
        recallConfidence: 82,
        firstLearnedAt: '2026-12-01T10:00:00.000Z',
        reviewHistory: [
          { at: '2026-12-01T10:00:00.000Z', quality: 4, intervalDays: 4, easeFactor: 2.6, mode: 'spelling' },
        ],
      })
    );

    expect(() => VocabItemSchema.parse(enriched)).not.toThrow();

    const payload = {
      schemaVersion: 4,
      exportedAt: '2026-12-21T00:00:00.000Z',
      app: 'bayan-language-studio',
      profile: [],
      lessonProgress: [],
      vocabulary: [enriched],
      activityLogs: [],
      bookmarks: [],
      readingHistory: [],
      listeningHistory: [],
      conversationHistory: [],
      aiContent: [],
      legacyArchive: [],
      lessonSessions: [],
      exerciseAttempts: [],
      assessmentHistory: [],
    };
    expect(() => ExportPayloadV4Schema.parse(payload)).not.toThrow();
  });
});
