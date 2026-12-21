import { LESSON_CURRICULUM_META } from '../../data/curriculum/lessonMetadata';
import { isWordDueForReview } from '../spaced-repetition/sm2';
import { formatLocalDate } from '../utilities/tokenize';
import { analyzeExerciseAttempts, MISTAKE_CATEGORY_LABELS } from './analytics';
import { buildLessonFlow } from './flow';
import type {
  ActivityLog,
  ExerciseAttemptRecord,
  Lesson,
  LessonProgress,
  LessonSession,
  LessonStageId,
  LevelCode,
  MistakeCategory,
  RouteId,
  UILanguage,
  UserProfile,
  VocabItem,
} from '../../types';

export type DerivedLessonStatus =
  | 'not-started'
  | 'in-progress'
  | 'completed'
  | 'needs-review'
  | 'locked';

export const DEFAULT_REVIEW_THRESHOLD = 70;

const LEVEL_RANK: Record<LevelCode, number> = {
  A0: 0,
  A1: 1,
  A2: 2,
  B1: 3,
  B2: 4,
  C1: 5,
  C2: 6,
};

export interface LessonStatusInfo {
  lessonId: string;
  status: DerivedLessonStatus;
  completed: boolean;
  needsReview: boolean;
  unlockedByOverride: boolean;
  prerequisiteIds: string[];
  missingPrerequisiteIds: string[];
  progressPct: number;
  currentStepIndex: number;
  totalSteps: number;
  currentStageId?: LessonStageId;
  bestScore?: number;
  lastScore?: number;
  reason?: string;
}

export interface LearningRecommendation {
  id: string;
  priority: number;
  kind:
    | 'resume-lesson'
    | 'retry-mistakes'
    | 'review-vocab'
    | 'practice-listening'
    | 'revisit-section'
    | 'next-lesson'
    | 'review-lesson';
  title: string;
  reason: string;
  route: RouteId;
  params?: { lessonId?: string; readingId?: string; listeningId?: string; conversationId?: string };
  ctaLabel: string;
}

function getLessonTitle(lesson: Lesson, uiLang: UILanguage): string {
  return lesson.title[uiLang] || lesson.title.en;
}

/**
 * Returns explicit prerequisites when declared (either on the lesson object or in
 * the centralized Phase 2 LESSON_CURRICULUM_META graph), falling back to gentle
 * sequential ordering only for unmapped lessons.
 */
export function getLessonPrerequisites(lesson: Lesson, allLessons: Lesson[]): string[] {
  if (lesson.prerequisites && lesson.prerequisites.length > 0) {
    return lesson.prerequisites;
  }

  const meta = LESSON_CURRICULUM_META[lesson.id];
  if (meta) {
    return meta.prerequisites;
  }

  const ordered = allLessons.map((l) => l.id);
  const idx = ordered.indexOf(lesson.id);
  if (idx <= 0) return [];

  if (lesson.id === 'ar-l1' || lesson.id === 'bk1-l1') return [];

  const prev = allLessons[idx - 1];
  if (!prev) return [];

  const sameTrack =
    (lesson.id.startsWith('ar-l') && prev.id.startsWith('ar-l')) ||
    (lesson.id.startsWith('bk1-l') && prev.id.startsWith('bk1-l'));

  return sameTrack ? [prev.id] : [];
}

/**
 * Computes the single authoritative status for a lesson across Dashboard,
 * Learning Path, Progress, and Lesson Viewer.
 */
export function getLessonDerivedStatus(
  lesson: Lesson,
  lessonProgress: Record<string, LessonProgress>,
  lessonSessions: Record<string, LessonSession>,
  profile: UserProfile | null,
  allLessons: Lesson[],
  uiLang: UILanguage = profile?.nativeLanguage ?? 'en'
): LessonStatusInfo {
  const prog = lessonProgress[lesson.id];
  const session = lessonSessions[lesson.id];
  const flow = buildLessonFlow(lesson);
  const totalSteps = flow.steps.length;
  const threshold = lesson.reviewThreshold ?? DEFAULT_REVIEW_THRESHOLD;

  const prerequisiteIds = getLessonPrerequisites(lesson, allLessons);
  const unlockedByOverride = Boolean(session?.metadata?.unlockedByOverride);
  const learnerRank = LEVEL_RANK[profile?.currentLevel ?? 'A0'];

  const missingPrerequisiteIds = unlockedByOverride
    ? []
    : prerequisiteIds.filter((pid) => {
        if (lessonProgress[pid]?.completed) return false;
        const prereqLesson = allLessons.find((l) => l.id === pid);
        // If placement/profile places the learner above the prerequisite's level, don't lock them out
        if (prereqLesson && learnerRank > LEVEL_RANK[prereqLesson.level]) return false;
        return true;
      });

  const hasActiveSessionProgress =
    session &&
    session.completionStatus === 'in-progress' &&
    (session.currentStepIndex > 0 ||
      session.completedSectionIds.length > 0 ||
      Object.keys(session.exerciseAnswers).length > 0 ||
      session.timeSpentSeconds >= 10);

  const safeStepIdx = session
    ? Math.max(0, Math.min(session.currentStepIndex, Math.max(0, totalSteps - 1)))
    : 0;
  const currentStageId = flow.steps[safeStepIdx]?.stageId;

  const needsReview = Boolean(
    prog?.needsReview ||
      session?.completionStatus === 'needs-review' ||
      (prog?.completed && (prog.lastScore ?? prog.bestScore) < threshold)
  );

  if (hasActiveSessionProgress) {
    const progressPct = totalSteps > 0 ? Math.min(95, Math.max(5, Math.round(((safeStepIdx + 1) / totalSteps) * 100))) : 0;
    return {
      lessonId: lesson.id,
      status: 'in-progress',
      completed: Boolean(prog?.completed),
      needsReview,
      unlockedByOverride,
      prerequisiteIds,
      missingPrerequisiteIds: [],
      progressPct,
      currentStepIndex: safeStepIdx,
      totalSteps,
      currentStageId,
      bestScore: prog?.bestScore,
      lastScore: prog?.lastScore,
    };
  }

  if (prog?.completed) {
    return {
      lessonId: lesson.id,
      status: needsReview ? 'needs-review' : 'completed',
      completed: true,
      needsReview,
      unlockedByOverride,
      prerequisiteIds,
      missingPrerequisiteIds: [],
      progressPct: 100,
      currentStepIndex: Math.max(0, totalSteps - 1),
      totalSteps,
      currentStageId: 'review',
      bestScore: prog.bestScore,
      lastScore: prog.lastScore,
      reason: needsReview
        ? uiLang === 'ar'
          ? `النتيجة الأخيرة أقل من ${threshold}% — يُنصح بالمراجعة.`
          : uiLang === 'fr'
            ? `Dernier score inférieur à ${threshold}% — révision conseillée.`
            : uiLang === 'es'
              ? `Última puntuación inferior al ${threshold}% — conviene repasar.`
              : `Last score is below ${threshold}% — worth a quick review.`
        : undefined,
    };
  }

  if (missingPrerequisiteIds.length > 0) {
    const firstMissing = allLessons.find((l) => l.id === missingPrerequisiteIds[0]);
    const prereqName = firstMissing ? getLessonTitle(firstMissing, uiLang) : missingPrerequisiteIds[0];
    return {
      lessonId: lesson.id,
      status: 'locked',
      completed: false,
      needsReview: false,
      unlockedByOverride: false,
      prerequisiteIds,
      missingPrerequisiteIds,
      progressPct: 0,
      currentStepIndex: 0,
      totalSteps,
      reason:
        uiLang === 'ar'
          ? `أكمل أولاً: ${prereqName}`
          : uiLang === 'fr'
            ? `Terminez d’abord : ${prereqName}`
            : uiLang === 'es'
              ? `Completa primero: ${prereqName}`
              : `Complete first: ${prereqName}`,
    };
  }

  return {
    lessonId: lesson.id,
    status: 'not-started',
    completed: false,
    needsReview: false,
    unlockedByOverride,
    prerequisiteIds,
    missingPrerequisiteIds: [],
    progressPct: 0,
    currentStepIndex: 0,
    totalSteps,
  };
}

/**
 * Generates explainable, deterministic next actions after completing a lesson.
 */
export function buildPostLessonRecommendations(params: {
  lesson: Lesson;
  score: number;
  mistakeCategories: MistakeCategory[];
  mistakeExerciseCount: number;
  lessonVocabIds: string[];
  savedVocabulary: VocabItem[];
  allLessons: Lesson[];
  uiLang: UILanguage;
}): LearningRecommendation[] {
  const {
    lesson,
    score,
    mistakeCategories,
    mistakeExerciseCount,
    lessonVocabIds,
    savedVocabulary,
    allLessons,
    uiLang,
  } = params;

  const recs: LearningRecommendation[] = [];
  const threshold = lesson.reviewThreshold ?? DEFAULT_REVIEW_THRESHOLD;
  const savedSet = new Set(savedVocabulary.map((v) => v.id));

  if (mistakeExerciseCount > 0 || score < threshold) {
    const topCategory = mistakeCategories[0];
    const catLabel = topCategory
      ? MISTAKE_CATEGORY_LABELS[topCategory][uiLang] || MISTAKE_CATEGORY_LABELS[topCategory].en
      : uiLang === 'ar'
        ? 'الأسئلة الصعبة'
        : 'missed questions';
    recs.push({
      id: `retry-${lesson.id}`,
      priority: 1,
      kind: 'retry-mistakes',
      title:
        uiLang === 'ar'
          ? 'أعد التدريب على النقاط التي أخطأت فيها'
          : uiLang === 'fr'
            ? 'Refaire les exercices manqués'
            : uiLang === 'es'
              ? 'Repetir ejercicios fallados'
              : 'Retry missed exercises',
      reason:
        uiLang === 'ar'
          ? `أخطأت في ${mistakeExerciseCount} تمرين (خاصة في: ${catLabel}).`
          : uiLang === 'fr'
            ? `${mistakeExerciseCount} exercice(s) à revoir (surtout : ${catLabel}).`
            : uiLang === 'es'
              ? `${mistakeExerciseCount} ejercicio(s) por repasar (sobre todo: ${catLabel}).`
              : `${mistakeExerciseCount} exercise(s) need reinforcement (focus: ${catLabel}).`,
      route: 'lesson',
      params: { lessonId: lesson.id },
      ctaLabel:
        uiLang === 'ar'
          ? 'إعادة الدرس'
          : uiLang === 'fr'
            ? 'Recommencer'
            : uiLang === 'es'
              ? 'Reintentar'
              : 'Review lesson',
    });
  }

  if (mistakeCategories.includes('listening-comprehension')) {
    recs.push({
      id: `listening-${lesson.id}`,
      priority: 2,
      kind: 'practice-listening',
      title:
        uiLang === 'ar'
          ? 'تقوية الاستماع البطيء'
          : uiLang === 'fr'
            ? 'Pratiquer l’écoute lente'
            : uiLang === 'es'
              ? 'Practicar escucha lenta'
              : 'Practice slow listening',
      reason:
        uiLang === 'ar'
          ? 'أظهرت إجابات الاستماع فرصة للتحسن في التمييز الصوتي.'
          : uiLang === 'fr'
            ? 'Vos réponses d’écoute montrent qu’un entraînement ciblé aiderait.'
            : uiLang === 'es'
              ? 'Tus respuestas de escucha sugieren practicar con audio lento.'
              : 'Your listening answers suggest a quick round of slow audio dialogues will help.',
      route: 'listening',
      ctaLabel:
        uiLang === 'ar' ? 'فتح الاستماع' : uiLang === 'fr' ? 'Écoute' : uiLang === 'es' ? 'Escucha' : 'Open Listening',
    });
  }

  const dueCount = savedVocabulary.filter((v) => isWordDueForReview(v)).length;
  const unsavedLessonVocab = lessonVocabIds.filter((id) => !savedSet.has(id)).length;
  if (dueCount > 0 || unsavedLessonVocab > 0) {
    recs.push({
      id: `vocab-${lesson.id}`,
      priority: 3,
      kind: 'review-vocab',
      title:
        dueCount > 0
          ? uiLang === 'ar'
            ? `مراجعة ${dueCount} مفردات مستحقة`
            : uiLang === 'fr'
              ? `Réviser ${dueCount} mot(s) dus`
              : uiLang === 'es'
                ? `Repasar ${dueCount} palabra(s) pendientes`
                : `Review ${dueCount} due word(s)`
          : uiLang === 'ar'
            ? 'حفظ ومراجعة مفردات الدرس'
            : uiLang === 'fr'
              ? 'Consolider le vocabulaire'
              : uiLang === 'es'
                ? 'Reforzar el vocabulario'
                : 'Reinforce lesson vocabulary',
      reason:
        dueCount > 0
          ? uiLang === 'ar'
            ? 'تساعد المراجعة المتباعدة على تثبيت الكلمات في الذاكرة طويلة المدى.'
            : 'Spaced repetition locks these words into long-term memory.'
          : uiLang === 'ar'
            ? `يوجد ${unsavedLessonVocab} كلمة من هذا الدرس لم تُحفظ في قائمتك بعد.`
            : `${unsavedLessonVocab} word(s) from this lesson are ready to save to your review deck.`,
      route: dueCount > 0 ? 'review' : 'vocabulary',
      ctaLabel: dueCount > 0
        ? uiLang === 'ar' ? 'بدء المراجعة' : 'Start review'
        : uiLang === 'ar' ? 'المفردات' : 'Vocabulary',
    });
  }

  if (mistakeCategories.includes('grammar-rule') || mistakeCategories.includes('sentence-order')) {
    recs.push({
      id: `reading-${lesson.id}`,
      priority: 4,
      kind: 'revisit-section',
      title:
        uiLang === 'ar'
          ? 'قراءة أمثلة عربية في السياق'
          : uiLang === 'fr'
            ? 'Voir la grammaire en contexte'
            : uiLang === 'es'
              ? 'Ver la gramática en contexto'
              : 'Read patterns in context',
      reason:
        uiLang === 'ar'
          ? 'ملاحظة ترتيب الكلمات داخل نصوص قصيرة يسهّل اكتساب القاعدة.'
          : 'Seeing Arabic word order inside short readings reinforces the rule naturally.',
      route: 'reading',
      ctaLabel: uiLang === 'ar' ? 'فتح القراءة' : 'Open Reading',
    });
  }

  const nextLesson = lesson.nextLessonId
    ? allLessons.find((l) => l.id === lesson.nextLessonId)
    : undefined;
  if (nextLesson) {
    recs.push({
      id: `next-${nextLesson.id}`,
      priority: score >= threshold ? 0 : 5,
      kind: 'next-lesson',
      title: getLessonTitle(nextLesson, uiLang),
      reason:
        score >= threshold
          ? uiLang === 'ar'
            ? 'نتيجتك قوية — أنت جاهز للانتقال إلى الدرس التالي.'
            : uiLang === 'fr'
              ? 'Bon score — vous êtes prêt pour la leçon suivante.'
              : uiLang === 'es'
                ? 'Buena puntuación — estás listo para la siguiente lección.'
                : 'Solid score — you are ready to move on to the next lesson.'
          : uiLang === 'ar'
            ? 'يمكنك أيضاً المتابعة للدرس التالي والعودة للمراجعة لاحقاً.'
            : 'You can also continue ahead and return to review anytime.',
      route: 'lesson',
      params: { lessonId: nextLesson.id },
      ctaLabel: uiLang === 'ar' ? 'الدرس التالي' : uiLang === 'fr' ? 'Leçon suivante' : uiLang === 'es' ? 'Siguiente' : 'Next lesson',
    });
  }

  return recs.sort((a, b) => a.priority - b.priority).slice(0, 4);
}

export interface DashboardLearningSummary {
  statuses: Record<string, LessonStatusInfo>;
  completedCount: number;
  inProgressCount: number;
  needsReviewCount: number;
  lockedCount: number;
  totalLessons: number;
  progressPct: number;
  currentUnfinishedLesson: { lesson: Lesson; status: LessonStatusInfo } | null;
  lastCompletedLesson: { lesson: Lesson; progress: LessonProgress } | null;
  continueLesson: { lesson: Lesson; status: LessonStatusInfo } | null;
  dueWordsCount: number;
  minutesToday: number;
  dailyGoalMinutes: number;
  dailyGoalPct: number;
  recommendedNext: LearningRecommendation | null;
}

/**
 * Unified progress selector shared by Dashboard, Learning Path, and Progress pages.
 */
export function getDashboardLearningSummary(params: {
  lessons: Lesson[];
  lessonProgress: Record<string, LessonProgress>;
  lessonSessions: Record<string, LessonSession>;
  exerciseAttempts: ExerciseAttemptRecord[];
  vocabulary: VocabItem[];
  activityLogs: ActivityLog[];
  profile: UserProfile | null;
  uiLang: UILanguage;
}): DashboardLearningSummary {
  const {
    lessons,
    lessonProgress,
    lessonSessions,
    exerciseAttempts,
    vocabulary,
    activityLogs,
    profile,
    uiLang,
  } = params;

  const statuses: Record<string, LessonStatusInfo> = {};
  let completedCount = 0;
  let inProgressCount = 0;
  let needsReviewCount = 0;
  let lockedCount = 0;

  for (const lesson of lessons) {
    const info = getLessonDerivedStatus(lesson, lessonProgress, lessonSessions, profile, lessons, uiLang);
    statuses[lesson.id] = info;
    if (info.status === 'completed') completedCount += 1;
    else if (info.status === 'needs-review') {
      completedCount += 1;
      needsReviewCount += 1;
    } else if (info.status === 'in-progress') inProgressCount += 1;
    else if (info.status === 'locked') lockedCount += 1;
  }

  // Most recently active unfinished lesson
  const unfinishedCandidates = lessons
    .filter((l) => statuses[l.id]?.status === 'in-progress')
    .sort((a, b) => {
      const ta = lessonSessions[a.id]?.lastActivityAt ?? '';
      const tb = lessonSessions[b.id]?.lastActivityAt ?? '';
      return tb.localeCompare(ta);
    });
  const currentUnfinishedLesson = unfinishedCandidates[0]
    ? { lesson: unfinishedCandidates[0], status: statuses[unfinishedCandidates[0].id] }
    : null;

  // Most recently completed lesson
  const completedCandidates = lessons
    .filter((l) => lessonProgress[l.id]?.completed)
    .sort((a, b) => {
      const ta = lessonProgress[a.id]?.lastCompletedAt ?? '';
      const tb = lessonProgress[b.id]?.lastCompletedAt ?? '';
      return tb.localeCompare(ta);
    });
  const lastCompletedLesson = completedCandidates[0]
    ? { lesson: completedCandidates[0], progress: lessonProgress[completedCandidates[0].id] }
    : null;

  // Best "Continue learning" target: active unfinished -> unlocked not-started -> needs-review -> first lesson
  const firstNotStarted = lessons.find((l) => statuses[l.id]?.status === 'not-started');
  const firstNeedsReview = lessons.find((l) => statuses[l.id]?.status === 'needs-review');
  const continueTarget =
    currentUnfinishedLesson?.lesson ?? firstNotStarted ?? firstNeedsReview ?? lessons[0] ?? null;

  const dueWordsCount = vocabulary.filter((v) => isWordDueForReview(v)).length;
  const todayStr = formatLocalDate();
  const minutesToday = activityLogs
    .filter((l) => l.date === todayStr)
    .reduce((sum, l) => sum + (l.minutesSpent || 0), 0);
  const dailyGoalMinutes = profile?.dailyGoalMinutes ?? 15;
  const dailyGoalPct = Math.min(100, Math.round((minutesToday / Math.max(1, dailyGoalMinutes)) * 100));

  const analytics = analyzeExerciseAttempts(exerciseAttempts);

  let recommendedNext: LearningRecommendation | null = null;
  if (currentUnfinishedLesson) {
    recommendedNext = {
      id: `resume-${currentUnfinishedLesson.lesson.id}`,
      priority: 1,
      kind: 'resume-lesson',
      title: getLessonTitle(currentUnfinishedLesson.lesson, uiLang),
      reason:
        uiLang === 'ar'
          ? `توقفت عند ${currentUnfinishedLesson.status.progressPct}% من الدرس — أكمل من حيث وصلت.`
          : uiLang === 'fr'
            ? `Progression sauvegardée à ${currentUnfinishedLesson.status.progressPct}% — reprenez où vous vous êtes arrêté.`
            : uiLang === 'es'
              ? `Progreso guardado al ${currentUnfinishedLesson.status.progressPct}% — continúa donde lo dejaste.`
              : `Saved at ${currentUnfinishedLesson.status.progressPct}% — pick up right where you left off.`,
      route: 'lesson',
      params: { lessonId: currentUnfinishedLesson.lesson.id },
      ctaLabel: uiLang === 'ar' ? 'متابعة الدرس' : 'Resume lesson',
    };
  } else if (dueWordsCount >= 3) {
    recommendedNext = {
      id: 'due-vocab',
      priority: 2,
      kind: 'review-vocab',
      title:
        uiLang === 'ar'
          ? `مراجعة ${dueWordsCount} كلمات مستحقة`
          : `Review ${dueWordsCount} due vocabulary cards`,
      reason:
        uiLang === 'ar'
          ? 'حان موعد مراجعة هذه الكلمات لتثبيتها في ذاكرتك.'
          : 'These Arabic words are scheduled for spaced repetition today.',
      route: 'review',
      ctaLabel: uiLang === 'ar' ? 'بدء المراجعة' : 'Start review',
    };
  } else if (firstNeedsReview) {
    recommendedNext = {
      id: `review-${firstNeedsReview.id}`,
      priority: 2,
      kind: 'review-lesson',
      title: getLessonTitle(firstNeedsReview, uiLang),
      reason:
        statuses[firstNeedsReview.id]?.reason ??
        (uiLang === 'ar'
          ? 'مراجعة سريعة لتعزيز نتيجتك في هذا الدرس.'
          : 'A short review will strengthen your recall on this lesson.'),
      route: 'lesson',
      params: { lessonId: firstNeedsReview.id },
      ctaLabel: uiLang === 'ar' ? 'مراجعة الدرس' : 'Review lesson',
    };
  } else if (analytics.topMistakeCategory?.category === 'listening-comprehension') {
    recommendedNext = {
      id: 'practice-listening-rec',
      priority: 3,
      kind: 'practice-listening',
      title: uiLang === 'ar' ? 'تمرين استماع موجّه' : 'Targeted listening practice',
      reason:
        uiLang === 'ar'
          ? `تكررت أخطاء فهم المسموع (${analytics.topMistakeCategory.count}) في تمارينك الأخيرة.`
          : `${analytics.topMistakeCategory.count} recent listening misses — try slow audio playback.`,
      route: 'listening',
      ctaLabel: uiLang === 'ar' ? 'فتح الاستماع' : 'Practice listening',
    };
  } else if (continueTarget) {
    recommendedNext = {
      id: `continue-${continueTarget.id}`,
      priority: 3,
      kind: 'next-lesson',
      title: getLessonTitle(continueTarget, uiLang),
      reason:
        completedCount === 0
          ? uiLang === 'ar'
            ? 'أفضل نقطة بداية لبناء أساس قوي في العربية.'
            : 'Best starting point to build a strong Arabic foundation.'
          : uiLang === 'ar'
            ? 'الخطوة التالية في مسار تعلم العربية.'
            : 'Your next step in the Arabic curriculum.',
      route: 'lesson',
      params: { lessonId: continueTarget.id },
      ctaLabel: completedCount === 0
        ? uiLang === 'ar' ? 'ابدأ الدرس' : 'Start lesson'
        : uiLang === 'ar' ? 'متابعة المسار' : 'Open lesson',
    };
  }

  return {
    statuses,
    completedCount,
    inProgressCount,
    needsReviewCount,
    lockedCount,
    totalLessons: lessons.length,
    progressPct: lessons.length ? Math.round((completedCount / lessons.length) * 100) : 0,
    currentUnfinishedLesson,
    lastCompletedLesson,
    continueLesson: continueTarget ? { lesson: continueTarget, status: statuses[continueTarget.id] } : null,
    dueWordsCount,
    minutesToday,
    dailyGoalMinutes,
    dailyGoalPct,
    recommendedNext,
  };
}
