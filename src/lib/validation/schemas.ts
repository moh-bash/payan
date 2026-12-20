import { z } from 'zod';

export const ExportPayloadSchema = z.object({
  schemaVersion: z.number().int().positive(),
  exportedAt: z.string(),
  app: z.literal('bayan-language-studio'),
  profile: z.array(z.record(z.string(), z.unknown())).optional(),
  lessonProgress: z.array(z.record(z.string(), z.unknown())).optional(),
  vocabulary: z.array(z.record(z.string(), z.unknown())).optional(),
  activityLogs: z.array(z.record(z.string(), z.unknown())).optional(),
  bookmarks: z.array(z.record(z.string(), z.unknown())).optional(),
  readingHistory: z.array(z.record(z.string(), z.unknown())).optional(),
  listeningHistory: z.array(z.record(z.string(), z.unknown())).optional(),
  conversationHistory: z.array(z.record(z.string(), z.unknown())).optional(),
  aiContent: z.array(z.record(z.string(), z.unknown())).optional(),
});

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
