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

export const ExportPayloadSchema = z.union([ExportPayloadV2Schema, ExportPayloadV1Schema]);

export type ExportPayload = z.infer<typeof ExportPayloadV2Schema>;
export type ExportPayloadV1 = z.infer<typeof ExportPayloadV1Schema>;

export const AIVocabSetSchema = z.object({
  title: z.string().min(1),
  topic: z.string().min(1),
  words: z
    .array(
      z.object({
        word: z.string().min(1),
        translation: z.string().min(1),
        pronunciation: z.string().optional().default(''),
        partOfSpeech: z.string().optional().default('noun'),
        exampleSentence: z.string().optional().default(''),
        exampleTranslation: z.string().optional().default(''),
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
