import { describe, expect, it } from 'vitest';
import { extractJsonFromText } from '../lib/ai/adapters';
import {
  checkOrderAnswer,
  checkPronunciationTranscript,
  checkTextAnswer,
  computeLessonScore,
  shuffleMatchingRight,
} from '../lib/exercises/scoring';
import { calculateNextReview, isWordDueForReview } from '../lib/spaced-repetition/sm2';
import {
  normalizeForMatch,
  removeArabicTashkeelOnly,
  stripArabicDiacritics,
  tokenizeText,
} from '../lib/utilities/tokenize';
import type { VocabItem } from '../types';

const sampleWord: VocabItem = {
  id: 'w1',
  word: 'سَلَامٌ',
  translation: 'peace',
  direction: 'en-to-ar',
  pronunciation: 'salām',
  partOfSpeech: 'noun',
  exampleSentence: 'السَّلَامُ عَلَيْكُمْ',
  exampleTranslation: 'Peace be upon you',
  level: 'A0',
  topic: 'Greetings',
};

describe('Tokenization and Arabic normalization', () => {
  it('separates punctuation while preserving Arabic diacritics in token core', () => {
    const tokens = tokenizeText('«مَرْحَبًا»، كَيْفَ حَالُكَ؟');
    const words = tokens.filter((t) => t.isWord);
    expect(words.map((w) => w.core)).toEqual(['مَرْحَبًا', 'كَيْفَ', 'حَالُكَ']);
    expect(words[0].leadingPunct).toBe('«');
    expect(words[0].trailingPunct).toBe('»،');
    expect(words[0].normalized).toBe('مرحبا');
  });

  it('normalizes hamza, alif maqsura, and ta marbuta for matching', () => {
    expect(stripArabicDiacritics('أَهْلاً وَمَدْرَسَةً وَعَلَى')).toBe('اهلا ومدرسه وعلي');
    expect(removeArabicTashkeelOnly('أَهْلاً')).toBe('أهلا');
    expect(normalizeForMatch('  Hello!  ')).toBe('hello');
  });
});

describe('SM-2 spaced repetition', () => {
  it('progresses from new -> learning -> reviewing -> mastered', () => {
    const r1 = calculateNextReview(sampleWord, 3);
    expect(r1.status).toBe('learning');
    expect(r1.interval).toBe(1);
    expect(r1.repetitions).toBe(1);

    const r2 = calculateNextReview({ ...sampleWord, ...r1 }, 3);
    expect(r2.status).toBe('reviewing');
    expect(r2.interval).toBe(4);
    expect(r2.repetitions).toBe(2);

    const r3 = calculateNextReview({ ...sampleWord, ...r2 }, 4);
    expect(r3.repetitions).toBe(3);
    expect((r3.interval ?? 0)).toBeGreaterThanOrEqual(10);
  });

  it('resets repetitions on Again and enforces ease factor floor', () => {
    const stressed = { ...sampleWord, repetitions: 5, interval: 18, easeFactor: 1.32 };
    const r = calculateNextReview(stressed, 1);
    expect(r.repetitions).toBe(0);
    expect(r.status).toBe('learning');
    expect(r.incorrectCount).toBe(1);
    expect(r.easeFactor).toBeGreaterThanOrEqual(1.3);
    expect(isWordDueForReview({ ...sampleWord, nextReviewDate: new Date(Date.now() - 1000).toISOString() })).toBe(true);
    expect(isWordDueForReview({ ...sampleWord, nextReviewDate: new Date(Date.now() + 60000).toISOString() })).toBe(false);
  });
});

describe('Exercise scoring guards', () => {
  it('rejects punctuation-only text answers and accepts unvocalized Arabic', () => {
    expect(checkTextAnswer('...', ['كِتَابٌ'])).toBe(false);
    expect(checkTextAnswer('كتاب', ['كِتَابٌ'])).toBe(true);
    expect(checkTextAnswer('  thank you! ', ['Thank you'])).toBe(true);
  });

  it('checks sentence order with normalized tokens', () => {
    expect(checkOrderAnswer(['انا', 'طالب'], ['أَنَا', 'طَالِبٌ'])).toBe(true);
    expect(checkOrderAnswer(['طالب', 'انا'], ['أَنَا', 'طَالِبٌ'])).toBe(false);
  });

  it('rejects empty speech transcripts and short partial substrings', () => {
    expect(checkPronunciationTranscript('', 'Good morning')).toBe(false);
    expect(checkPronunciationTranscript('...', 'Good morning')).toBe(false);
    expect(checkPronunciationTranscript('a', 'Good morning')).toBe(false);
    expect(checkPronunciationTranscript('good morning', 'Good morning!')).toBe(true);
  });

  it('bounds lesson score between 0 and 100 per unique exercise ID', () => {
    expect(computeLessonScore(['e1', 'e2'], { e1: true, e2: true })).toBe(100);
    expect(computeLessonScore(['e1', 'e2'], { e1: true, e2: false })).toBe(50);
    expect(computeLessonScore(['e1', 'e1', 'e2'], { e1: true, e2: false })).toBe(50);
    expect(computeLessonScore([], {})).toBe(100);
  });

  it('shuffles matching pairs away from identity order when >= 2 items', () => {
    const items = [
      { id: '1', text: 'A' },
      { id: '2', text: 'B' },
      { id: '3', text: 'C' },
    ];
    const shuffled = shuffleMatchingRight(items, 'ex-match-1');
    expect(shuffled).toHaveLength(3);
    expect(shuffled.every((it, idx) => it.id === items[idx].id)).toBe(false);
  });
});

describe('AI JSON extraction', () => {
  it('parses direct JSON, fenced JSON, and prose-wrapped JSON', () => {
    expect(extractJsonFromText('{"ok":true}')).toEqual({ ok: true });
    expect(extractJsonFromText('```json\n{"title":"Food"}\n```')).toEqual({ title: 'Food' });
    expect(extractJsonFromText('Here is the result:\n{"count":2}\nEnjoy!')).toEqual({ count: 2 });
    expect(() => extractJsonFromText('No json here')).toThrow();
  });
});
