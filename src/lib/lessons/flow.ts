import type { Exercise, Lesson, LessonSection, LessonStageId, LocalizedText } from '../../types';

export const LESSON_STAGE_ORDER: readonly LessonStageId[] = [
  'warmup',
  'learn',
  'explore',
  'practice',
  'use-it',
  'review',
];

export interface LessonStageMeta {
  id: LessonStageId;
  order: number;
  label: LocalizedText;
  description: LocalizedText;
}

export const LESSON_STAGE_META: Record<LessonStageId, LessonStageMeta> = {
  warmup: {
    id: 'warmup',
    order: 1,
    label: {
      en: 'Warm-up',
      fr: 'Mise en route',
      es: 'Preparación',
      ar: 'التمهيد',
    },
    description: {
      en: 'Orient yourself and preview lesson goals.',
      fr: 'Découvrez les objectifs de la leçon.',
      es: 'Conoce los objetivos de la lección.',
      ar: 'تعرّف على أهداف الدرس وما ستتعلمه.',
    },
  },
  learn: {
    id: 'learn',
    order: 2,
    label: {
      en: 'Learn',
      fr: 'Apprendre',
      es: 'Aprender',
      ar: 'التعلّم',
    },
    description: {
      en: 'Study script, core vocabulary, and grammar patterns.',
      fr: 'Étudiez l’écriture, le vocabulaire et la grammaire.',
      es: 'Estudia la escritura, el vocabulario y la gramática.',
      ar: 'تعلّم الحروف والمفردات والقواعد الأساسية.',
    },
  },
  explore: {
    id: 'explore',
    order: 3,
    label: {
      en: 'Explore',
      fr: 'Explorer',
      es: 'Explorar',
      ar: 'الاستكشاف',
    },
    description: {
      en: 'See real examples, readings, and listening cues.',
      fr: 'Observez des exemples, lectures et écoutes réelles.',
      es: 'Observa ejemplos reales, lecturas y escucha.',
      ar: 'استكشف أمثلة حقيقية ونصوصاً ومقاطع استماع.',
    },
  },
  practice: {
    id: 'practice',
    order: 4,
    label: {
      en: 'Practice',
      fr: 'Pratiquer',
      es: 'Practicar',
      ar: 'التدرّب',
    },
    description: {
      en: 'Check recognition, listening, and form with guided feedback.',
      fr: 'Vérifiez votre compréhension avec un retour ciblé.',
      es: 'Comprueba tu comprensión con retroalimentación guiada.',
      ar: 'اختبر فهمك مع تغذية راجعة واضحة لكل إجابة.',
    },
  },
  'use-it': {
    id: 'use-it',
    order: 5,
    label: {
      en: 'Use It',
      fr: 'Utiliser',
      es: 'Usar',
      ar: 'التطبيق',
    },
    description: {
      en: 'Build sentences, reply in context, or speak aloud.',
      fr: 'Construisez des phrases, répondez ou parlez à voix haute.',
      es: 'Construye frases, responde en contexto o practica oralmente.',
      ar: 'كوّن جملاً وطبّق ما تعلمته في مواقف حقيقية.',
    },
  },
  review: {
    id: 'review',
    order: 6,
    label: {
      en: 'Review',
      fr: 'Bilan',
      es: 'Repaso',
      ar: 'المراجعة',
    },
    description: {
      en: 'Recap key takeaways before completing the lesson.',
      fr: 'Revoyez les points clés avant de terminer.',
      es: 'Repasa los puntos clave antes de finalizar.',
      ar: 'راجع النقاط الأساسية قبل إنهاء الدرس.',
    },
  },
};

export type LessonFlowStepKind = 'section' | 'exercise' | 'review-recap';

export interface LessonFlowStep {
  index: number;
  stepId: string;
  stageId: LessonStageId;
  kind: LessonFlowStepKind;
  section?: LessonSection;
  exercise?: Exercise;
  title: LocalizedText;
}

export interface LessonFlowPlan {
  lessonId: string;
  steps: LessonFlowStep[];
  activeStages: LessonStageId[];
  stageStepRanges: Partial<Record<LessonStageId, { start: number; end: number; count: number }>>;
  totalInteractiveSteps: number;
  sectionIds: string[];
  exerciseIds: string[];
}

function classifySectionStage(section: LessonSection, index: number): LessonStageId {
  if (section.kind === 'intro') return 'warmup';
  if (
    section.kind === 'visual-alphabet' ||
    section.kind === 'vocabulary' ||
    section.kind === 'grammar'
  ) {
    return 'learn';
  }
  if (
    section.kind === 'examples' ||
    section.kind === 'reading' ||
    section.kind === 'listening'
  ) {
    return 'explore';
  }
  return index === 0 ? 'warmup' : 'learn';
}

function classifyExerciseStage(exercise: Exercise): LessonStageId {
  switch (exercise.type) {
    case 'sentence-order':
    case 'translate':
    case 'conversation-completion':
    case 'writing':
    case 'pronunciation':
      return 'use-it';
    case 'multiple-choice':
    case 'matching':
    case 'fill-blank':
    case 'listen-select':
    case 'listen-write':
    case 'grammar':
    default:
      return 'practice';
  }
}

/**
 * Builds a deterministic 6-stage learning flow directly from a lesson's real
 * sections and exercises without fabricating missing curriculum content.
 */
export function buildLessonFlow(lesson: Lesson): LessonFlowPlan {
  const buckets: Record<LessonStageId, Omit<LessonFlowStep, 'index'>[]> = {
    warmup: [],
    learn: [],
    explore: [],
    practice: [],
    'use-it': [],
    review: [],
  };

  lesson.sections.forEach((section, idx) => {
    const stageId = classifySectionStage(section, idx);
    buckets[stageId].push({
      stepId: `section:${section.id}`,
      stageId,
      kind: 'section',
      section,
      title: section.title,
    });
  });

  lesson.exercises.forEach((exercise) => {
    const stageId = classifyExerciseStage(exercise);
    buckets[stageId].push({
      stepId: `exercise:${exercise.id}`,
      stageId,
      kind: 'exercise',
      exercise,
      title: exercise.prompt,
    });
  });

  // Always include a real review recap grounded in lesson objectives & summary
  buckets.review.push({
    stepId: `review:${lesson.id}`,
    stageId: 'review',
    kind: 'review-recap',
    title: {
      en: 'Lesson recap & readiness check',
      fr: 'Bilan de la leçon',
      es: 'Resumen de la lección',
      ar: 'ملخص الدرس والمراجعة',
    },
  });

  const steps: LessonFlowStep[] = [];
  const activeStages: LessonStageId[] = [];
  const stageStepRanges: Partial<Record<LessonStageId, { start: number; end: number; count: number }>> = {};

  for (const stageId of LESSON_STAGE_ORDER) {
    const list = buckets[stageId];
    if (!list.length) continue;
    const start = steps.length;
    for (const item of list) {
      steps.push({ ...item, index: steps.length });
    }
    const end = steps.length - 1;
    activeStages.push(stageId);
    stageStepRanges[stageId] = { start, end, count: list.length };
  }

  return {
    lessonId: lesson.id,
    steps,
    activeStages,
    stageStepRanges,
    totalInteractiveSteps: lesson.exercises.length,
    sectionIds: lesson.sections.map((s) => s.id),
    exerciseIds: lesson.exercises.map((e) => e.id),
  };
}

export function getStageProgressSummary(
  flow: LessonFlowPlan,
  currentStepIndex: number,
  completedSectionIds: string[],
  answeredExerciseIds: string[]
): {
  stageId: LessonStageId;
  active: boolean;
  present: boolean;
  completed: boolean;
  current: boolean;
  stepCount: number;
}[] {
  const completedSections = new Set(completedSectionIds);
  const answeredExercises = new Set(answeredExerciseIds);
  const safeIdx = Math.max(0, Math.min(currentStepIndex, Math.max(0, flow.steps.length - 1)));
  const currentStage = flow.steps[safeIdx]?.stageId;

  return LESSON_STAGE_ORDER.map((stageId) => {
    const range = flow.stageStepRanges[stageId];
    if (!range) {
      return {
        stageId,
        active: false,
        present: false,
        completed: false,
        current: false,
        stepCount: 0,
      };
    }

    const stageSteps = flow.steps.slice(range.start, range.end + 1);
    const allDone = stageSteps.every((step) => {
      if (step.kind === 'section' && step.section) {
        return completedSections.has(step.section.id);
      }
      if (step.kind === 'exercise' && step.exercise) {
        return answeredExercises.has(step.exercise.id);
      }
      return safeIdx >= range.end;
    });

    const isCurrent = currentStage === stageId;
    return {
      stageId,
      active: true,
      present: true,
      completed: allDone && !isCurrent,
      current: isCurrent,
      stepCount: range.count,
    };
  });
}
