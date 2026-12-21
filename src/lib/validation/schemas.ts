import { z } from 'zod';

const LevelCodeSchema = z.enum(['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
const LegacyLearningDirectionSchema = z.enum(['en-to-ar', 'ar-to-en']);
const TargetLanguageSchema = z.literal('ar');
const UILanguageSchema = z.enum(['en', 'fr', 'es', 'ar']);
const ThemeModeSchema = z.enum(['light', 'dark']);
const VocabStatusSchema = z.enum(['new', 'learning', 'reviewing', 'mastered']);

const LegacyArchiveKindSchema = z.enum([
  'profile-meta',
  'lessonProgress',
  'vocabulary',
  'bookmarks',
  'readingHistory',
  'listeningHistory',
  'conversationHistory',
  'aiContent',
]);

export const LegacyArchiveRecordSchema = z.object({
  id: z.string().min(1),
  kind: LegacyArchiveKindSchema,
  originalId: z.string().min(1),
  reason: z.literal('english-learning-track-retired'),
  archivedAt: z.string().min(8),
  payload: z.unknown(),
});

export const LegacyUserProfileV1Schema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(120),
  nativeLanguage: UILanguageSchema,
  learningDirection: LegacyLearningDirectionSchema.optional(),
  targetLanguage: TargetLanguageSchema.optional(),
  currentLevel: LevelCodeSchema,
  dailyGoalMinutes: z.number().int().min(1).max(360),
  interests: z.array(z.string()).default([]),
  onboardingCompleted: z.boolean(),
  xp: z.number().int().min(0),
  streakDays: z.number().int().min(0),
  longestStreak: z.number().int().min(0),
  lastActiveDate: z.string(),
  createdAt: z.string(),
  theme: ThemeModeSchema,
  showDiacritics: z.boolean(),
  showTransliteration: z.boolean(),
  preferredTtsVoiceAr: z.string().optional(),
  preferredTtsVoiceEn: z.string().optional(),
  ttsRate: z.number().min(0.4).max(2.0),
});

export const UserProfileSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(120),
  nativeLanguage: UILanguageSchema,
  targetLanguage: TargetLanguageSchema.default('ar'),
  currentLevel: LevelCodeSchema,
  dailyGoalMinutes: z.number().int().min(1).max(360),
  interests: z.array(z.string()).default([]),
  onboardingCompleted: z.boolean(),
  xp: z.number().int().min(0),
  streakDays: z.number().int().min(0),
  longestStreak: z.number().int().min(0),
  lastActiveDate: z.string(),
  createdAt: z.string(),
  theme: ThemeModeSchema,
  showDiacritics: z.boolean(),
  showTransliteration: z.boolean(),
  preferredTtsVoiceAr: z.string().optional(),
  ttsRate: z.number().min(0.4).max(2.0),
});

export const LessonProgressSchema = z.object({
  lessonId: z.string().min(1),
  completed: z.boolean(),
  bestScore: z.number().min(0).max(100),
  attempts: z.number().int().min(0),
  lastCompletedAt: z.string().optional(),
  timeSpentSeconds: z.number().min(0),
  lastScore: z.number().min(0).max(100).optional(),
  lastAttemptAt: z.string().optional(),
  needsReview: z.boolean().optional(),
  xpAwardedTotal: z.number().min(0).optional(),
  rewardedAttemptIds: z.array(z.string()).optional(),
});

const ExerciseTypeSchema = z.enum([
  'multiple-choice',
  'matching',
  'fill-blank',
  'sentence-order',
  'listen-select',
  'listen-write',
  'translate',
  'grammar',
  'conversation-completion',
  'writing',
  'pronunciation',
]);

const LearningSkillSchema = z.enum([
  'script',
  'vocabulary',
  'grammar',
  'listening',
  'reading',
  'speaking',
  'syntax',
]);

const MistakeCategorySchema = z.enum([
  'vocab-recognition',
  'listening-comprehension',
  'sentence-order',
  'grammar-rule',
  'diacritics-script',
  'pronunciation',
]);

const LessonCompletionStatusSchema = z.enum([
  'not-started',
  'in-progress',
  'completed',
  'needs-review',
]);

const LessonStageIdSchema = z.enum([
  'warmup',
  'learn',
  'explore',
  'practice',
  'use-it',
  'review',
]);

export const StoredExerciseAnswerSchema = z.object({
  exerciseId: z.string().min(1),
  exerciseType: ExerciseTypeSchema,
  selectedOptionId: z.string().optional(),
  textAnswer: z.string().optional(),
  orderedWords: z.array(z.string()).optional(),
  matchedIds: z.array(z.string()).optional(),
  transcript: z.string().optional(),
  submittedValue: z.string().optional(),
  isCorrect: z.boolean(),
  firstAttemptCorrect: z.boolean(),
  attempts: z.number().int().min(1),
  matchKind: z
    .enum(['exact', 'normalized-tashkeel', 'variant', 'empty', 'diacritic-mismatch', 'near-miss', 'incorrect'])
    .optional(),
  diacriticWarning: z.boolean().optional(),
  mistakeCategory: MistakeCategorySchema.optional(),
  submittedAt: z.string().min(8),
});

export const LessonSessionSchema = z.object({
  lessonId: z.string().min(1),
  currentStepIndex: z.number().int().min(0),
  completedSectionIds: z.array(z.string()).default([]),
  exerciseAnswers: z.record(z.string(), StoredExerciseAnswerSchema).default({}),
  exerciseResults: z.record(z.string(), z.boolean()).default({}),
  latestResults: z.record(z.string(), z.boolean()).optional(),
  startedAt: z.string().min(8),
  lastActivityAt: z.string().min(8),
  timeSpentSeconds: z.number().min(0),
  completionStatus: LessonCompletionStatusSchema,
  currentAttempt: z.number().int().min(1),
  lastCompletedAttempt: z.number().int().min(0).optional(),
  mistakeExerciseIds: z.array(z.string()).optional(),
  metadata: z
    .object({
      showDiacritics: z.boolean().optional(),
      showTransliteration: z.boolean().optional(),
      stageHintSeen: z.boolean().optional(),
      activeAttemptId: z.string().optional(),
      lastStageId: LessonStageIdSchema.optional(),
      unlockedByOverride: z.boolean().optional(),
    })
    .optional(),
});

export const ExerciseAttemptRecordSchema = z.object({
  id: z.number().int().positive().optional(),
  lessonId: z.string().min(1),
  attemptNumber: z.number().int().min(1),
  exerciseId: z.string().min(1),
  exerciseType: ExerciseTypeSchema,
  skill: LearningSkillSchema,
  conceptKey: z.string().optional(),
  relatedVocabIds: z.array(z.string()).optional(),
  isCorrect: z.boolean(),
  submittedAnswer: z.string(),
  mistakeCategory: MistakeCategorySchema.optional(),
  timeSpentMs: z.number().min(0).optional(),
  timestamp: z.string().min(8),
});

export const VocabItemSchema = z.object({
  id: z.string().min(1),
  word: z.string().min(1),
  translation: z.string().min(1),
  translations: z
    .object({
      en: z.string().optional(),
      fr: z.string().optional(),
      es: z.string().optional(),
    })
    .optional(),
  targetLanguage: TargetLanguageSchema.optional(),
  direction: LegacyLearningDirectionSchema.optional(),
  pronunciation: z.string().default(''),
  ipa: z.string().optional(),
  partOfSpeech: z.string().default('word'),
  exampleSentence: z.string().default(''),
  exampleTranslation: z.string().default(''),
  level: LevelCodeSchema,
  topic: z.string().default('General'),
  illustrationKey: z.string().optional(),
  relatedIds: z.array(z.string()).optional(),
  favorite: z.boolean().optional(),
  status: VocabStatusSchema.optional(),
  interval: z.number().min(0).optional(),
  easeFactor: z.number().min(1.0).max(5.0).optional(),
  repetitions: z.number().int().min(0).optional(),
  correctCount: z.number().int().min(0).optional(),
  incorrectCount: z.number().int().min(0).optional(),
  lastReviewDate: z.string().optional(),
  nextReviewDate: z.string().optional(),
  source: z.enum(['curriculum', 'user', 'ai']).optional(),
  createdAt: z.string().optional(),
  normalizedWord: z.string().optional(),
  verified: z.boolean().optional(),
  root: z.string().optional(),
  singular: z.string().optional(),
  pluralForms: z.array(z.string()).optional(),
  feminineForm: z.string().optional(),
  masculineForm: z.string().optional(),
  synonyms: z.array(z.string()).optional(),
  antonyms: z.array(z.string()).optional(),
  collocations: z.array(z.string()).optional(),
  wordPattern: z.string().optional(),
  grammarNote: z
    .object({
      en: z.string(),
      ar: z.string(),
      fr: z.string().optional(),
      es: z.string().optional(),
    })
    .optional(),
  variety: z.enum(['msa', 'egyptian', 'levantine', 'gulf', 'maghrebi', 'classical']).optional(),
  register: z.enum(['neutral', 'formal', 'polite', 'informal', 'literary', 'religious', 'colloquial']).optional(),
  frequency: z.enum(['core', 'common', 'expanding']).optional(),
  senses: z
    .array(
      z.object({
        id: z.string().min(1),
        gloss: z.object({
          en: z.string(),
          ar: z.string(),
          fr: z.string().optional(),
          es: z.string().optional(),
        }),
        partOfSpeech: z.string().optional(),
        exampleSentence: z.string().optional(),
        exampleTranslation: z
          .object({
            en: z.string(),
            ar: z.string(),
            fr: z.string().optional(),
            es: z.string().optional(),
          })
          .optional(),
        register: z.enum(['neutral', 'formal', 'polite', 'informal', 'literary', 'religious', 'colloquial']).optional(),
        note: z
          .object({
            en: z.string(),
            ar: z.string(),
            fr: z.string().optional(),
            es: z.string().optional(),
          })
          .optional(),
      })
    )
    .optional(),
  sourceLessonId: z.string().optional(),
  acquisitionStage: z.enum(['encountered', 'saved', 'practiced', 'reviewed']).optional(),
  encounterCount: z.number().int().min(0).optional(),
  relatedLessonIds: z.array(z.string()).optional(),
  relatedDialogueIds: z.array(z.string()).optional(),
  conceptKeys: z.array(z.string()).optional(),
  firstLearnedAt: z.string().optional(),
  lapseCount: z.number().int().min(0).optional(),
  recallConfidence: z.number().min(0).max(100).optional(),
  reviewHistory: z
    .array(
      z.object({
        at: z.string().min(8),
        quality: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
        intervalDays: z.number().min(0),
        easeFactor: z.number().min(1.0).max(5.0),
        mode: z
          .enum(['flashcard', 'recognition', 'recall', 'listening', 'spelling', 'sentence-construction', 'contextual'])
          .optional(),
      })
    )
    .optional(),
  imageMeta: z
    .object({
      assetKey: z.string().optional(),
      alt: z.object({
        en: z.string(),
        ar: z.string(),
        fr: z.string().optional(),
        es: z.string().optional(),
      }),
      source: z.string().optional(),
      license: z.string().optional(),
      attribution: z.string().optional(),
      senseId: z.string().optional(),
    })
    .optional(),
  audioMeta: z
    .object({
      kind: z.enum(['tts', 'recorded']),
      lang: z.literal('ar-SA'),
      url: z.string().optional(),
      attribution: z.string().optional(),
      cacheKey: z.string().optional(),
    })
    .optional(),
});

export const ActivityLogSchema = z.object({
  id: z.number().int().positive().optional(),
  date: z.string().min(8),
  timestamp: z.string().min(8),
  kind: z.enum(['lesson', 'review', 'reading', 'listening', 'conversation', 'ai', 'placement']),
  title: z.string().min(1),
  xpEarned: z.number().min(0),
  minutesSpent: z.number().min(0),
  score: z.number().min(0).max(100).optional(),
});

export const BookmarkRecordSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(['lesson', 'reading', 'listening', 'conversation']),
  refId: z.string().min(1),
  title: z.string().min(1),
  createdAt: z.string().min(8),
});

export const ReadingHistoryRecordSchema = z.object({
  id: z.string().min(1),
  completed: z.boolean(),
  score: z.number().min(0).max(100).optional(),
  lastReadAt: z.string().min(8),
});

export const ListeningHistoryRecordSchema = z.object({
  id: z.string().min(1),
  completed: z.boolean(),
  score: z.number().min(0).max(100).optional(),
  lastListenedAt: z.string().min(8),
});

export const ConversationHistoryRecordSchema = z.object({
  id: z.string().min(1),
  completed: z.boolean(),
  mode: z.enum(['guided', 'free']),
  lastPracticedAt: z.string().min(8),
  status: z
    .enum(['not-started', 'started', 'in-progress', 'completed', 'needs-practice', 'strong-performance'])
    .optional(),
  startedAt: z.string().optional(),
  currentTurnIndex: z.number().int().min(0).optional(),
  rolePlayCharacterIds: z.array(z.string()).optional(),
  rolePlayCompleted: z.boolean().optional(),
  comprehensionScore: z.number().min(0).max(100).optional(),
  activityScore: z.number().min(0).max(100).optional(),
  activityResults: z
    .record(
      z.string(),
      z.object({
        isCorrect: z.boolean(),
        score: z.number().min(0).max(100),
        attempts: z.number().int().min(1),
        answeredAt: z.string(),
      })
    )
    .optional(),
  difficultExpressions: z.array(z.string()).optional(),
  savedVocabIds: z.array(z.string()).optional(),
  listeningCompleted: z.boolean().optional(),
  attempts: z.number().int().min(0).optional(),
});

export const GeneratedAIItemSchema = z.object({
  id: z.string().min(1),
  createdAt: z.string().min(8),
  kind: z.enum(['vocabulary', 'reading', 'grammar', 'writing']),
  targetLanguage: TargetLanguageSchema.optional(),
  direction: LegacyLearningDirectionSchema.optional(),
  title: z.string().min(1),
  payload: z.unknown(),
  flaggedIssue: z.string().optional(),
});

export const ExportPayloadV1Schema = z.object({
  schemaVersion: z.literal(1),
  exportedAt: z.string().min(8),
  app: z.literal('bayan-language-studio'),
  profile: z.array(LegacyUserProfileV1Schema).default([]),
  lessonProgress: z.array(LessonProgressSchema).default([]),
  vocabulary: z.array(VocabItemSchema).default([]),
  activityLogs: z.array(ActivityLogSchema).default([]),
  bookmarks: z.array(BookmarkRecordSchema).default([]),
  readingHistory: z.array(ReadingHistoryRecordSchema).default([]),
  listeningHistory: z.array(ListeningHistoryRecordSchema).default([]),
  conversationHistory: z.array(ConversationHistoryRecordSchema).default([]),
  aiContent: z.array(GeneratedAIItemSchema).default([]),
});

export const ExportPayloadV2Schema = z.object({
  schemaVersion: z.literal(2),
  exportedAt: z.string().min(8),
  app: z.literal('bayan-language-studio'),
  profile: z.array(UserProfileSchema).default([]),
  lessonProgress: z.array(LessonProgressSchema).default([]),
  vocabulary: z.array(VocabItemSchema).default([]),
  activityLogs: z.array(ActivityLogSchema).default([]),
  bookmarks: z.array(BookmarkRecordSchema).default([]),
  readingHistory: z.array(ReadingHistoryRecordSchema).default([]),
  listeningHistory: z.array(ListeningHistoryRecordSchema).default([]),
  conversationHistory: z.array(ConversationHistoryRecordSchema).default([]),
  aiContent: z.array(GeneratedAIItemSchema).default([]),
  legacyArchive: z.array(LegacyArchiveRecordSchema).default([]),
});

export const ExportPayloadV3Schema = z.object({
  schemaVersion: z.literal(3),
  exportedAt: z.string().min(8),
  app: z.literal('bayan-language-studio'),
  profile: z.array(UserProfileSchema).default([]),
  lessonProgress: z.array(LessonProgressSchema).default([]),
  vocabulary: z.array(VocabItemSchema).default([]),
  activityLogs: z.array(ActivityLogSchema).default([]),
  bookmarks: z.array(BookmarkRecordSchema).default([]),
  readingHistory: z.array(ReadingHistoryRecordSchema).default([]),
  listeningHistory: z.array(ListeningHistoryRecordSchema).default([]),
  conversationHistory: z.array(ConversationHistoryRecordSchema).default([]),
  aiContent: z.array(GeneratedAIItemSchema).default([]),
  legacyArchive: z.array(LegacyArchiveRecordSchema).default([]),
  lessonSessions: z.array(LessonSessionSchema).default([]),
  exerciseAttempts: z.array(ExerciseAttemptRecordSchema).default([]),
});

const AssessmentDimensionSchema = z.enum([
  'script-reading',
  'vocabulary',
  'grammar',
  'listening',
  'writing',
  'communication',
]);

const AssessmentTypeSchema = z.enum([
  'placement',
  'unit-check',
  'level-check',
  'lesson-review',
  'skill-check',
  'remediation',
  'reassessment',
]);

export const AssessmentHistoryRecordSchema = z.object({
  id: z.string().min(1),
  date: z.string().min(8),
  completedAt: z.string().min(8),
  type: AssessmentTypeSchema,
  estimatedLevel: LevelCodeSchema,
  confidence: z.enum(['low', 'medium', 'high']),
  coveragePct: z.number().min(0).max(100),
  overallAccuracyPct: z.number().min(0).max(100).nullable(),
  totalAnswered: z.number().int().min(0),
  totalSkipped: z.number().int().min(0),
  durationSeconds: z.number().min(0),
  skillScores: z.record(
    AssessmentDimensionSchema,
    z.object({
      level: LevelCodeSchema.nullable(),
      accuracyPct: z.number().min(0).max(100).nullable(),
      evidenceStatus: z.enum(['assessed', 'preliminary', 'insufficient-evidence']),
    })
  ),
  conceptsNeedingAttention: z.array(z.string()).default([]),
  recommendedStartLessonId: z.string().optional(),
  explanationLanguage: UILanguageSchema,
  targetUnitId: z.string().optional(),
  targetLevel: LevelCodeSchema.optional(),
});

export const ExportPayloadV4Schema = z.object({
  schemaVersion: z.literal(4),
  exportedAt: z.string().min(8),
  app: z.literal('bayan-language-studio'),
  profile: z.array(UserProfileSchema).default([]),
  lessonProgress: z.array(LessonProgressSchema).default([]),
  vocabulary: z.array(VocabItemSchema).default([]),
  activityLogs: z.array(ActivityLogSchema).default([]),
  bookmarks: z.array(BookmarkRecordSchema).default([]),
  readingHistory: z.array(ReadingHistoryRecordSchema).default([]),
  listeningHistory: z.array(ListeningHistoryRecordSchema).default([]),
  conversationHistory: z.array(ConversationHistoryRecordSchema).default([]),
  aiContent: z.array(GeneratedAIItemSchema).default([]),
  legacyArchive: z.array(LegacyArchiveRecordSchema).default([]),
  lessonSessions: z.array(LessonSessionSchema).default([]),
  exerciseAttempts: z.array(ExerciseAttemptRecordSchema).default([]),
  assessmentHistory: z.array(AssessmentHistoryRecordSchema).default([]),
});

export const ExportPayloadSchema = z.union([
  ExportPayloadV4Schema,
  ExportPayloadV3Schema,
  ExportPayloadV2Schema,
  ExportPayloadV1Schema,
]);

export type ExportPayload = z.infer<typeof ExportPayloadV4Schema>;
export type ExportPayloadV3 = z.infer<typeof ExportPayloadV3Schema>;
export type ExportPayloadV2 = z.infer<typeof ExportPayloadV2Schema>;
export type ExportPayloadV1 = z.infer<typeof ExportPayloadV1Schema>;

export const AIVocabSetSchema = z.object({
  title: z.string().min(1),
  topic: z.string().min(1),
  words: z
    .array(
      z.object({
        word: z.string().min(1),
        translation: z.string().min(1),
        translations: z
          .object({
            en: z.string().optional(),
            fr: z.string().optional(),
            es: z.string().optional(),
          })
          .optional(),
        pronunciation: z.string().optional().default(''),
        partOfSpeech: z.string().optional().default('noun'),
        exampleSentence: z.string().optional().default(''),
        exampleTranslation: z.string().optional().default(''),
        root: z.string().optional(),
        grammarNote: z.string().optional(),
        relatedWords: z.array(z.string()).optional(),
        register: z.enum(['neutral', 'formal', 'polite', 'informal', 'literary', 'religious', 'colloquial']).optional(),
        imageUrl: z.string().optional(),
        audioUrl: z.string().optional(),
      })
    )
    .min(1)
    .max(20),
});

export const AIReadingPassageSchema = z.object({
  title: z.string().min(1),
  titleTranslation: z.string().min(1),
  paragraphs: z
    .array(
      z.object({
        target: z.string().min(1),
        translation: z.string().min(1),
      })
    )
    .min(1),
  vocabulary: z
    .array(
      z.object({
        word: z.string().min(1),
        translation: z.string().min(1),
        pronunciation: z.string().optional().default(''),
      })
    )
    .default([]),
  questions: z
    .array(
      z.object({
        question: z.string().min(1),
        options: z.array(z.string()).min(2),
        correctIndex: z.number().int().min(0),
        explanation: z.string().optional().default(''),
      })
    )
    .default([]),
});

export const AIGrammarResponseSchema = z.object({
  summary: z.string().min(1),
  rule: z.string().min(1),
  examples: z
    .array(
      z.object({
        target: z.string(),
        translation: z.string(),
        note: z.string().optional(),
      })
    )
    .default([]),
  commonMistakes: z.array(z.string()).default([]),
  practiceQuestion: z
    .object({
      prompt: z.string(),
      answer: z.string(),
    })
    .optional(),
});

export const AIWritingFeedbackSchema = z.object({
  correctedVersion: z.string().min(1),
  overallComment: z.string().min(1),
  mistakes: z
    .array(
      z.object({
        original: z.string(),
        correction: z.string(),
        explanation: z.string(),
      })
    )
    .default([]),
  betterExpressions: z.array(z.string()).default([]),
  vocabularySuggestions: z.array(z.string()).default([]),
});

export type AIVocabSet = z.infer<typeof AIVocabSetSchema>;
export type AIReadingPassage = z.infer<typeof AIReadingPassageSchema>;
export type AIGrammarResponse = z.infer<typeof AIGrammarResponseSchema>;
export type AIWritingFeedback = z.infer<typeof AIWritingFeedbackSchema>;
