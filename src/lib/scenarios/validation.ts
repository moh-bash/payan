import { z } from 'zod';
import type { CommunicationScenario, FunctionalLanguageItem } from '../../types/scenarios';

export const LocalizedTextSchema = z.object({
  en: z.string().min(1),
  ar: z.string().min(1),
  fr: z.string().optional(),
  es: z.string().optional(),
});

const LevelCodeSchema = z.enum(['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2']);

export const ScenarioCategoryIdSchema = z.enum([
  'everyday-life',
  'shopping-services',
  'food-restaurants',
  'healthcare-hospital',
  'travel-transportation',
  'education-university',
  'work-professional',
  'social-situations',
]);

export const SpokenAlternativeSchema = z.object({
  dialect: z.enum(['Egyptian', 'Levantine', 'Gulf', 'Maghrebi']),
  text: z.string().min(1),
  transliteration: z.string().optional(),
  msaEquivalent: z.string().min(1),
  note: LocalizedTextSchema,
});

export const ScenarioExpressionSchema = z.object({
  id: z.string().min(1),
  arabic: z.string().min(1),
  transliteration: z.string().optional(),
  translation: LocalizedTextSchema,
  register: z.enum(['formal', 'polite', 'neutral', 'informal']),
  contextNote: LocalizedTextSchema.optional(),
  spokenAlternative: SpokenAlternativeSchema.optional(),
});

export const ScenarioCharacterSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  nameAr: z.string().min(1),
  role: LocalizedTextSchema,
  accent: z.enum(['teal', 'terracotta', 'sky', 'plum', 'sage']),
  description: LocalizedTextSchema.optional(),
});

export const ScenarioGrammarRefSchema = z.object({
  id: z.string().min(1),
  conceptKey: z.string().min(1),
  title: LocalizedTextSchema,
  explanation: LocalizedTextSchema,
  example: z.string().optional(),
  visualStudioTab: z.enum(['script', 'harakat', 'grammar']).optional(),
});

export const ScenarioDialogueTurnSchema = z.object({
  id: z.string().min(1),
  characterId: z.string().min(1),
  text: z.string().min(1),
  transliteration: z.string().optional(),
  translation: LocalizedTextSchema,
  audioUrl: z.string().url().optional(),
  vocabIds: z.array(z.string()).optional(),
  keyExpressions: z.array(z.string()).optional(),
  grammarRefIds: z.array(z.string()).optional(),
  contextNote: LocalizedTextSchema.optional(),
  alternativeExpressions: z.array(ScenarioExpressionSchema).optional(),
  spokenAlternative: SpokenAlternativeSchema.optional(),
});

export const ScenarioActivityOptionSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
  translation: LocalizedTextSchema.optional(),
  appropriateness: z.enum(['best', 'acceptable', 'inappropriate']).optional(),
  feedback: LocalizedTextSchema,
});

export const ScenarioActivitySchema = z.discriminatedUnion('kind', [
  z.object({
    id: z.string().min(1),
    kind: z.literal('complete-conversation'),
    title: LocalizedTextSchema,
    prompt: LocalizedTextSchema,
    contextTurns: z.array(
      z.object({
        speakerName: z.string().min(1),
        text: z.string().min(1),
        translation: LocalizedTextSchema.optional(),
      })
    ).min(1),
    options: z.array(ScenarioActivityOptionSchema).min(2),
    correctOptionId: z.string().min(1),
    explanation: LocalizedTextSchema,
  }),
  z.object({
    id: z.string().min(1),
    kind: z.literal('natural-response'),
    title: LocalizedTextSchema,
    prompt: LocalizedTextSchema,
    situation: LocalizedTextSchema,
    options: z.array(ScenarioActivityOptionSchema).min(2),
    correctOptionId: z.string().min(1),
    acceptableOptionIds: z.array(z.string()).optional(),
    explanation: LocalizedTextSchema,
  }),
  z.object({
    id: z.string().min(1),
    kind: z.literal('arrange-dialogue'),
    title: LocalizedTextSchema,
    prompt: LocalizedTextSchema,
    items: z.array(
      z.object({
        id: z.string().min(1),
        speakerName: z.string().min(1),
        text: z.string().min(1),
        translation: LocalizedTextSchema.optional(),
      })
    ).min(2),
    correctOrder: z.array(z.string().min(1)).min(2),
    explanation: LocalizedTextSchema,
  }),
  z.object({
    id: z.string().min(1),
    kind: z.literal('what-would-you-say'),
    title: LocalizedTextSchema,
    prompt: LocalizedTextSchema,
    situation: LocalizedTextSchema,
    registerHint: LocalizedTextSchema.optional(),
    options: z.array(ScenarioActivityOptionSchema).min(2),
    correctOptionId: z.string().min(1),
    explanation: LocalizedTextSchema,
  }),
  z.object({
    id: z.string().min(1),
    kind: z.literal('match-speaker'),
    title: LocalizedTextSchema,
    prompt: LocalizedTextSchema,
    lines: z.array(
      z.object({
        id: z.string().min(1),
        text: z.string().min(1),
        translation: LocalizedTextSchema.optional(),
        correctCharacterId: z.string().min(1),
      })
    ).min(2),
    explanation: LocalizedTextSchema,
  }),
  z.object({
    id: z.string().min(1),
    kind: z.literal('contextual-vocab'),
    title: LocalizedTextSchema,
    prompt: LocalizedTextSchema,
    sentenceContext: z.string().min(1),
    targetWord: z.string().min(1),
    options: z.array(ScenarioActivityOptionSchema).min(2),
    correctOptionId: z.string().min(1),
    explanation: LocalizedTextSchema,
  }),
  z.object({
    id: z.string().min(1),
    kind: z.literal('build-response'),
    title: LocalizedTextSchema,
    prompt: LocalizedTextSchema,
    situation: LocalizedTextSchema,
    tiles: z.array(z.string().min(1)).min(2),
    correctOrder: z.array(z.string().min(1)).min(2),
    acceptedOrders: z.array(z.array(z.string().min(1))).optional(),
    translation: LocalizedTextSchema.optional(),
    explanation: LocalizedTextSchema,
  }),
  z.object({
    id: z.string().min(1),
    kind: z.literal('comprehension'),
    title: LocalizedTextSchema,
    prompt: LocalizedTextSchema,
    questionFocus: z.enum(['who-said', 'what-happened', 'what-wanted', 'next-response']),
    options: z.array(ScenarioActivityOptionSchema).min(2),
    correctOptionId: z.string().min(1),
    explanation: LocalizedTextSchema,
  }),
]);

export const CommunicationScenarioSchema = z.object({
  id: z.string().min(1),
  title: LocalizedTextSchema,
  shortDescription: LocalizedTextSchema,
  category: ScenarioCategoryIdSchema,
  level: LevelCodeSchema,
  prerequisites: z.array(z.string()),
  objectives: z.array(LocalizedTextSchema).min(1),
  estimatedMinutes: z.number().int().min(1).max(120),
  setting: LocalizedTextSchema,
  context: LocalizedTextSchema,
  illustrationKey: z.string().min(1),
  variety: z.enum(['msa', 'msa-simplified']),
  register: z.enum(['formal', 'neutral', 'informal', 'colloquial', 'literary', 'academic']),
  skillIds: z.array(
    z.enum([
      'reading',
      'listening',
      'speaking',
      'writing',
      'vocabulary',
      'grammar',
      'pronunciation',
      'script-spelling',
      'communication-interaction',
    ])
  ).min(1),
  disclaimer: LocalizedTextSchema.optional(),
  characters: z.array(ScenarioCharacterSchema).min(2),
  turns: z.array(ScenarioDialogueTurnSchema).min(2),
  vocabIds: z.array(z.string()),
  usefulExpressions: z.array(ScenarioExpressionSchema),
  grammarRefs: z.array(ScenarioGrammarRefSchema),
  relatedLessonIds: z.array(z.string()),
  relatedCollectionIds: z.array(z.string()),
  activities: z.array(ScenarioActivitySchema).min(1),
  assessmentCriteria: z.object({
    minimumPassScore: z.number().min(0).max(100),
    strongPerformanceScore: z.number().min(0).max(100),
    requiredActivityCount: z.number().int().min(1),
    criteriaNote: LocalizedTextSchema,
  }),
  contentStatus: z.enum(['complete', 'draft']),
});

export const FunctionalLanguageItemSchema = z.object({
  id: z.string().min(1),
  title: LocalizedTextSchema,
  description: LocalizedTextSchema,
  level: LevelCodeSchema,
  registerNote: LocalizedTextSchema,
  expressions: z.array(ScenarioExpressionSchema).min(1),
  exampleExchange: z.object({
    speakerA: z.string().min(1),
    speakerB: z.string().min(1),
    translation: LocalizedTextSchema,
  }),
  relatedVocabIds: z.array(z.string()),
  relatedScenarioIds: z.array(z.string()),
  quickCheck: z.object({
    prompt: LocalizedTextSchema,
    options: z.array(ScenarioActivityOptionSchema).min(2),
    correctOptionId: z.string().min(1),
    explanation: LocalizedTextSchema,
  }),
});

export interface ScenarioValidationIssue {
  scenarioId: string;
  severity: 'error' | 'warning';
  code:
    | 'SCHEMA_INVALID'
    | 'DUPLICATE_ID'
    | 'UNKNOWN_CHARACTER'
    | 'UNKNOWN_GRAMMAR_REF'
    | 'INVALID_OPTION_REF'
    | 'INVALID_ORDER'
    | 'BROKEN_VOCAB_REF'
    | 'BROKEN_LESSON_REF'
    | 'BROKEN_COLLECTION_REF'
    | 'HEALTHCARE_DISCLAIMER_MISSING';
  message: string;
}

export interface ScenarioValidationReport {
  valid: boolean;
  issues: ScenarioValidationIssue[];
  checkedScenarios: number;
  checkedFunctionalItems: number;
}

export function validateScenarioLibrary(
  scenarios: CommunicationScenario[],
  functionalItems: FunctionalLanguageItem[],
  refs?: {
    validVocabIds?: Set<string>;
    validLessonIds?: Set<string>;
    validCollectionIds?: Set<string>;
  }
): ScenarioValidationReport {
  const issues: ScenarioValidationIssue[] = [];
  const seenIds = new Set<string>();

  for (const sc of scenarios) {
    if (seenIds.has(sc.id)) {
      issues.push({
        scenarioId: sc.id,
        severity: 'error',
        code: 'DUPLICATE_ID',
        message: `Duplicate scenario ID: ${sc.id}`,
      });
    }
    seenIds.add(sc.id);

    const parsed = CommunicationScenarioSchema.safeParse(sc);
    if (!parsed.success) {
      issues.push({
        scenarioId: sc.id,
        severity: 'error',
        code: 'SCHEMA_INVALID',
        message: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
      });
      continue;
    }

    const charIds = new Set(sc.characters.map((c) => c.id));
    const grammarIds = new Set(sc.grammarRefs.map((g) => g.id));

    for (const turn of sc.turns) {
      if (!charIds.has(turn.characterId)) {
        issues.push({
          scenarioId: sc.id,
          severity: 'error',
          code: 'UNKNOWN_CHARACTER',
          message: `Turn ${turn.id} references unknown character ${turn.characterId}`,
        });
      }
      for (const gref of turn.grammarRefIds ?? []) {
        if (!grammarIds.has(gref)) {
          issues.push({
            scenarioId: sc.id,
            severity: 'error',
            code: 'UNKNOWN_GRAMMAR_REF',
            message: `Turn ${turn.id} references unknown grammar ref ${gref}`,
          });
        }
      }
      if (refs?.validVocabIds) {
        for (const vid of turn.vocabIds ?? []) {
          if (!refs.validVocabIds.has(vid)) {
            issues.push({
              scenarioId: sc.id,
              severity: 'warning',
              code: 'BROKEN_VOCAB_REF',
              message: `Turn ${turn.id} references missing vocab ID ${vid}`,
            });
          }
        }
      }
    }

    if (sc.category === 'healthcare-hospital' && !sc.disclaimer) {
      issues.push({
        scenarioId: sc.id,
        severity: 'warning',
        code: 'HEALTHCARE_DISCLAIMER_MISSING',
        message: `Healthcare scenario ${sc.id} should include an educational-only disclaimer.`,
      });
    }

    if (refs?.validVocabIds) {
      for (const vid of sc.vocabIds) {
        if (!refs.validVocabIds.has(vid)) {
          issues.push({
            scenarioId: sc.id,
            severity: 'warning',
            code: 'BROKEN_VOCAB_REF',
            message: `Scenario ${sc.id} references missing vocab ID ${vid}`,
          });
        }
      }
    }

    if (refs?.validLessonIds) {
      for (const lid of sc.relatedLessonIds) {
        if (!refs.validLessonIds.has(lid)) {
          issues.push({
            scenarioId: sc.id,
            severity: 'warning',
            code: 'BROKEN_LESSON_REF',
            message: `Scenario ${sc.id} references missing lesson ID ${lid}`,
          });
        }
      }
    }

    if (refs?.validCollectionIds) {
      for (const cid of sc.relatedCollectionIds) {
        if (!refs.validCollectionIds.has(cid)) {
          issues.push({
            scenarioId: sc.id,
            severity: 'warning',
            code: 'BROKEN_COLLECTION_REF',
            message: `Scenario ${sc.id} references missing collection ID ${cid}`,
          });
        }
      }
    }

    for (const act of sc.activities) {
      if (
        act.kind === 'complete-conversation' ||
        act.kind === 'natural-response' ||
        act.kind === 'what-would-you-say' ||
        act.kind === 'contextual-vocab' ||
        act.kind === 'comprehension'
      ) {
        const optionIds = new Set(act.options.map((o) => o.id));
        if (!optionIds.has(act.correctOptionId)) {
          issues.push({
            scenarioId: sc.id,
            severity: 'error',
            code: 'INVALID_OPTION_REF',
            message: `Activity ${act.id} correctOptionId ${act.correctOptionId} not found in options`,
          });
        }
      } else if (act.kind === 'arrange-dialogue') {
        const itemIds = new Set(act.items.map((i) => i.id));
        if (
          act.correctOrder.length !== act.items.length ||
          act.correctOrder.some((id) => !itemIds.has(id))
        ) {
          issues.push({
            scenarioId: sc.id,
            severity: 'error',
            code: 'INVALID_ORDER',
            message: `Activity ${act.id} correctOrder does not match items`,
          });
        }
      } else if (act.kind === 'match-speaker') {
        for (const line of act.lines) {
          if (!charIds.has(line.correctCharacterId)) {
            issues.push({
              scenarioId: sc.id,
              severity: 'error',
              code: 'UNKNOWN_CHARACTER',
              message: `Activity ${act.id} line ${line.id} references unknown character ${line.correctCharacterId}`,
            });
          }
        }
      } else if (act.kind === 'build-response') {
        const tileSet = new Set(act.tiles);
        if (act.correctOrder.some((t) => !tileSet.has(t))) {
          issues.push({
            scenarioId: sc.id,
            severity: 'error',
            code: 'INVALID_ORDER',
            message: `Activity ${act.id} correctOrder contains token not in tiles`,
          });
        }
      }
    }
  }

  for (const fi of functionalItems) {
    const parsed = FunctionalLanguageItemSchema.safeParse(fi);
    if (!parsed.success) {
      issues.push({
        scenarioId: fi.id,
        severity: 'error',
        code: 'SCHEMA_INVALID',
        message: `Functional item ${fi.id}: ${parsed.error.issues.map((i) => i.message).join('; ')}`,
      });
    } else if (!fi.quickCheck.options.some((o) => o.id === fi.quickCheck.correctOptionId)) {
      issues.push({
        scenarioId: fi.id,
        severity: 'error',
        code: 'INVALID_OPTION_REF',
        message: `Functional item ${fi.id} quickCheck correctOptionId missing`,
      });
    }
  }

  return {
    valid: !issues.some((i) => i.severity === 'error'),
    issues,
    checkedScenarios: scenarios.length,
    checkedFunctionalItems: functionalItems.length,
  };
}
