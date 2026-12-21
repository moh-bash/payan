import type {
  CurriculumSkillId,
  LevelCode,
  LocalizedText,
  MatchingPair,
  UILanguage,
} from './index';

/**
 * Six independent proficiency assessment dimensions for BAYĀN Arabic testing.
 */
export type AssessmentDimension =
  | 'script-reading'
  | 'vocabulary'
  | 'grammar'
  | 'listening'
  | 'writing'
  | 'communication';

export type AssessmentType =
  | 'placement'
  | 'unit-check'
  | 'level-check'
  | 'lesson-review'
  | 'skill-check'
  | 'remediation'
  | 'reassessment';

export type AssessmentQuestionType =
  | 'multiple-choice'
  | 'true-false'
  | 'image-id'
  | 'word-matching'
  | 'sentence-order'
  | 'fill-blank'
  | 'listening-comprehension'
  | 'reading-comprehension'
  | 'short-written'
  | 'sentence-construction'
  | 'contextual-dialogue';

/**
 * Teacher-ready metadata preparing assessments for future live/group/oral use
 * without requiring accounts, sync, or Discord integration in this phase.
 */
export interface TeacherAssessmentMeta {
  suitableFormats: ('individual' | 'pair' | 'group' | 'oral-prompt' | 'screen-share')[];
  oralPromptNote?: LocalizedText;
  discussionPrompt?: LocalizedText;
  rolePlaySetup?: LocalizedText;
  suggestedSeconds?: number;
}

export interface AssessmentQuestionOption {
  id: string;
  text: string;
  subText?: string;
}

export interface AssessmentQuestion {
  id: string;
  type: AssessmentQuestionType;
  level: LevelCode;
  /** Numeric difficulty scale 1 (A0 entry) to 7 (C2 mastery) */
  difficulty: number;
  dimension: AssessmentDimension;
  curriculumSkills: CurriculumSkillId[];
  /** Links to Phase 2 grammar/skill concepts for deduplication & gap tracking */
  conceptKey: string;
  objectiveIds: string[];
  unitId?: string;
  lessonId?: string;
  prompt: LocalizedText;
  instructions?: LocalizedText;
  /** Optional Arabic reading text, sentence, or dialogue stimulus */
  stimulus?: string;
  stimulusTranslation?: LocalizedText;
  /** Reading passage lines or dialogue context lines */
  contextLines?: { speaker?: string; text: string; translation?: LocalizedText }[];
  /** Optional visual cue key (maps to SceneIllustration or emoji-free graphic label) */
  imageKey?: string;
  imageLabel?: LocalizedText;
  /** Optional audio stimulus for listening comprehension */
  audioText?: string;
  audioLang?: 'ar-SA';
  /** Multiple choice / true-false / image-id / contextual dialogue options */
  options?: AssessmentQuestionOption[];
  correctOptionId?: string;
  /** Matching question pairs */
  matchingPairs?: MatchingPair[];
  /** Sentence order / sentence construction tokens */
  scrambledWords?: string[];
  correctOrder?: string[];
  /** Fill-blank / short-written / sentence-construction accepted answers */
  blankSentence?: string;
  correctAnswer?: string;
  acceptedAnswers?: string[];
  /** Optional keywords for transparent rubric evaluation of short open responses */
  requiredKeywords?: string[];
  preserveTashkeel?: boolean;
  /** Explanation shown only in review/report mode (never mid-placement) */
  explanation: LocalizedText;
  hint?: LocalizedText;
  estimatedSeconds: number;
  weight?: number;
  teacherMeta?: TeacherAssessmentMeta;
}

export interface AssessmentBlueprint {
  id: string;
  type: AssessmentType;
  title: LocalizedText;
  description: LocalizedText;
  dimensions: AssessmentDimension[];
  minQuestions: number;
  maxQuestions: number;
  /** Minimum answered non-skipped items per dimension before marking it reliably assessed */
  minItemsPerDimensionForEvidence: number;
  targetUnitId?: string;
  targetLevel?: LevelCode;
  focusConceptKeys?: string[];
  allowSkip: boolean;
  revealAnswersImmediately: boolean;
}

export interface AssessmentResponseInput {
  questionId: string;
  selectedOptionId?: string;
  textAnswer?: string;
  orderedWords?: string[];
  matchedPairs?: { leftId: string; rightId: string }[];
  skipped?: boolean;
  audioUnavailable?: boolean;
  timeSpentSeconds?: number;
}

export interface ScoredAssessmentResponse {
  questionId: string;
  type: AssessmentQuestionType;
  dimension: AssessmentDimension;
  level: LevelCode;
  difficulty: number;
  conceptKey: string;
  skipped: boolean;
  audioUnavailable?: boolean;
  isCorrect: boolean;
  /** Partial credit between 0 and 1 (e.g., word matching or keyword checks) */
  scoreRatio: number;
  submittedSummary: string;
  matchKind?:
    | 'exact'
    | 'normalized-tashkeel'
    | 'variant'
    | 'empty'
    | 'diacritic-mismatch'
    | 'near-miss'
    | 'partial-rubric'
    | 'incorrect'
    | 'skipped';
  diacriticWarning?: boolean;
  timeSpentSeconds: number;
  answeredAt: string;
}

export type SkillEvidenceStatus =
  | 'assessed'
  | 'preliminary'
  | 'insufficient-evidence';

export interface SkillProficiencyEstimate {
  dimension: AssessmentDimension;
  label: LocalizedText;
  estimatedLevel: LevelCode | null;
  /** Weighted accuracy percentage (0–100) or null if insufficient evidence */
  accuracyPct: number | null;
  answeredCount: number;
  skippedCount: number;
  correctCount: number;
  evidenceStatus: SkillEvidenceStatus;
  confidence: 'low' | 'medium' | 'high';
  note: LocalizedText;
}

export type KnowledgeClassification =
  | 'demonstrated'
  | 'inferred'
  | 'untested'
  | 'completed';

export interface CurriculumPlacementGuidance {
  recommendedLevel: LevelCode;
  immediateStartLessonIds: string[];
  demonstratedPrereqLessonIds: string[];
  foundationalDoNotSkipIds: string[];
  weakSkillLessonIds: string[];
  enrichmentLessonIds: string[];
  lessonClassifications: Record<string, KnowledgeClassification>;
  explanation: LocalizedText;
}

export interface AssessmentResult {
  id: string;
  type: AssessmentType;
  completedAt: string;
  explanationLanguage: UILanguage;
  estimatedLevel: LevelCode;
  confidence: 'low' | 'medium' | 'high';
  /** Percentage of blueprint dimensions with at least preliminary evidence */
  coveragePct: number;
  totalQuestionsPresented: number;
  totalAnswered: number;
  totalSkipped: number;
  overallAccuracyPct: number | null;
  durationSeconds: number;
  skillEstimates: Record<AssessmentDimension, SkillProficiencyEstimate>;
  strongestDimensions: AssessmentDimension[];
  weakestDimensions: AssessmentDimension[];
  conceptsNeedingAttention: string[];
  responses: ScoredAssessmentResponse[];
  guidance: CurriculumPlacementGuidance;
  summary: LocalizedText;
  /** Explicit honesty note explaining estimate limitations */
  methodologyNote: LocalizedText;
  /** Optional metadata for non-placement assessments */
  targetUnitId?: string;
  targetLevel?: LevelCode;
}

export interface AssessmentHistoryRecord {
  id: string;
  date: string; // YYYY-MM-DD
  completedAt: string;
  type: AssessmentType;
  estimatedLevel: LevelCode;
  confidence: 'low' | 'medium' | 'high';
  coveragePct: number;
  overallAccuracyPct: number | null;
  totalAnswered: number;
  totalSkipped: number;
  durationSeconds: number;
  skillScores: Partial<Record<AssessmentDimension, { level: LevelCode | null; accuracyPct: number | null; evidenceStatus: SkillEvidenceStatus }>>;
  conceptsNeedingAttention: string[];
  recommendedStartLessonId?: string;
  explanationLanguage: UILanguage;
  targetUnitId?: string;
  targetLevel?: LevelCode;
}

export interface AdaptiveSessionState {
  blueprint: AssessmentBlueprint;
  startedAt: string;
  /** Current continuous ability estimate on 1.0 (A0) – 7.0 (C2) scale */
  abilityEstimate: number;
  /** Consecutive correct/incorrect streaks for gentle step-up/step-down */
  consecutiveCorrect: number;
  consecutiveIncorrect: number;
  askedQuestionIds: string[];
  testedConceptKeys: string[];
  dimensionCounts: Record<AssessmentDimension, number>;
  responses: ScoredAssessmentResponse[];
  currentQuestionId: string | null;
  audioAvailable: boolean;
  isComplete: boolean;
  stopReason?:
    | 'max-questions'
    | 'sufficient-evidence'
    | 'bank-exhausted'
    | 'user-finished';
}

/**
 * Optional AI-assisted assessment adapter interface.
 * Basic placement testing MUST NEVER depend on this interface.
 */
export interface OptionalAIAssessmentAdapter {
  readonly id: string;
  evaluateOpenResponse?: (input: {
    question: AssessmentQuestion;
    learnerAnswer: string;
    explanationLanguage: UILanguage;
  }) => Promise<{
    suggestedScoreRatio: number;
    feedback: string;
    grammarNote?: string;
    disclaimer: string;
  }>;
  explainMistake?: (input: {
    question: AssessmentQuestion;
    submittedAnswer: string;
    explanationLanguage: UILanguage;
  }) => Promise<string>;
}
