import type { LevelCode, LocalizedText, UILanguage, VocabItem } from './index';

/**
 * Honest learner knowledge stage for a vocabulary item.
 * Deliberately avoids claiming permanent mastery solely from saving or one-off reviews.
 */
export type VocabKnowledgeStage =
  | 'encountered'
  | 'saved'
  | 'learning'
  | 'in-review'
  | 'familiar'
  | 'strongly-recalled'
  | 'needs-review';

/**
 * How a word entered the learner's vocabulary journey.
 */
export type VocabAcquisitionStage = 'encountered' | 'saved' | 'practiced' | 'reviewed';

/**
 * Arabic register classification.
 */
export type VocabRegister = 'neutral' | 'formal' | 'polite' | 'informal' | 'literary' | 'religious' | 'colloquial';

/**
 * Arabic language variety.
 */
export type VocabVariety = 'msa' | 'egyptian' | 'levantine' | 'gulf' | 'maghrebi' | 'classical';

/**
 * Individual meaning sense for polysemous words (e.g., عَفْواً, مِفْتَاحٌ).
 */
export interface VocabSense {
  id: string;
  gloss: LocalizedText;
  partOfSpeech?: string;
  exampleSentence?: string;
  exampleTranslation?: LocalizedText;
  register?: VocabRegister;
  note?: LocalizedText;
}

/**
 * Compact review event stored inside `VocabItem.reviewHistory` (capped to keep IndexedDB small).
 */
export interface VocabReviewEntry {
  at: string; // ISO timestamp
  quality: 1 | 2 | 3 | 4; // 1=Again, 2=Hard, 3=Good, 4=Easy
  intervalDays: number;
  easeFactor: number;
  mode?: VocabPracticeActivityType | 'flashcard';
}

/**
 * Structured image metadata with licensing/attribution and sense association.
 * Never store fake external URLs here.
 */
export interface VocabMediaImageMeta {
  assetKey?: string;
  alt: LocalizedText;
  source?: string;
  license?: string;
  attribution?: string;
  senseId?: string;
}

/**
 * Structured audio metadata distinguishing synthesized TTS from recorded audio.
 */
export interface VocabMediaAudioMeta {
  kind: 'tts' | 'recorded';
  lang: 'ar-SA';
  url?: string;
  attribution?: string;
  cacheKey?: string;
}

/**
 * Rich linguistic & contextual overlay keyed by verified CURRICULUM_VOCAB IDs.
 * Allows enriching the curriculum lexicon without modifying existing IDs or breaking saved decks.
 */
export interface VocabMetadataOverlay {
  translations?: Partial<Record<Exclude<UILanguage, 'ar'>, string>>;
  root?: string;
  pluralForms?: string[];
  singular?: string;
  feminineForm?: string;
  masculineForm?: string;
  synonyms?: string[];
  antonyms?: string[];
  collocations?: string[];
  wordPattern?: string;
  grammarNote?: LocalizedText;
  variety?: VocabVariety;
  register?: VocabRegister;
  frequency?: 'core' | 'common' | 'expanding';
  senses?: VocabSense[];
  relatedIds?: string[];
  relatedLessonIds?: string[];
  relatedDialogueIds?: string[];
  conceptKeys?: string[];
  contextScenario?: LocalizedText;
  exampleTranslationLocalized?: LocalizedText;
  imageMeta?: VocabMediaImageMeta;
}

/**
 * Fully enriched vocabulary entry used in the UI, practice engine, and analytics.
 */
export interface EnrichedVocabItem extends VocabItem {
  normalizedWord: string;
  verified: boolean;
  knowledgeStage: VocabKnowledgeStage;
  recallConfidence: number; // 0..100, decays when severely overdue
  isDue: boolean;
  isDifficult: boolean;
  overdueDays: number;
  relatedLessonIds: string[];
  relatedDialogueIds: string[];
  conceptKeys: string[];
  senses: VocabSense[];
  contextScenario?: LocalizedText;
  grammarNote?: LocalizedText;
  exampleTranslationLocalized?: LocalizedText;
}

/**
 * Curated topic-based vocabulary collection linked to real CURRICULUM_VOCAB topics.
 */
export interface VocabTopicCollection {
  id: string;
  sourceTopics: string[];
  title: LocalizedText;
  description: LocalizedText;
  levelRange: { min: LevelCode; max: LevelCode };
  scenario: LocalizedText;
  iconKey: string;
  relatedLessonIds: string[];
  relatedDialogueIds: string[];
}

export type VocabPracticeActivityType =
  | 'recognition'
  | 'recall'
  | 'listening'
  | 'spelling'
  | 'sentence-construction'
  | 'contextual';

export interface VocabPracticeItem {
  id: string;
  vocabId: string;
  type: VocabPracticeActivityType;
  prompt: LocalizedText;
  stimulusArabic?: string;
  stimulusText?: string;
  audioText?: string;
  options?: { id: string; text: string; subtext?: string }[];
  correctOptionId?: string;
  correctAnswer?: string;
  acceptedAnswers?: string[];
  scrambledWords?: string[];
  correctOrder?: string[];
  hint?: LocalizedText;
  explanation: LocalizedText;
  showTashkeelNote?: boolean;
}

export interface VocabRecommendation {
  id: string;
  kind: 'due-review' | 'difficult-words' | 'topic-cluster' | 'lesson-linked' | 'sentence-ready';
  priority: number;
  title: LocalizedText;
  reason: LocalizedText;
  vocabIds: string[];
  collectionId?: string;
  actionRoute: 'review' | 'vocabulary';
}

export interface VocabStageCounts {
  encountered: number;
  saved: number;
  learning: number;
  'in-review': number;
  familiar: number;
  'strongly-recalled': number;
  'needs-review': number;
}

export interface VocabTopicBreakdown {
  topic: string;
  totalSaved: number;
  due: number;
  needsReview: number;
  stronglyRecalled: number;
  accuracyPct: number | null;
}

export interface VocabLevelBreakdown {
  level: LevelCode;
  totalSaved: number;
  totalCurriculum: number;
  stronglyRecalled: number;
}

export interface VocabAnalyticsSummary {
  totalSaved: number;
  totalCurriculum: number;
  verifiedSavedCount: number;
  aiSavedCount: number;
  userSavedCount: number;
  dueCount: number;
  newInDeckCount: number;
  difficultCount: number;
  reviewedTotal: number;
  totalCorrect: number;
  totalIncorrect: number;
  accuracyPct: number | null;
  averageConfidence: number | null;
  stageCounts: VocabStageCounts;
  byTopic: VocabTopicBreakdown[];
  byLevel: VocabLevelBreakdown[];
  recentReviewsLast7Days: number;
}

export interface ValidatedAIVocabWord {
  word: string;
  normalizedWord: string;
  translation: string;
  translations?: Partial<Record<Exclude<UILanguage, 'ar'>, string>>;
  pronunciation: string;
  partOfSpeech: string;
  exampleSentence: string;
  exampleTranslation: string;
  root?: string;
  grammarNote?: string;
  relatedWords?: string[];
  register?: VocabRegister;
  warnings: string[];
}

export interface ValidatedAIVocabResult {
  ok: boolean;
  title: string;
  topic: string;
  words: ValidatedAIVocabWord[];
  rejectedCount: number;
  warnings: string[];
  error?: string;
}
