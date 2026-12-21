import { CURRICULUM_VOCAB } from '../../data/vocabulary/lexicon';
import { VOCAB_METADATA_OVERLAY, VOCAB_TOPIC_COLLECTIONS } from '../../data/vocabulary/metadata';
import { normalizeForMatch } from '../utilities/tokenize';
import {
  computeRecallConfidence,
  deriveVocabKnowledgeStage,
  getOverdueDays,
  isDifficultWord,
  isWordDueForReview,
} from '../spaced-repetition/sm2';
import type {
  EnrichedVocabItem,
  UILanguage,
  VocabItem,
  VocabSense,
  VocabTopicCollection,
} from '../../types';

/**
 * Returns localized translation gloss for a vocabulary item with safe fallback to English.
 */
export function getVocabTranslation(item: VocabItem, lang: UILanguage): string {
  if (lang === 'fr' && item.translations?.fr) return item.translations.fr;
  if (lang === 'es' && item.translations?.es) return item.translations.es;
  if (lang === 'en' && item.translations?.en) return item.translations.en;
  return item.translation;
}

/**
 * Builds at least one fallback sense when a word has no explicit multi-sense array.
 */
function ensureSenses(item: VocabItem, overlaySenses?: VocabSense[]): VocabSense[] {
  if (item.senses && item.senses.length > 0) return item.senses;
  if (overlaySenses && overlaySenses.length > 0) return overlaySenses;
  return [
    {
      id: `${item.id}-s1`,
      gloss: {
        en: item.translations?.en ?? item.translation,
        ar: item.word,
        fr: item.translations?.fr,
        es: item.translations?.es,
      },
      partOfSpeech: item.partOfSpeech,
      exampleSentence: item.exampleSentence || undefined,
      exampleTranslation: item.exampleTranslation
        ? { en: item.exampleTranslation, ar: item.exampleSentence || item.word }
        : undefined,
      register: item.register,
    },
  ];
}

/**
 * Merges a stored or curriculum `VocabItem` with its rich Phase 4 metadata overlay
 * and live spaced-repetition status without mutating the source record.
 */
export function enrichVocabItem(item: VocabItem, now: Date = new Date()): EnrichedVocabItem {
  const overlay = VOCAB_METADATA_OVERLAY[item.id];
  const mergedTranslations = {
    ...(overlay?.translations ?? {}),
    ...(item.translations ?? {}),
  };
  const mergedRelatedIds = Array.from(
    new Set([...(item.relatedIds ?? []), ...(overlay?.relatedIds ?? [])])
  );
  const mergedLessonIds = Array.from(
    new Set([
      ...(item.sourceLessonId ? [item.sourceLessonId] : []),
      ...(item.relatedLessonIds ?? []),
      ...(overlay?.relatedLessonIds ?? []),
    ])
  );
  const mergedDialogueIds = Array.from(
    new Set([...(item.relatedDialogueIds ?? []), ...(overlay?.relatedDialogueIds ?? [])])
  );
  const mergedConceptKeys = Array.from(
    new Set([...(item.conceptKeys ?? []), ...(overlay?.conceptKeys ?? [])])
  );

  const source = item.source ?? 'curriculum';
  const verified = item.verified ?? source === 'curriculum';

  const enriched: EnrichedVocabItem = {
    ...item,
    translations: Object.keys(mergedTranslations).length > 0 ? mergedTranslations : undefined,
    root: item.root ?? overlay?.root,
    singular: item.singular ?? overlay?.singular,
    pluralForms: item.pluralForms ?? overlay?.pluralForms,
    feminineForm: item.feminineForm ?? overlay?.feminineForm,
    masculineForm: item.masculineForm ?? overlay?.masculineForm,
    synonyms: item.synonyms ?? overlay?.synonyms,
    antonyms: item.antonyms ?? overlay?.antonyms,
    collocations: item.collocations ?? overlay?.collocations,
    wordPattern: item.wordPattern ?? overlay?.wordPattern,
    grammarNote: item.grammarNote ?? overlay?.grammarNote,
    variety: item.variety ?? overlay?.variety ?? 'msa',
    register: item.register ?? overlay?.register ?? 'neutral',
    frequency: item.frequency ?? overlay?.frequency,
    relatedIds: mergedRelatedIds.length > 0 ? mergedRelatedIds : undefined,
    imageMeta: item.imageMeta ?? overlay?.imageMeta,
    normalizedWord: item.normalizedWord ?? normalizeForMatch(item.word),
    verified,
    knowledgeStage: deriveVocabKnowledgeStage(item, now),
    recallConfidence: computeRecallConfidence(item, now),
    isDue: isWordDueForReview(item, now),
    isDifficult: isDifficultWord(item, now),
    overdueDays: getOverdueDays(item, now),
    relatedLessonIds: mergedLessonIds,
    relatedDialogueIds: mergedDialogueIds,
    conceptKeys: mergedConceptKeys,
    senses: ensureSenses(item, overlay?.senses),
    contextScenario: overlay?.contextScenario,
    exampleTranslationLocalized: overlay?.exampleTranslationLocalized,
  };

  return enriched;
}

/**
 * Returns all curriculum vocabulary entries enriched with Phase 4 metadata.
 */
export function getEnrichedCurriculumVocab(now: Date = new Date()): EnrichedVocabItem[] {
  return CURRICULUM_VOCAB.map((item) => enrichVocabItem(item, now));
}

/**
 * Returns all curated topic-based collections.
 */
export function getTopicCollections(): VocabTopicCollection[] {
  return VOCAB_TOPIC_COLLECTIONS;
}

/**
 * Returns enriched curriculum vocabulary belonging to a given collection ID.
 */
export function getWordsForCollection(
  collectionId: string,
  now: Date = new Date()
): EnrichedVocabItem[] {
  const collection = VOCAB_TOPIC_COLLECTIONS.find((c) => c.id === collectionId);
  if (!collection) return [];
  const topicSet = new Set(collection.sourceTopics);
  return CURRICULUM_VOCAB.filter((v) => topicSet.has(v.topic)).map((v) =>
    enrichVocabItem(v, now)
  );
}

/**
 * Finds an existing duplicate in a vocabulary deck by ID or normalized Arabic form
 * (preserving tashkīl on stored records).
 */
export function findDuplicateVocab(
  candidate: { id?: string; word: string },
  existing: VocabItem[]
): VocabItem | undefined {
  const norm = normalizeForMatch(candidate.word);
  return existing.find(
    (item) =>
      (candidate.id && item.id === candidate.id) ||
      (norm.length > 0 && (item.normalizedWord ?? normalizeForMatch(item.word)) === norm)
  );
}

/**
 * Normalizes a new vocabulary entry prior to saving to IndexedDB.
 */
export function normalizeVocabEntry(item: VocabItem): VocabItem {
  const overlay = VOCAB_METADATA_OVERLAY[item.id];
  const source = item.source ?? 'user';
  return {
    ...item,
    normalizedWord: normalizeForMatch(item.word),
    verified: item.verified ?? source === 'curriculum',
    translations:
      item.translations || overlay?.translations
        ? { ...(overlay?.translations ?? {}), ...(item.translations ?? {}) }
        : undefined,
    root: item.root ?? overlay?.root,
    pluralForms: item.pluralForms ?? overlay?.pluralForms,
    feminineForm: item.feminineForm ?? overlay?.feminineForm,
    masculineForm: item.masculineForm ?? overlay?.masculineForm,
    variety: item.variety ?? overlay?.variety ?? 'msa',
    register: item.register ?? overlay?.register ?? 'neutral',
  };
}

/**
 * Resolves related vocabulary items (from explicit `relatedIds`, shared topic, or shared root).
 */
export function getRelatedVocabItems(
  item: EnrichedVocabItem,
  limit = 4,
  pool: VocabItem[] = CURRICULUM_VOCAB
): EnrichedVocabItem[] {
  const relatedMap = new Map<string, EnrichedVocabItem>();

  if (item.relatedIds) {
    for (const rid of item.relatedIds) {
      if (rid === item.id) continue;
      const found = pool.find((v) => v.id === rid);
      if (found) relatedMap.set(found.id, enrichVocabItem(found));
    }
  }

  if (relatedMap.size < limit && item.root) {
    for (const v of pool) {
      if (v.id === item.id || relatedMap.has(v.id)) continue;
      const enriched = enrichVocabItem(v);
      if (enriched.root === item.root) {
        relatedMap.set(v.id, enriched);
        if (relatedMap.size >= limit) break;
      }
    }
  }

  if (relatedMap.size < limit) {
    for (const v of pool) {
      if (v.id === item.id || relatedMap.has(v.id)) continue;
      if (v.topic === item.topic) {
        relatedMap.set(v.id, enrichVocabItem(v));
        if (relatedMap.size >= limit) break;
      }
    }
  }

  return Array.from(relatedMap.values()).slice(0, limit);
}

/**
 * Builds a balanced, non-overwhelming daily review queue prioritizing:
 * 1) difficult / lapsed words that are due
 * 2) other overdue/due review words (most overdue first)
 * 3) a small cap of unreviewed new words
 */
export function buildDailyReviewQueue(
  savedVocab: VocabItem[],
  options: { maxDue?: number; maxNew?: number; now?: Date } = {}
): {
  queue: EnrichedVocabItem[];
  totalDue: number;
  totalNewInDeck: number;
  learningCount: number;
  difficultCount: number;
  recentlyLearnedCount: number;
} {
  const maxDue = options.maxDue ?? 15;
  const maxNew = options.maxNew ?? 5;
  const now = options.now ?? new Date();
  const weekAgoMs = now.getTime() - 7 * 24 * 60 * 60 * 1000;

  const enriched = savedVocab.map((v) => enrichVocabItem(v, now));

  const newWords = enriched.filter((v) => (v.correctCount ?? 0) + (v.incorrectCount ?? 0) === 0 && !v.lastReviewDate);
  const reviewedDue = enriched
    .filter((v) => ((v.correctCount ?? 0) + (v.incorrectCount ?? 0) > 0 || Boolean(v.lastReviewDate)) && v.isDue)
    .sort((a, b) => {
      if (a.isDifficult !== b.isDifficult) return a.isDifficult ? -1 : 1;
      const lapseDiff = (b.lapseCount ?? 0) - (a.lapseCount ?? 0);
      if (lapseDiff !== 0) return lapseDiff;
      return b.overdueDays - a.overdueDays;
    });

  const selectedDue = reviewedDue.slice(0, maxDue);
  const selectedNew = newWords.slice(0, maxNew);

  const learningCount = enriched.filter((v) => v.knowledgeStage === 'learning').length;
  const difficultCount = enriched.filter((v) => v.isDifficult).length;
  const recentlyLearnedCount = enriched.filter(
    (v) => v.firstLearnedAt && new Date(v.firstLearnedAt).getTime() >= weekAgoMs
  ).length;

  return {
    queue: [...selectedDue, ...selectedNew],
    totalDue: reviewedDue.length,
    totalNewInDeck: newWords.length,
    learningCount,
    difficultCount,
    recentlyLearnedCount,
  };
}
