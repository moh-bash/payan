import { AIVocabSetSchema } from '../validation/schemas';
import { normalizeForMatch } from '../utilities/tokenize';
import type { ValidatedAIVocabResult, ValidatedAIVocabWord, VocabItem, LevelCode } from '../../types';

const ARABIC_CHAR_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;

/**
 * Validates AI-generated vocabulary JSON using Zod plus Arabic linguistic sanity checks.
 * - Rejects entries without Arabic script or without a meaningful translation.
 * - Strips/ignores any AI-hallucinated imageUrl or audioUrl to avoid fake/broken media.
 * - Computes normalized Arabic keys and clearly labels output as unverified AI content.
 */
export function validateAIGeneratedVocabSet(raw: unknown): ValidatedAIVocabResult {
  const parsed = AIVocabSetSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      title: '',
      topic: '',
      words: [],
      rejectedCount: 0,
      warnings: [],
      error: 'AI response did not match the required vocabulary JSON schema.',
    };
  }

  const validWords: ValidatedAIVocabWord[] = [];
  const globalWarnings: string[] = [];
  let rejectedCount = 0;
  const seenNorm = new Set<string>();

  for (const w of parsed.data.words) {
    const cleanWord = w.word.trim();
    const cleanTranslation = w.translation.trim();
    const wordWarnings: string[] = [];

    if (!ARABIC_CHAR_RE.test(cleanWord)) {
      rejectedCount += 1;
      globalWarnings.push(`Skipped non-Arabic entry "${cleanWord}".`);
      continue;
    }

    if (cleanTranslation.length < 1) {
      rejectedCount += 1;
      continue;
    }

    const norm = normalizeForMatch(cleanWord);
    if (!norm || seenNorm.has(norm)) {
      rejectedCount += 1;
      continue;
    }
    seenNorm.add(norm);

    if (w.imageUrl || w.audioUrl) {
      wordWarnings.push('External media URL from AI was stripped; using verified local TTS instead.');
    }

    if (w.exampleSentence && !ARABIC_CHAR_RE.test(w.exampleSentence)) {
      wordWarnings.push('Example sentence did not contain Arabic script and was omitted.');
    }

    validWords.push({
      word: cleanWord,
      normalizedWord: norm,
      translation: cleanTranslation,
      translations: w.translations,
      pronunciation: w.pronunciation?.trim() ?? '',
      partOfSpeech: w.partOfSpeech?.trim() || 'word',
      exampleSentence:
        w.exampleSentence && ARABIC_CHAR_RE.test(w.exampleSentence)
          ? w.exampleSentence.trim()
          : '',
      exampleTranslation: w.exampleTranslation?.trim() ?? '',
      root: w.root?.trim() || undefined,
      grammarNote: w.grammarNote?.trim() || undefined,
      relatedWords: w.relatedWords?.filter((r) => ARABIC_CHAR_RE.test(r)).slice(0, 6),
      register: w.register,
      warnings: wordWarnings,
    });
  }

  if (validWords.length === 0) {
    return {
      ok: false,
      title: parsed.data.title,
      topic: parsed.data.topic,
      words: [],
      rejectedCount,
      warnings: globalWarnings,
      error: 'No valid Arabic vocabulary entries remained after linguistic validation.',
    };
  }

  return {
    ok: true,
    title: parsed.data.title.trim(),
    topic: parsed.data.topic.trim(),
    words: validWords,
    rejectedCount,
    warnings: globalWarnings,
  };
}

/**
 * Converts a validated AI word into a clearly tagged, unverified `VocabItem` ready for saving.
 */
export function buildAIVocabItem(
  word: ValidatedAIVocabWord,
  topic: string,
  level: LevelCode,
  index: number
): Omit<
  VocabItem,
  'status' | 'interval' | 'easeFactor' | 'repetitions' | 'correctCount' | 'incorrectCount' | 'nextReviewDate' | 'createdAt'
> {
  return {
    id: `ai-ar-${Date.now()}-${index}`,
    word: word.word,
    normalizedWord: word.normalizedWord,
    translation: word.translation,
    translations: word.translations,
    targetLanguage: 'ar',
    pronunciation: word.pronunciation,
    partOfSpeech: word.partOfSpeech,
    exampleSentence: word.exampleSentence,
    exampleTranslation: word.exampleTranslation,
    root: word.root,
    grammarNote: word.grammarNote
      ? { en: word.grammarNote, ar: word.grammarNote }
      : undefined,
    register: word.register,
    level,
    topic,
    source: 'ai',
    verified: false,
    acquisitionStage: 'saved',
  };
}
