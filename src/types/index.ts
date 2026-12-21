export const TARGET_LANGUAGE = 'ar' as const;
export type TargetLanguage = typeof TARGET_LANGUAGE;

/**
 * Legacy learning direction preserved strictly for Dexie v1 -> v2
 * and backup v1 -> v2 migration without silent data loss.
 */
export type LegacyLearningDirection = 'en-to-ar' | 'ar-to-en';

/**
 * Learner interface / explanation language identifiers.
 * Primary supported interface languages: 'en' | 'fr' | 'es'.
 * 'ar' is retained for backwards compatibility with existing RTL profiles.
 */
export type UILanguage = 'en' | 'fr' | 'es' | 'ar';
export const PRIMARY_INTERFACE_LANGUAGES: readonly Exclude<UILanguage, 'ar'>[] = ['en', 'fr', 'es'];

export type LevelCode = 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type VocabStatus = 'new' | 'learning' | 'reviewing' | 'mastered';
export type ThemeMode = 'light' | 'dark';

export type RouteId =
  | 'landing'
  | 'onboarding'
  | 'placement'
  | 'dashboard'
  | 'path'
  | 'lesson'
  | 'vocabulary'
  | 'review'
  | 'reading'
  | 'listening'
  | 'conversations'
  | 'studio'
  | 'ai-tutor'
  | 'progress'
  | 'settings'
  | 'search'
  | 'about';

/**
 * Shared multilingual UI / curriculum gloss container.
 * Core Arabic curriculum stays singular; interface explanations resolve
 * to `en` | `fr` | `es` | `ar` with safe fallback to `en`.
 */
export interface LocalizedText {
  en: string;
  ar: string;
  fr?: string;
  es?: string;
}

/** @deprecated Use LocalizedText */
export type BilingualText = LocalizedText;

export type LegacyArchiveKind =
  | 'profile-meta'
  | 'lessonProgress'
  | 'vocabulary'
  | 'bookmarks'
  | 'readingHistory'
  | 'listeningHistory'
  | 'conversationHistory'
  | 'aiContent';

export interface LegacyArchiveRecord {
  id: string;
  kind: LegacyArchiveKind;
  originalId: string;
  reason: 'english-learning-track-retired';
  archivedAt: string;
  payload: unknown;
}

export interface VocabItem {
  id: string;
  word: string; // Target Arabic word (with diacritics/tashkil)
  translation: string; // Default gloss (English) or user-saved meaning
  translations?: Partial<Record<Exclude<UILanguage, 'ar'>, string>>;
  targetLanguage?: TargetLanguage;
  /** @deprecated Legacy field retained only for migration of pre-v2 saved items */
  direction?: LegacyLearningDirection;
  pronunciation: string; // Transliteration / phonetic hint
  ipa?: string;
  partOfSpeech: string;
  exampleSentence: string;
  exampleTranslation: string;
  level: LevelCode;
  topic: string;
  illustrationKey?: string;
  relatedIds?: string[];
  // User state (stored in IndexedDB)
  favorite?: boolean;
  status?: VocabStatus;
  interval?: number; // days
  easeFactor?: number;
  repetitions?: number;
  correctCount?: number;
  incorrectCount?: number;
  lastReviewDate?: string;
  nextReviewDate?: string;
  source?: 'curriculum' | 'user' | 'ai';
  createdAt?: string;
  // Phase 4 optional linguistic, contextual, scheduling & media fields (backward-compatible)
  normalizedWord?: string;
  verified?: boolean;
  root?: string;
  singular?: string;
  pluralForms?: string[];
  feminineForm?: string;
  masculineForm?: string;
  synonyms?: string[];
  antonyms?: string[];
  collocations?: string[];
  wordPattern?: string;
  grammarNote?: LocalizedText;
  variety?: import('./vocabulary').VocabVariety;
  register?: import('./vocabulary').VocabRegister;
  frequency?: 'core' | 'common' | 'expanding';
  senses?: import('./vocabulary').VocabSense[];
  sourceLessonId?: string;
  acquisitionStage?: import('./vocabulary').VocabAcquisitionStage;
  encounterCount?: number;
  relatedLessonIds?: string[];
  relatedDialogueIds?: string[];
  conceptKeys?: string[];
  firstLearnedAt?: string;
  lapseCount?: number;
  recallConfidence?: number;
  reviewHistory?: import('./vocabulary').VocabReviewEntry[];
  imageMeta?: import('./vocabulary').VocabMediaImageMeta;
  audioMeta?: import('./vocabulary').VocabMediaAudioMeta;
}

export type ExerciseType =
  | 'multiple-choice'
  | 'matching'
  | 'fill-blank'
  | 'sentence-order'
  | 'listen-select'
  | 'listen-write'
  | 'translate'
  | 'grammar'
  | 'conversation-completion'
  | 'writing'
  | 'pronunciation';

export interface ExerciseOption {
  id: string;
  text: string;
  subtext?: string;
}

export interface MatchingPair {
  id: string;
  left: string;
  right: string;
}

export type LearningSkill =
  | 'script'
  | 'vocabulary'
  | 'grammar'
  | 'listening'
  | 'reading'
  | 'speaking'
  | 'syntax';

export type LessonStageId =
  | 'warmup'
  | 'learn'
  | 'explore'
  | 'practice'
  | 'use-it'
  | 'review';

export type LessonCompletionStatus =
  | 'not-started'
  | 'in-progress'
  | 'completed'
  | 'needs-review';

export type MistakeCategory =
  | 'vocab-recognition'
  | 'listening-comprehension'
  | 'sentence-order'
  | 'grammar-rule'
  | 'diacritics-script'
  | 'pronunciation';

export interface Exercise {
  id: string;
  type: ExerciseType;
  prompt: LocalizedText;
  targetText?: string; // Text to speak or display as primary stimulus
  audioText?: string; // Text passed to TTS
  audioLang?: 'ar-SA' | 'en-US';
  options?: ExerciseOption[];
  correctOptionId?: string;
  correctAnswer?: string; // For fill-blank, listen-write, translate
  acceptedAnswers?: string[];
  matchingPairs?: MatchingPair[];
  scrambledWords?: string[];
  correctOrder?: string[];
  explanation: LocalizedText;
  hint?: LocalizedText;
  blankSentence?: string; // Contains "___"
  contextLines?: { speaker: string; text: string; translation: string }[];
  sampleAnswer?: string;
  // Enhanced pedagogical & analytics metadata (optional for backward compatibility)
  skill?: LearningSkill;
  conceptKey?: string;
  relatedVocabIds?: string[];
  wrongOptionReasons?: Record<string, LocalizedText>;
  preserveTashkeel?: boolean;
  exampleSentence?: {
    target: string;
    transliteration?: string;
    translation: string;
  };
}

export interface LetterCard {
  letter: string;
  name: string;
  nameAr?: string;
  sound: string;
  ipa: string;
  isolated: string;
  initial: string;
  medial: string;
  final: string;
  connectsLeft: boolean;
  exampleWord: string;
  exampleTranslit: string;
  exampleMeaning: string;
  articulationTip: string;
}

export interface GrammarPoint {
  title: LocalizedText;
  summary: LocalizedText;
  rule: string;
  examples: {
    target: string;
    transliteration?: string;
    native: string;
    note?: string;
  }[];
  commonMistake?: LocalizedText;
}

export interface LessonSection {
  id: string;
  kind: 'intro' | 'visual-alphabet' | 'vocabulary' | 'grammar' | 'examples' | 'reading' | 'listening';
  title: LocalizedText;
  body: LocalizedText;
  letters?: LetterCard[];
  vocabIds?: string[];
  grammarPoint?: GrammarPoint;
  examples?: { target: string; transliteration?: string; native: string; audioText?: string }[];
  passage?: {
    text: string;
    translation: string;
    audioText?: string;
  };
  tip?: LocalizedText;
}

export interface Lesson {
  id: string;
  targetLanguage?: TargetLanguage;
  /** @deprecated Legacy field */
  direction?: LegacyLearningDirection;
  level: LevelCode;
  stageNumber: number;
  unitId: string;
  order: number;
  title: LocalizedText;
  subtitle: LocalizedText;
  durationMinutes: number;
  xpReward: number;
  objectives: LocalizedText[];
  illustrationKey?: string;
  sections: LessonSection[];
  exercises: Exercise[];
  summary: LocalizedText;
  nextLessonId?: string;
  prerequisites?: string[];
  reviewThreshold?: number;
}

export interface CurriculumUnit {
  id: string;
  targetLanguage?: TargetLanguage;
  /** @deprecated Legacy field */
  direction?: LegacyLearningDirection;
  level: LevelCode;
  stageNumber: number;
  stageTitle: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  illustrationKey: string;
  lessonIds: string[];
}

export interface ReadingPassage {
  id: string;
  targetLanguage?: TargetLanguage;
  /** @deprecated Legacy field */
  direction?: LegacyLearningDirection;
  level: LevelCode;
  topic: string;
  title: string;
  titleTranslation: string;
  readingTimeMin: number;
  illustrationKey: string;
  imageUrl?: string;
  paragraphs: {
    target: string;
    translation: string;
  }[];
  questions: {
    id: string;
    question: LocalizedText;
    options: ExerciseOption[];
    correctOptionId: string;
    explanation: LocalizedText;
  }[];
  keyVocabIds: string[];
  source?: 'curriculum' | 'ai';
}

export interface ListeningTrack {
  id: string;
  targetLanguage?: TargetLanguage;
  /** @deprecated Legacy field */
  direction?: LegacyLearningDirection;
  level: LevelCode;
  topic: string;
  title: LocalizedText;
  durationLabel: string;
  kind: 'words' | 'sentences' | 'dialogue';
  lines: {
    speaker?: string;
    text: string;
    translation: string;
  }[];
  questions: {
    id: string;
    question: LocalizedText;
    options: ExerciseOption[];
    correctOptionId: string;
    explanation: LocalizedText;
  }[];
}

export interface DialogueTurn {
  id: string;
  speaker: 'partner' | 'learner';
  speakerName: string;
  text: string;
  translation: string;
  transliteration?: string;
  suggestedReplies?: {
    id: string;
    text: string;
    translation: string;
    isBest: boolean;
    feedback: LocalizedText;
  }[];
}

export interface ConversationScenario {
  id: string;
  targetLanguage?: TargetLanguage;
  /** @deprecated Legacy field */
  direction?: LegacyLearningDirection;
  level: LevelCode;
  topic: string;
  title: LocalizedText;
  description: LocalizedText;
  illustrationKey: string;
  objectives: LocalizedText[];
  partnerName: string;
  learnerRole: string;
  usefulVocab: { word: string; translation: string; transliteration?: string }[];
  turns: DialogueTurn[];
}

export interface UserProfile {
  id: string; // 'default'
  name: string;
  nativeLanguage: UILanguage;
  targetLanguage: TargetLanguage;
  currentLevel: LevelCode;
  dailyGoalMinutes: number;
  interests: string[];
  onboardingCompleted: boolean;
  xp: number;
  streakDays: number;
  longestStreak: number;
  lastActiveDate: string; // YYYY-MM-DD
  createdAt: string;
  theme: ThemeMode;
  showDiacritics: boolean;
  showTransliteration: boolean;
  preferredTtsVoiceAr?: string;
  ttsRate: number;
}

export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  bestScore: number; // 0-100
  attempts: number;
  lastCompletedAt?: string;
  timeSpentSeconds: number;
  lastScore?: number;
  lastAttemptAt?: string;
  needsReview?: boolean;
  xpAwardedTotal?: number;
  rewardedAttemptIds?: string[];
}

export interface StoredExerciseAnswer {
  exerciseId: string;
  exerciseType: ExerciseType;
  selectedOptionId?: string;
  textAnswer?: string;
  orderedWords?: string[];
  matchedIds?: string[];
  transcript?: string;
  submittedValue?: string;
  isCorrect: boolean;
  firstAttemptCorrect: boolean;
  attempts: number;
  matchKind?: 'exact' | 'normalized-tashkeel' | 'variant' | 'empty' | 'diacritic-mismatch' | 'near-miss' | 'incorrect';
  diacriticWarning?: boolean;
  mistakeCategory?: MistakeCategory;
  submittedAt: string;
}

export interface LessonSessionMetadata {
  showDiacritics?: boolean;
  showTransliteration?: boolean;
  stageHintSeen?: boolean;
  activeAttemptId?: string;
  lastStageId?: LessonStageId;
  unlockedByOverride?: boolean;
}

export interface LessonSession {
  lessonId: string;
  currentStepIndex: number;
  completedSectionIds: string[];
  exerciseAnswers: Record<string, StoredExerciseAnswer>;
  /** First-attempt correctness per exerciseId (used for fair bounded scoring) */
  exerciseResults: Record<string, boolean>;
  /** Most recent correctness per exerciseId (reflects retries) */
  latestResults?: Record<string, boolean>;
  startedAt: string;
  lastActivityAt: string;
  timeSpentSeconds: number;
  completionStatus: LessonCompletionStatus;
  currentAttempt: number;
  lastCompletedAttempt?: number;
  mistakeExerciseIds?: string[];
  metadata?: LessonSessionMetadata;
}

export interface ExerciseAttemptRecord {
  id?: number;
  lessonId: string;
  attemptNumber: number;
  exerciseId: string;
  exerciseType: ExerciseType;
  skill: LearningSkill;
  conceptKey?: string;
  relatedVocabIds?: string[];
  isCorrect: boolean;
  submittedAnswer: string;
  mistakeCategory?: MistakeCategory;
  timeSpentMs?: number;
  timestamp: string;
}

export interface ActivityLog {
  id?: number;
  date: string; // YYYY-MM-DD
  timestamp: string;
  kind: 'lesson' | 'review' | 'reading' | 'listening' | 'conversation' | 'ai' | 'placement';
  title: string;
  xpEarned: number;
  minutesSpent: number;
  score?: number;
}

export interface Achievement {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  unlockedAt?: string;
  progress: number;
  target: number;
}

export interface AIProviderConfig {
  enabled: boolean;
  provider: 'gemini' | 'openai-compatible';
  endpoint: string;
  model: string;
  persistLocally: boolean;
}

export interface TranslationProviderConfig {
  provider: 'local-only' | 'mymemory' | 'libretranslate';
  libreTranslateEndpoint: string;
}

export interface WordAnnotation {
  word: string;
  cleanWord: string;
  translation: string;
  pronunciation: string;
  ipa?: string;
  partOfSpeech: string;
  lang: 'ar' | 'en';
  exampleSentence?: string;
  exampleTranslation?: string;
  source: 'dictionary' | 'remote' | 'fallback';
}

export interface PlacementQuestion {
  id: string;
  targetLanguage?: TargetLanguage;
  /** @deprecated Legacy field */
  direction?: LegacyLearningDirection;
  level: LevelCode;
  prompt: LocalizedText;
  stimulus?: string;
  options: ExerciseOption[];
  correctOptionId: string;
  explanation: LocalizedText;
}

export interface GeneratedAIItem {
  id: string;
  createdAt: string;
  kind: 'vocabulary' | 'reading' | 'grammar' | 'writing';
  targetLanguage?: TargetLanguage;
  /** @deprecated Legacy field */
  direction?: LegacyLearningDirection;
  title: string;
  payload: unknown;
  flaggedIssue?: string;
}

export * from './curriculum';
export * from './assessment';
export * from './vocabulary';
export * from './scenarios';
