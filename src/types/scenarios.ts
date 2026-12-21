import type { LevelCode, LocalizedText, UILanguage } from './index';
import type { ArabicVariety, CurriculumSkillId, LanguageRegister } from './curriculum';

export type ScenarioCategoryId =
  | 'everyday-life'
  | 'shopping-services'
  | 'food-restaurants'
  | 'healthcare-hospital'
  | 'travel-transportation'
  | 'education-university'
  | 'work-professional'
  | 'social-situations';

export interface ScenarioCategoryMeta {
  id: ScenarioCategoryId;
  title: LocalizedText;
  description: LocalizedText;
  illustrationKey: string;
  exampleTopics: LocalizedText[];
}

export type CharacterAccent = 'teal' | 'terracotta' | 'sky' | 'plum' | 'sage';

export interface ScenarioCharacter {
  id: string;
  name: string;
  nameAr: string;
  role: LocalizedText;
  accent: CharacterAccent;
  description?: LocalizedText;
}

export interface SpokenAlternative {
  dialect: 'Egyptian' | 'Levantine' | 'Gulf' | 'Maghrebi';
  text: string;
  transliteration?: string;
  msaEquivalent: string;
  note: LocalizedText;
}

export interface ScenarioExpression {
  id: string;
  arabic: string;
  transliteration?: string;
  translation: LocalizedText;
  register: 'formal' | 'polite' | 'neutral' | 'informal';
  contextNote?: LocalizedText;
  spokenAlternative?: SpokenAlternative;
}

export interface ScenarioGrammarRef {
  id: string;
  conceptKey: string;
  title: LocalizedText;
  explanation: LocalizedText;
  example?: string;
  visualStudioTab?: 'script' | 'harakat' | 'grammar';
}

export interface ScenarioDialogueTurn {
  id: string;
  characterId: string;
  text: string; // Arabic with appropriate tashkeel
  transliteration?: string;
  translation: LocalizedText;
  audioUrl?: string; // Optional real recording URL (never invent fake URLs)
  vocabIds?: string[]; // Links to CURRICULUM_VOCAB IDs
  keyExpressions?: string[]; // Highlighted expressions inside the turn
  grammarRefIds?: string[]; // Links to ScenarioGrammarRef IDs
  contextNote?: LocalizedText;
  alternativeExpressions?: ScenarioExpression[];
  spokenAlternative?: SpokenAlternative;
}

export interface ScenarioActivityOption {
  id: string;
  text: string;
  translation?: LocalizedText;
  appropriateness?: 'best' | 'acceptable' | 'inappropriate';
  feedback: LocalizedText;
}

export type ScenarioActivity =
  | {
      id: string;
      kind: 'complete-conversation';
      title: LocalizedText;
      prompt: LocalizedText;
      contextTurns: { speakerName: string; text: string; translation?: LocalizedText }[];
      options: ScenarioActivityOption[];
      correctOptionId: string;
      explanation: LocalizedText;
    }
  | {
      id: string;
      kind: 'natural-response';
      title: LocalizedText;
      prompt: LocalizedText;
      situation: LocalizedText;
      options: ScenarioActivityOption[];
      correctOptionId: string;
      acceptableOptionIds?: string[];
      explanation: LocalizedText;
    }
  | {
      id: string;
      kind: 'arrange-dialogue';
      title: LocalizedText;
      prompt: LocalizedText;
      items: { id: string; speakerName: string; text: string; translation?: LocalizedText }[];
      correctOrder: string[];
      explanation: LocalizedText;
    }
  | {
      id: string;
      kind: 'what-would-you-say';
      title: LocalizedText;
      prompt: LocalizedText;
      situation: LocalizedText;
      registerHint?: LocalizedText;
      options: ScenarioActivityOption[];
      correctOptionId: string;
      explanation: LocalizedText;
    }
  | {
      id: string;
      kind: 'match-speaker';
      title: LocalizedText;
      prompt: LocalizedText;
      lines: { id: string; text: string; translation?: LocalizedText; correctCharacterId: string }[];
      explanation: LocalizedText;
    }
  | {
      id: string;
      kind: 'contextual-vocab';
      title: LocalizedText;
      prompt: LocalizedText;
      sentenceContext: string;
      targetWord: string;
      options: ScenarioActivityOption[];
      correctOptionId: string;
      explanation: LocalizedText;
    }
  | {
      id: string;
      kind: 'build-response';
      title: LocalizedText;
      prompt: LocalizedText;
      situation: LocalizedText;
      tiles: string[];
      correctOrder: string[];
      acceptedOrders?: string[][];
      translation?: LocalizedText;
      explanation: LocalizedText;
    }
  | {
      id: string;
      kind: 'comprehension';
      title: LocalizedText;
      prompt: LocalizedText;
      questionFocus: 'who-said' | 'what-happened' | 'what-wanted' | 'next-response';
      options: ScenarioActivityOption[];
      correctOptionId: string;
      explanation: LocalizedText;
    };

export interface ScenarioAssessmentCriteria {
  minimumPassScore: number; // 0-100
  strongPerformanceScore: number; // 0-100
  requiredActivityCount: number;
  criteriaNote: LocalizedText;
}

export interface CommunicationScenario {
  id: string;
  title: LocalizedText;
  shortDescription: LocalizedText;
  category: ScenarioCategoryId;
  level: LevelCode;
  prerequisites: string[]; // lesson IDs or scenario IDs
  objectives: LocalizedText[];
  estimatedMinutes: number;
  setting: LocalizedText;
  context: LocalizedText;
  illustrationKey: string;
  variety: Extract<ArabicVariety, 'msa' | 'msa-simplified'>;
  register: LanguageRegister;
  skillIds: CurriculumSkillId[];
  disclaimer?: LocalizedText; // e.g., healthcare content is educational only
  characters: ScenarioCharacter[];
  turns: ScenarioDialogueTurn[];
  vocabIds: string[]; // Links to existing Phase 4 CURRICULUM_VOCAB IDs
  usefulExpressions: ScenarioExpression[];
  grammarRefs: ScenarioGrammarRef[];
  relatedLessonIds: string[];
  relatedCollectionIds: string[]; // Links to Phase 4 VOCAB_COLLECTIONS IDs
  activities: ScenarioActivity[];
  assessmentCriteria: ScenarioAssessmentCriteria;
  contentStatus: 'complete' | 'draft';
}

export type FunctionalIntentId =
  | 'introducing-yourself'
  | 'asking-for-information'
  | 'requesting-help'
  | 'polite-request'
  | 'asking-to-repeat'
  | 'agreeing-politely'
  | 'disagreeing-politely'
  | 'apologizing'
  | 'thanking'
  | 'making-suggestions'
  | 'accepting-declining'
  | 'explaining-problem';

export interface FunctionalLanguageItem {
  id: FunctionalIntentId;
  title: LocalizedText;
  description: LocalizedText;
  level: LevelCode;
  registerNote: LocalizedText;
  expressions: ScenarioExpression[];
  exampleExchange: {
    speakerA: string;
    speakerB: string;
    translation: LocalizedText;
  };
  relatedVocabIds: string[];
  relatedScenarioIds: string[];
  quickCheck: {
    prompt: LocalizedText;
    options: ScenarioActivityOption[];
    correctOptionId: string;
    explanation: LocalizedText;
  };
}

export type ScenarioProgressStatus =
  | 'not-started'
  | 'started'
  | 'in-progress'
  | 'completed'
  | 'needs-practice'
  | 'strong-performance';

export interface ScenarioActivityAttempt {
  isCorrect: boolean;
  score: number; // 0-100
  attempts: number;
  answeredAt: string;
}

export interface ScenarioProgressRecordData {
  status?: ScenarioProgressStatus;
  startedAt?: string;
  currentTurnIndex?: number;
  rolePlayCharacterIds?: string[];
  rolePlayCompleted?: boolean;
  comprehensionScore?: number;
  activityScore?: number;
  activityResults?: Record<string, ScenarioActivityAttempt>;
  difficultExpressions?: string[];
  savedVocabIds?: string[];
  listeningCompleted?: boolean;
  attempts?: number;
}

export type ScenarioUIString = Record<UILanguage, string>;
