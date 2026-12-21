import { ALL_LESSONS, ALL_UNITS, CURRICULUM_VOCAB } from '../../data';
import { LESSON_CURRICULUM_META } from '../../data/curriculum/lessonMetadata';
import { ARABIC_LEVELS, LEVEL_INDEX } from '../../data/curriculum/levels';
import {
  CURRICULUM_SKILLS,
  mapExerciseTypeToCurriculumSkills,
  mapLegacySkillToCurriculumSkill,
} from '../../data/curriculum/skills';
import { AUTHENTIC_CONVERSATIONS } from '../../data/conversations/authentic';
import type {
  AuthenticConversation,
  CurriculumSkillId,
  CurriculumUnit,
  EnrichedExercise,
  EnrichedLesson,
  EnrichedLessonSection,
  Exercise,
  LanguageRegister,
  Lesson,
  LessonActivity,
  LessonCurriculumMeta,
  LessonSection,
  LevelCode,
  LevelDefinition,
  LocalizedText,
  MasteryStage,
  SectionPresentationType,
  TeacherLessonPlan,
  ArabicVariety,
} from '../../types';

const DEFAULT_SECTION_PRESENTATION: Record<LessonSection['kind'], SectionPresentationType> = {
  intro: 'text',
  'visual-alphabet': 'diagram',
  vocabulary: 'illustrated',
  grammar: 'comparison-table',
  examples: 'interactive-example',
  reading: 'text',
  listening: 'audio',
};

function defaultVisualSpec(
  section: LessonSection,
  presentationType: SectionPresentationType
): EnrichedLessonSection['visualSpec'] {
  if (section.kind === 'visual-alphabet' || presentationType === 'diagram') {
    return {
      kind: 'letter-forms',
      focusNote: {
        en: 'Compare isolated and connected Arabic shapes carefully from right to left.',
        ar: 'قارن بين أشكال الحروف العربية المنفصلة والمتصلة من اليمين إلى اليسار.',
      },
    };
  }
  if (presentationType === 'sentence-breakdown') {
    return {
      kind: 'sentence-slots',
      focusNote: {
        en: 'Identify each grammatical slot (subject, predicate, modifier) in right-to-left order.',
        ar: 'حدّد وظيفة كل عنصر داخل الجملة من اليمين إلى اليسار.',
      },
    };
  }
  if (presentationType === 'comparison-table') {
    return {
      kind: 'comparison-grid',
    };
  }
  return { kind: 'none' };
}

function inferSectionSkills(
  section: LessonSection,
  fallbackSkills: CurriculumSkillId[]
): CurriculumSkillId[] {
  switch (section.kind) {
    case 'visual-alphabet':
      return ['script-spelling', 'pronunciation', 'reading'];
    case 'vocabulary':
      return ['vocabulary', 'pronunciation'];
    case 'grammar':
      return ['grammar', 'reading'];
    case 'examples':
      return ['reading', 'communication-interaction'];
    case 'reading':
      return ['reading', 'vocabulary'];
    case 'listening':
      return ['listening', 'pronunciation'];
    case 'intro':
    default:
      return fallbackSkills.slice(0, 2);
  }
}

function inferExerciseMasteryStage(exercise: Exercise): MasteryStage {
  switch (exercise.type) {
    case 'matching':
    case 'multiple-choice':
    case 'listen-select':
      return 'practice';
    case 'sentence-order':
    case 'fill-blank':
    case 'listen-write':
    case 'writing':
    case 'translate':
    case 'conversation-completion':
    case 'grammar':
    case 'pronunciation':
    default:
      return 'demonstrated-mastery';
  }
}

function mergeLocalized(base: LocalizedText, overrides?: Partial<Record<'fr' | 'es', string>>): LocalizedText {
  if (!overrides) return base;
  return {
    ...base,
    ...(overrides.fr ? { fr: overrides.fr } : {}),
    ...(overrides.es ? { es: overrides.es } : {}),
  };
}

function buildFallbackMeta(lesson: Lesson): LessonCurriculumMeta {
  const mappedSkills: CurriculumSkillId[] = [];
  for (const ex of lesson.exercises) {
    for (const s of mapExerciseTypeToCurriculumSkills(ex.type)) {
      if (!mappedSkills.includes(s)) mappedSkills.push(s);
    }
  }
  if (mappedSkills.length === 0) mappedSkills.push('reading', 'vocabulary');

  return {
    lessonId: lesson.id,
    arabicTitle: lesson.title.ar,
    role: 'core',
    contentStatus: lesson.exercises.length >= 3 ? 'complete' : 'compact',
    variety: 'msa',
    register: 'neutral',
    prerequisites: lesson.prerequisites ?? [],
    relatedLessonIds: [],
    suggestedRevisionLessonIds: [],
    grammarConcepts: [],
    requiredSkills: mappedSkills,
    structuredObjectives: lesson.objectives.map((obj, idx) => ({
      id: `${lesson.id}-obj-${idx + 1}`,
      statement: obj,
      skillIds: mappedSkills.slice(0, 2),
      targetStage: 'practice',
      cefrLevel: lesson.level,
    })),
    assessmentCriteria: {
      minimumPassScore: lesson.reviewThreshold ?? 70,
      masteryScore: 85,
      minimumExerciseAttempts: Math.min(2, Math.max(1, lesson.exercises.length)),
      requiredSkillIds: mappedSkills.slice(0, 2),
      completionRequirement: {
        en: 'Complete all sections and practice exercises in this lesson.',
        ar: 'أكمل جميع أقسام الدرس وتمارينه.',
      },
      retryGuidance: {
        en: 'Revisit missed items and review vocabulary before trying again.',
        ar: 'راجع الأسئلة التي أخطأت فيها والمفردات المرتبطة قبل إعادة المحاولة.',
      },
    },
    teacherPlan: {
      teacherObjectives: lesson.objectives.slice(0, 1),
      recommendedDurationMinutes: Math.max(20, lesson.durationMinutes + 10),
      preparation: [{ en: 'Review lesson audio and examples.', ar: 'راجع الصوتيات والأمثلة قبل الدرس.' }],
      materials: [{ en: 'BAYĀN lesson view', ar: 'عرض الدرس في بيان' }],
      introduction: lesson.subtitle,
      explanationSequence: lesson.sections.map((s) => s.title),
      guidedPractice: [{ en: 'Walk through one example together.', ar: 'طبّق مثالاً واحداً مع المتعلم.' }],
      independentPractice: [{ en: 'Complete the lesson exercises.', ar: 'أكمل تمارين الدرس.' }],
      discussionPrompts: [{ en: 'Use one phrase in your own context.', ar: 'استخدم عبارة واحدة في سياقك.' }],
      classroomActivities: [{ en: 'Brief pair recall check.', ar: 'مراجعة ثنائية سريعة.' }],
      assessmentSuggestions: [{ en: 'Check recall on 2–3 key items.', ar: 'تحقق من تذكر عنصرين أو ثلاثة.' }],
      homework: [{ en: 'Review saved vocabulary words.', ar: 'راجع المفردات المحفوظة.' }],
      differentiation: {
        support: { en: 'Keep tashkīl enabled and slow audio.', ar: 'أبقِ التشكيل ظاهراً وأبطئ الصوت.' },
        extension: { en: 'Hide tashkīl during review.', ar: 'أخفِ التشكيل أثناء المراجعة.' },
      },
      suitableFormats: ['individual', 'pair', 'group'],
    },
  };
}

export function enrichLesson(lesson: Lesson): EnrichedLesson {
  const meta = LESSON_CURRICULUM_META[lesson.id] ?? buildFallbackMeta(lesson);

  const enrichedSections: EnrichedLessonSection[] = lesson.sections.map((section) => {
    const presentationType =
      meta.sectionPresentationOverrides?.[section.id] ?? DEFAULT_SECTION_PRESENTATION[section.kind] ?? 'text';
    return {
      ...section,
      presentationType,
      skillIds: inferSectionSkills(section, meta.requiredSkills),
      variety: meta.variety,
      register: meta.register,
      visualSpec: defaultVisualSpec(section, presentationType),
    };
  });

  const vocabSet = new Set<string>();
  for (const s of lesson.sections) {
    for (const vid of s.vocabIds ?? []) vocabSet.add(vid);
  }

  const objectiveIds = meta.structuredObjectives.map((o) => o.id);
  const perSectionMinutes = Math.max(
    2,
    Math.round(lesson.durationMinutes / Math.max(1, enrichedSections.length + 1))
  );

  const activities: LessonActivity[] = [
    ...enrichedSections.map((section, idx) => ({
      id: `${lesson.id}-act-sec-${idx + 1}`,
      title: section.title,
      skillIds: section.skillIds,
      objectiveIds: objectiveIds.length ? [objectiveIds[idx % objectiveIds.length]] : [],
      presentationType: section.presentationType,
      variety: section.variety,
      register: section.register,
      masteryStage: section.kind === 'intro' ? ('exposure' as MasteryStage) : ('practice' as MasteryStage),
      exerciseIds: [],
      estimatedMinutes: perSectionMinutes,
    })),
    ...(lesson.exercises.length > 0
      ? [
          {
            id: `${lesson.id}-act-practice`,
            title: { en: 'Practice & Check', ar: 'التدريب والتحقق' },
            skillIds: meta.assessmentCriteria.requiredSkillIds,
            objectiveIds,
            presentationType: 'interactive-exercise' as SectionPresentationType,
            variety: meta.variety,
            register: meta.register,
            masteryStage: 'demonstrated-mastery' as MasteryStage,
            exerciseIds: lesson.exercises.map((e) => e.id),
            estimatedMinutes: Math.max(3, lesson.exercises.length * 2),
          },
        ]
      : []),
  ];

  const { sections: _rawSections, ...rest } = lesson;
  return {
    ...rest,
    title: mergeLocalized(lesson.title, meta.localizedTitles),
    subtitle: mergeLocalized(lesson.subtitle, meta.localizedSubtitles),
    sections: enrichedSections,
    arabicTitle: meta.arabicTitle,
    role: meta.role,
    contentStatus: meta.contentStatus,
    variety: meta.variety,
    register: meta.register,
    prerequisites: meta.prerequisites,
    relatedLessonIds: meta.relatedLessonIds,
    suggestedRevisionLessonIds: meta.suggestedRevisionLessonIds,
    grammarConcepts: meta.grammarConcepts,
    requiredSkills: meta.requiredSkills,
    structuredObjectives: meta.structuredObjectives,
    activities,
    assessmentCriteria: meta.assessmentCriteria,
    teacherPlan: meta.teacherPlan,
    authenticConversationIds: meta.authenticConversationIds ?? [],
    vocabIds: Array.from(vocabSet),
    exerciseCount: lesson.exercises.length,
    reviewNote: meta.reviewNote,
  };
}

export function enrichExercise(exercise: Exercise): EnrichedExercise {
  const fromType = mapExerciseTypeToCurriculumSkills(exercise.type);
  const fromLegacy = exercise.skill ? mapLegacySkillToCurriculumSkill(exercise.skill) : null;
  const skillSet = new Set<CurriculumSkillId>(fromType);
  if (fromLegacy) skillSet.add(fromLegacy);

  return {
    ...exercise,
    curriculumSkills: Array.from(skillSet),
    masteryStage: inferExerciseMasteryStage(exercise),
  };
}

let cachedEnrichedLessons: EnrichedLesson[] | null = null;

export function getEnrichedLessons(): EnrichedLesson[] {
  if (!cachedEnrichedLessons) {
    cachedEnrichedLessons = ALL_LESSONS.map(enrichLesson);
  }
  return cachedEnrichedLessons;
}

export function getEnrichedLessonById(id: string | null | undefined): EnrichedLesson | undefined {
  if (!id) return undefined;
  return getEnrichedLessons().find((l) => l.id === id);
}

/**
 * Returns lessons ordered monotonically by CEFR level (`A0 → A1 → A2 → B1`),
 * eliminating the legacy jump from A2 (`ar-l5`) back to A0 (`bk1-l1`).
 */
export function getSuggestedPathOrder(): EnrichedLesson[] {
  return [...getEnrichedLessons()].sort((a, b) => {
    const levelDiff = LEVEL_INDEX[a.level] - LEVEL_INDEX[b.level];
    if (levelDiff !== 0) return levelDiff;
    const roleWeight = (role: EnrichedLesson['role']) => (role === 'core' ? 0 : role === 'enrichment' ? 1 : 2);
    const rDiff = roleWeight(a.role) - roleWeight(b.role);
    if (rDiff !== 0) return rDiff;
    return a.order - b.order;
  });
}

export function getLevels(): LevelDefinition[] {
  return ARABIC_LEVELS;
}

export function getLevelByCode(code: LevelCode): LevelDefinition | undefined {
  return ARABIC_LEVELS.find((lvl) => lvl.code === code);
}

export function getUnitsForLevel(level: LevelCode): CurriculumUnit[] {
  const def = getLevelByCode(level);
  const unitMap = new Map(ALL_UNITS.map((u) => [u.id, u]));
  if (def && def.unitIds.length > 0) {
    return def.unitIds
      .map((id) => unitMap.get(id))
      .filter((u): u is CurriculumUnit => Boolean(u));
  }
  return ALL_UNITS.filter((u) => u.level === level);
}

export function getEnrichedLessonsForUnit(unitId: string): EnrichedLesson[] {
  const unit = ALL_UNITS.find((u) => u.id === unitId);
  if (!unit) return [];
  const byId = new Map(getEnrichedLessons().map((l) => [l.id, l]));
  return unit.lessonIds
    .map((id) => byId.get(id))
    .filter((l): l is EnrichedLesson => Boolean(l));
}

export function getLessonsBySkill(skillId: CurriculumSkillId): EnrichedLesson[] {
  return getEnrichedLessons().filter((l) => l.requiredSkills.includes(skillId));
}

export function getTeacherLessonPlan(lessonId: string): TeacherLessonPlan | undefined {
  return getEnrichedLessonById(lessonId)?.teacherPlan;
}

export function getAuthenticConversations(filters?: {
  level?: LevelCode;
  variety?: ArabicVariety;
  register?: LanguageRegister;
  lessonId?: string;
}): AuthenticConversation[] {
  return AUTHENTIC_CONVERSATIONS.filter((conv) => {
    if (filters?.level && conv.level !== filters.level) return false;
    if (filters?.variety && conv.variety !== filters.variety) return false;
    if (filters?.register && conv.register !== filters.register) return false;
    if (filters?.lessonId && !conv.relatedLessonIds.includes(filters.lessonId)) return false;
    return true;
  });
}

export function getSkillMetadata(skillId: CurriculumSkillId) {
  return CURRICULUM_SKILLS[skillId];
}

export function getCurriculumStats() {
  const lessons = getEnrichedLessons();
  const byLevel = Object.fromEntries(
    ARABIC_LEVELS.map((lvl) => [lvl.code, lessons.filter((l) => l.level === lvl.code).length])
  ) as Record<LevelCode, number>;

  return {
    totalLevels: ARABIC_LEVELS.length,
    activeLevels: ARABIC_LEVELS.filter((l) => l.lifecycleStatus !== 'planned').length,
    plannedLevels: ARABIC_LEVELS.filter((l) => l.lifecycleStatus === 'planned').length,
    totalUnits: ALL_UNITS.length,
    totalLessons: lessons.length,
    completeLessons: lessons.filter((l) => l.contentStatus === 'complete').length,
    compactLessons: lessons.filter((l) => l.contentStatus === 'compact').length,
    totalExercises: lessons.reduce((sum, l) => sum + l.exerciseCount, 0),
    totalVocab: CURRICULUM_VOCAB.length,
    totalAuthenticConversations: AUTHENTIC_CONVERSATIONS.length,
    lessonsByLevel: byLevel,
  };
}

export function getCurriculumManifest() {
  return {
    curriculumId: 'bayan-arabic-msa',
    targetLanguage: 'ar' as const,
    supportedExplanationLanguages: ['en', 'fr', 'es', 'ar'] as const,
    levels: ARABIC_LEVELS,
    skills: CURRICULUM_SKILLS,
    stats: getCurriculumStats(),
  };
}
