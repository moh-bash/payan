import type {
  Exercise,
  LearningSkill,
  Lesson,
  LessonSection,
  LevelCode,
  LocalizedText,
  UILanguage,
} from './index';

export type ArabicVariety =
  | 'msa'
  | 'msa-simplified'
  | 'levantine'
  | 'egyptian'
  | 'gulf'
  | 'maghrebi'
  | 'mixed';

export type LanguageRegister =
  | 'formal'
  | 'neutral'
  | 'informal'
  | 'colloquial'
  | 'literary'
  | 'academic';

/**
 * Full 9-skill taxonomy for BAYĀN Arabic curriculum design.
 */
export type CurriculumSkillId =
  | 'reading'
  | 'listening'
  | 'speaking'
  | 'writing'
  | 'vocabulary'
  | 'grammar'
  | 'pronunciation'
  | 'script-spelling'
  | 'communication-interaction';

export type MasteryStage = 'exposure' | 'practice' | 'demonstrated-mastery';

export type ContentLifecycleStatus = 'complete' | 'compact' | 'needs-enrichment' | 'planned';

export type LessonRole = 'core' | 'enrichment' | 'review' | 'real-world';

export type SectionPresentationType =
  | 'text'
  | 'illustrated'
  | 'diagram'
  | 'comparison-table'
  | 'step-by-step'
  | 'interactive-example'
  | 'audio'
  | 'external-resource'
  | 'timeline'
  | 'sentence-breakdown'
  | 'grammar-visualization'
  | 'interactive-exercise';

export interface SkillTaxonomyEntry {
  id: CurriculumSkillId;
  label: LocalizedText;
  description: LocalizedText;
  legacySkillMap: LearningSkill;
}

export interface LevelDefinition {
  code: LevelCode;
  order: number;
  title: LocalizedText;
  cefrLabel: string;
  description: LocalizedText;
  arabicFocus: LocalizedText[];
  canDoDescriptors: LocalizedText[];
  lifecycleStatus: 'complete' | 'partial' | 'planned';
  unitIds: string[];
  estimatedHoursNote?: LocalizedText;
}

export interface StructuredObjective {
  id: string;
  statement: LocalizedText;
  skillIds: CurriculumSkillId[];
  targetStage: MasteryStage;
  cefrLevel: LevelCode;
  assessmentHint?: LocalizedText;
}

export interface LessonActivity {
  id: string;
  title: LocalizedText;
  skillIds: CurriculumSkillId[];
  objectiveIds: string[];
  presentationType: SectionPresentationType;
  variety: ArabicVariety;
  register: LanguageRegister;
  masteryStage: MasteryStage;
  exerciseIds: string[];
  estimatedMinutes: number;
}

export interface AssessmentCriteria {
  minimumPassScore: number;
  masteryScore: number;
  minimumExerciseAttempts: number;
  requiredSkillIds: CurriculumSkillId[];
  completionRequirement: LocalizedText;
  retryGuidance: LocalizedText;
}

/**
 * Teacher-oriented lesson plan metadata.
 * Kept strictly separate from learner-facing explanations.
 */
export interface TeacherLessonPlan {
  teacherObjectives: LocalizedText[];
  recommendedDurationMinutes: number;
  preparation: LocalizedText[];
  materials: LocalizedText[];
  introduction: LocalizedText;
  explanationSequence: LocalizedText[];
  guidedPractice: LocalizedText[];
  independentPractice: LocalizedText[];
  discussionPrompts: LocalizedText[];
  classroomActivities: LocalizedText[];
  assessmentSuggestions: LocalizedText[];
  homework: LocalizedText[];
  differentiation: {
    support: LocalizedText;
    extension: LocalizedText;
  };
  suitableFormats: ('individual' | 'pair' | 'group' | 'presentation')[];
}

export interface AuthenticMessage {
  id: string;
  speaker: string;
  roleLabel?: string;
  text: string;
  transliteration?: string;
  translation: LocalizedText;
  timestampLabel?: string;
  notes?: LocalizedText;
  keyVocabTerms?: { word: string; meaning: LocalizedText; registerNote?: LocalizedText }[];
}

export type AuthenticChannelType =
  | 'chat-message'
  | 'discord-thread'
  | 'informal-discussion'
  | 'qa-exchange'
  | 'social-post'
  | 'practical-dialogue'
  | 'written-exchange';

/**
 * Data model preparing BAYĀN for authentic real-world Arabic material
 * (chat, Discord-style discussions, social posts, Q&A) without mixing MSA and dialects.
 */
export interface AuthenticConversation {
  id: string;
  level: LevelCode;
  channelType: AuthenticChannelType;
  variety: ArabicVariety;
  register: LanguageRegister;
  title: LocalizedText;
  context: LocalizedText;
  skillIds: CurriculumSkillId[];
  relatedLessonIds: string[];
  messages: AuthenticMessage[];
  grammarNotes: LocalizedText[];
  expressionHighlights: { expression: string; meaning: LocalizedText; register: LanguageRegister }[];
  responsePrompt: LocalizedText;
  contentStatus: ContentLifecycleStatus;
}

export interface EnrichedLessonSection extends LessonSection {
  presentationType: SectionPresentationType;
  skillIds: CurriculumSkillId[];
  variety: ArabicVariety;
  register: LanguageRegister;
  visualSpec?: {
    kind: 'letter-forms' | 'sentence-slots' | 'comparison-grid' | 'conjugation-table' | 'timeline' | 'none';
    focusNote?: LocalizedText;
  };
}

export interface LessonCurriculumMeta {
  lessonId: string;
  arabicTitle: string;
  localizedTitles?: Partial<Record<Exclude<UILanguage, 'ar' | 'en'>, string>>;
  localizedSubtitles?: Partial<Record<Exclude<UILanguage, 'ar' | 'en'>, string>>;
  role: LessonRole;
  contentStatus: ContentLifecycleStatus;
  variety: ArabicVariety;
  register: LanguageRegister;
  prerequisites: string[];
  relatedLessonIds: string[];
  suggestedRevisionLessonIds: string[];
  grammarConcepts: string[];
  requiredSkills: CurriculumSkillId[];
  structuredObjectives: StructuredObjective[];
  sectionPresentationOverrides?: Record<string, SectionPresentationType>;
  assessmentCriteria: AssessmentCriteria;
  teacherPlan: TeacherLessonPlan;
  authenticConversationIds?: string[];
  reviewNote?: LocalizedText;
}

export interface EnrichedLesson extends Omit<Lesson, 'sections'> {
  sections: EnrichedLessonSection[];
  arabicTitle: string;
  role: LessonRole;
  contentStatus: ContentLifecycleStatus;
  variety: ArabicVariety;
  register: LanguageRegister;
  prerequisites: string[];
  relatedLessonIds: string[];
  suggestedRevisionLessonIds: string[];
  grammarConcepts: string[];
  requiredSkills: CurriculumSkillId[];
  structuredObjectives: StructuredObjective[];
  activities: LessonActivity[];
  assessmentCriteria: AssessmentCriteria;
  teacherPlan: TeacherLessonPlan;
  authenticConversationIds: string[];
  vocabIds: string[];
  exerciseCount: number;
  reviewNote?: LocalizedText;
}

export interface EnrichedExercise extends Exercise {
  curriculumSkills: CurriculumSkillId[];
  masteryStage: MasteryStage;
}

export type ValidationSeverity = 'error' | 'warning';

export interface CurriculumValidationIssue {
  severity: ValidationSeverity;
  code:
    | 'DUPLICATE_ID'
    | 'MISSING_LOCALIZATION'
    | 'INVALID_LEVEL'
    | 'BROKEN_REFERENCE'
    | 'MISSING_OBJECTIVE'
    | 'INVALID_PREREQUISITE'
    | 'CIRCULAR_DEPENDENCY'
    | 'MISSING_VOCAB_REFERENCE'
    | 'INVALID_SKILL'
    | 'LEVEL_MISMATCH'
    | 'EMPTY_SECTION'
    | 'INCOMPLETE_TEACHER_PLAN'
    | 'INCOMPLETE_EXERCISE'
    | 'CONTENT_DEPTH';
  entityType: 'level' | 'unit' | 'lesson' | 'objective' | 'section' | 'exercise' | 'vocab' | 'conversation';
  entityId: string;
  message: string;
}

export interface CurriculumValidationReport {
  valid: boolean;
  errorCount: number;
  warningCount: number;
  issues: CurriculumValidationIssue[];
  checkedCounts: {
    levels: number;
    units: number;
    lessons: number;
    objectives: number;
    sections: number;
    exercises: number;
    vocab: number;
    conversations: number;
  };
}
