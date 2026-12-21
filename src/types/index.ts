export type LearningDirection = 'en-to-ar' | 'ar-to-en';
export type UILanguage = 'en' | 'ar';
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
  | 'ai-tutor'
  | 'progress'
  | 'settings'
  | 'search'
  | 'about';

export interface BilingualText {
  en: string;
  ar: string;
}

export interface VocabItem {
  id: string;
  word: string; // Target language (Arabic with diacritics or English)
  translation: string; // Native explanation/translation
  direction: LearningDirection;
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

export interface Exercise {
  id: string;
  type: ExerciseType;
  prompt: BilingualText;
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
  explanation: BilingualText;
  hint?: BilingualText;
  blankSentence?: string; // Contains "___"
  contextLines?: { speaker: string; text: string; translation: string }[];
  sampleAnswer?: string;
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
  title: BilingualText;
  summary: BilingualText;
  rule: string;
  examples: {
    target: string;
    transliteration?: string;
    native: string;
    note?: string;
  }[];
  commonMistake?: BilingualText;
}

export interface LessonSection {
  id: string;
  kind: 'intro' | 'visual-alphabet' | 'vocabulary' | 'grammar' | 'examples' | 'reading' | 'listening';
  title: BilingualText;
  body: BilingualText;
  letters?: LetterCard[];
  vocabIds?: string[];
  grammarPoint?: GrammarPoint;
  examples?: { target: string; transliteration?: string; native: string; audioText?: string }[];
  passage?: {
    text: string;
    translation: string;
    audioText?: string;
  };
  tip?: BilingualText;
}

export interface Lesson {
  id: string;
  direction: LearningDirection;
  level: LevelCode;
  stageNumber: number;
  unitId: string;
  order: number;
  title: BilingualText;
  subtitle: BilingualText;
  durationMinutes: number;
  xpReward: number;
  objectives: BilingualText[];
  illustrationKey?: string;
  sections: LessonSection[];
  exercises: Exercise[];
  summary: BilingualText;
  nextLessonId?: string;
}

export interface CurriculumUnit {
  id: string;
  direction: LearningDirection;
  level: LevelCode;
  stageNumber: number;
  stageTitle: BilingualText;
  title: BilingualText;
  description: BilingualText;
  illustrationKey: string;
  lessonIds: string[];
}

export interface ReadingPassage {
  id: string;
  direction: LearningDirection;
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
    question: BilingualText;
    options: ExerciseOption[];
    correctOptionId: string;
    explanation: BilingualText;
  }[];
  keyVocabIds: string[];
  source?: 'curriculum' | 'ai';
}

export interface ListeningTrack {
  id: string;
  direction: LearningDirection;
  level: LevelCode;
  topic: string;
  title: BilingualText;
  durationLabel: string;
  kind: 'words' | 'sentences' | 'dialogue';
  lines: {
    speaker?: string;
    text: string;
    translation: string;
  }[];
  questions: {
    id: string;
    question: BilingualText;
    options: ExerciseOption[];
    correctOptionId: string;
    explanation: BilingualText;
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
    feedback: BilingualText;
  }[];
}

export interface ConversationScenario {
  id: string;
  direction: LearningDirection;
  level: LevelCode;
  topic: string;
  title: BilingualText;
  description: BilingualText;
  illustrationKey: string;
  objectives: BilingualText[];
  partnerName: string;
  learnerRole: string;
  usefulVocab: { word: string; translation: string; transliteration?: string }[];
  turns: DialogueTurn[];
}

export interface UserProfile {
  id: string; // 'default'
  name: string;
  nativeLanguage: UILanguage;
  learningDirection: LearningDirection;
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
  preferredTtsVoiceEn?: string;
  ttsRate: number;
}

export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  bestScore: number; // 0-100
  attempts: number;
  lastCompletedAt?: string;
  timeSpentSeconds: number;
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
  title: BilingualText;
  description: BilingualText;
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
  direction: LearningDirection;
  level: LevelCode;
  prompt: BilingualText;
  stimulus?: string;
  options: ExerciseOption[];
  correctOptionId: string;
  explanation: BilingualText;
}

export interface GeneratedAIItem {
  id: string;
  createdAt: string;
  kind: 'vocabulary' | 'reading' | 'grammar' | 'writing';
  direction: LearningDirection;
  title: string;
  payload: unknown;
  flaggedIssue?: string;
}
