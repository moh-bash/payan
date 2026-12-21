import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  History,
  RotateCcw,
} from 'lucide-react';
import { resolveLocalizedText, UI_COPY } from '../config/i18n';
import { getArabicLessons, getLessonById, getVocabById } from '../data';
import { computeLessonScore } from '../lib/exercises/scoring';
import { analyzeExerciseAttempts } from '../lib/lessons/analytics';
import { buildLessonFlow, getStageProgressSummary, LESSON_STAGE_META } from '../lib/lessons/flow';
import { buildPostLessonRecommendations } from '../lib/lessons/recommendations';
import { ActiveStudyTimer, formatStudyDuration } from '../lib/lessons/timer';
import { useAppStore, type CompleteLessonResult } from '../stores/useAppStore';
import type { LessonSession, StoredExerciseAnswer, VocabItem } from '../types';
import { AudioButton } from '../components/audio/AudioButton';
import { ExerciseCard, type ExerciseSubmissionPayload } from '../components/exercises/ExerciseEngine';
import { LessonCompletionView } from '../components/lessons/LessonCompletionView';
import { InteractiveText } from '../components/vocabulary/InteractiveText';
import { SceneIllustration } from '../components/illustrations/Illustrations';

function buildInitialSession(
  lessonId: string,
  showDiacritics: boolean,
  showTransliteration: boolean
): LessonSession {
  const nowIso = new Date().toISOString();
  return {
    lessonId,
    currentStepIndex: 0,
    completedSectionIds: [],
    exerciseAnswers: {},
    exerciseResults: {},
    latestResults: {},
    startedAt: nowIso,
    lastActivityAt: nowIso,
    timeSpentSeconds: 0,
    completionStatus: 'in-progress',
    currentAttempt: 1,
    mistakeExerciseIds: [],
    metadata: {
      showDiacritics,
      showTransliteration,
      activeAttemptId: `${lessonId}:a1:${Date.now().toString(36)}`,
      lastStageId: 'warmup',
    },
  };
}

export const LessonViewerPage: React.FC = () => {
  const activeLessonId = useAppStore((s) => s.activeLessonId);
  const profile = useAppStore((s) => s.profile);
  const lessonSessions = useAppStore((s) => s.lessonSessions);
  const lessonProgress = useAppStore((s) => s.lessonProgress);
  const exerciseAttempts = useAppStore((s) => s.exerciseAttempts);
  const vocabulary = useAppStore((s) => s.vocabulary);
  const navigate = useAppStore((s) => s.navigate);
  const saveVocabularyWord = useAppStore((s) => s.saveVocabularyWord);
  const upsertLessonSession = useAppStore((s) => s.upsertLessonSession);
  const recordExerciseAttempt = useAppStore((s) => s.recordExerciseAttempt);
  const completeLessonSession = useAppStore((s) => s.completeLessonSession);
  const restartLessonSession = useAppStore((s) => s.restartLessonSession);

  const allLessons = useMemo(() => getArabicLessons(), []);
  const lesson = useMemo(() => getLessonById(activeLessonId), [activeLessonId]);
  const flow = useMemo(() => (lesson ? buildLessonFlow(lesson) : null), [lesson]);

  const uiLang = profile?.nativeLanguage ?? 'en';
  const isAr = uiLang === 'ar';
  const copy = UI_COPY[uiLang];

  const [session, setSession] = useState<LessonSession | null>(null);
  const [resumedBanner, setResumedBanner] = useState(false);
  const [showTranslation, setShowTranslation] = useState(true);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [completing, setCompleting] = useState(false);
  const [completionResult, setCompletionResult] = useState<CompleteLessonResult | null>(null);

  const timerRef = useRef<ActiveStudyTimer | null>(null);
  const sessionRef = useRef<LessonSession | null>(null);
  const mountedLessonRef = useRef<string | null>(null);

  sessionRef.current = session;

  // Hydrate or initialize persistent session whenever activeLessonId changes
  useEffect(() => {
    if (!lesson || !flow) {
      setSession(null);
      setCompletionResult(null);
      setResumedBanner(false);
      mountedLessonRef.current = null;
      return;
    }

    if (mountedLessonRef.current === lesson.id) return;
    mountedLessonRef.current = lesson.id;

    const existing = lessonSessions[lesson.id];
    const hasMeaningfulProgress =
      existing &&
      existing.completionStatus === 'in-progress' &&
      (existing.currentStepIndex > 0 ||
        existing.completedSectionIds.length > 0 ||
        Object.keys(existing.exerciseAnswers).length > 0 ||
        existing.timeSpentSeconds >= 10);

    const hydrated: LessonSession = existing
      ? {
          ...existing,
          currentStepIndex: Math.max(
            0,
            Math.min(existing.currentStepIndex, Math.max(0, flow.steps.length - 1))
          ),
          metadata: {
            ...existing.metadata,
            activeAttemptId:
              existing.metadata?.activeAttemptId ??
              `${lesson.id}:a${existing.currentAttempt}:${Date.now().toString(36)}`,
          },
        }
      : buildInitialSession(
          lesson.id,
          profile?.showDiacritics ?? true,
          profile?.showTransliteration ?? true
        );

    timerRef.current = new ActiveStudyTimer(hydrated.timeSpentSeconds);
    setElapsedSeconds(hydrated.timeSpentSeconds);
    setSession(hydrated);
    setResumedBanner(Boolean(hasMeaningfulProgress));
    setCompletionResult(null);
    setConfirmRestart(false);
    setShowTranslation(true);

    if (!existing) {
      void upsertLessonSession(hydrated);
    }
  }, [lesson, flow, lessonSessions, profile?.showDiacritics, profile?.showTransliteration, upsertLessonSession]);

  const persistSnapshot = useCallback(
    (patch?: Partial<LessonSession>) => {
      const current = sessionRef.current;
      if (!current) return;
      const timerSeconds = timerRef.current ? timerRef.current.tick() : current.timeSpentSeconds;
      const updated: LessonSession = {
        ...current,
        ...patch,
        timeSpentSeconds: Math.max(current.timeSpentSeconds, timerSeconds),
        lastActivityAt: new Date().toISOString(),
        metadata: {
          ...current.metadata,
          ...patch?.metadata,
        },
      };
      sessionRef.current = updated;
      setSession(updated);
      setElapsedSeconds(updated.timeSpentSeconds);
      void upsertLessonSession(updated);
    },
    [upsertLessonSession]
  );

  // Active-time tracking ignoring hidden tabs, blur, and idle periods > 60s
  useEffect(() => {
    if (!lesson || completionResult) return;

    const timer = timerRef.current ?? new ActiveStudyTimer(sessionRef.current?.timeSpentSeconds ?? 0);
    timerRef.current = timer;

    const onVisibility = () => {
      const isVisible = document.visibilityState === 'visible';
      timer.setActive(isVisible);
      if (!isVisible) persistSnapshot();
    };
    const onBlur = () => {
      timer.setActive(false);
      persistSnapshot();
    };
    const onFocus = () => {
      timer.setActive(document.visibilityState === 'visible');
    };
    const onInteraction = () => {
      timer.recordInteraction();
    };
    const onBeforeUnload = () => {
      persistSnapshot();
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    window.addEventListener('beforeunload', onBeforeUnload);
    window.addEventListener('pointerdown', onInteraction, { passive: true });
    window.addEventListener('keydown', onInteraction, { passive: true });
    window.addEventListener('scroll', onInteraction, { passive: true });

    let ticks = 0;
    const interval = window.setInterval(() => {
      const secs = timer.tick();
      setElapsedSeconds(secs);
      ticks += 1;
      // Persist active elapsed time incrementally every 10s
      if (ticks % 10 === 0 && sessionRef.current) {
        persistSnapshot();
      }
    }, 1000);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('beforeunload', onBeforeUnload);
      window.removeEventListener('pointerdown', onInteraction);
      window.removeEventListener('keydown', onInteraction);
      window.removeEventListener('scroll', onInteraction);
      persistSnapshot();
    };
  }, [lesson?.id, Boolean(completionResult), persistSnapshot]);

  const lessonVocab = useMemo<VocabItem[]>(() => {
    if (!lesson) return [];
    const seen = new Set<string>();
    const items: VocabItem[] = [];
    for (const sec of lesson.sections) {
      for (const vid of sec.vocabIds ?? []) {
        if (seen.has(vid)) continue;
        seen.add(vid);
        const found = getVocabById(vid);
        if (found) items.push(found);
      }
    }
    return items;
  }, [lesson]);

  const savedVocabIds = useMemo(() => new Set(vocabulary.map((v) => v.id)), [vocabulary]);

  if (!lesson || !flow || !session) {
    return (
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
        <p className="text-sm text-[var(--ink-secondary)]">
          {isAr ? 'لم يتم اختيار درس.' : 'No lesson selected.'}
        </p>
        <button
          type="button"
          onClick={() => navigate('path')}
          className="mt-4 px-4 py-2 rounded-lg bg-[var(--brand)] text-[var(--brand-ink)] text-sm font-medium cursor-pointer"
        >
          {isAr ? 'العودة إلى المسار' : 'Go to Learning Path'}
        </button>
      </div>
    );
  }

  const totalSteps = flow.steps.length;
  const safeStepIdx = Math.max(0, Math.min(session.currentStepIndex, totalSteps - 1));
  const currentStep = flow.steps[safeStepIdx];
  const currentSection = currentStep.kind === 'section' ? currentStep.section ?? null : null;
  const currentExercise = currentStep.kind === 'exercise' ? currentStep.exercise ?? null : null;
  const showTashkeel = session.metadata?.showDiacritics ?? profile?.showDiacritics ?? true;
  const progressPct = Math.round(((safeStepIdx + (completionResult ? 1 : 0)) / Math.max(1, totalSteps)) * 100);

  const stageSummary = getStageProgressSummary(
    flow,
    safeStepIdx,
    session.completedSectionIds,
    Object.keys(session.exerciseAnswers)
  );

  const exerciseIds = flow.exerciseIds;
  const answeredCount = Object.keys(session.exerciseResults).length;
  const correctFirstCount = Object.values(session.exerciseResults).filter(Boolean).length;
  const incorrectFirstCount = answeredCount - correctFirstCount;
  const currentScore = computeLessonScore(exerciseIds, session.exerciseResults);
  const lessonTitle = resolveLocalizedText(lesson.title, uiLang);
  const ttsLang = 'ar-SA' as const;

  const markSectionCompleted = (sectionId: string): string[] => {
    if (session.completedSectionIds.includes(sectionId)) return session.completedSectionIds;
    return [...session.completedSectionIds, sectionId];
  };

  const goToStep = (nextIdx: number) => {
    const bounded = Math.max(0, Math.min(nextIdx, totalSteps - 1));
    const nextSections =
      currentSection ? markSectionCompleted(currentSection.id) : session.completedSectionIds;
    const nextStageId = flow.steps[bounded]?.stageId;
    persistSnapshot({
      currentStepIndex: bounded,
      completedSectionIds: nextSections,
      metadata: {
        ...session.metadata,
        lastStageId: nextStageId,
      },
    });
    setResumedBanner(false);
  };

  const handleAnswerSubmitted = (payload: ExerciseSubmissionPayload) => {
    const prevAnswer = session.exerciseAnswers[payload.exerciseId];
    const firstAttemptCorrect = prevAnswer ? prevAnswer.firstAttemptCorrect : payload.isCorrect;

    const stored: StoredExerciseAnswer = {
      exerciseId: payload.exerciseId,
      exerciseType: payload.exerciseType,
      selectedOptionId: payload.selectedOptionId,
      textAnswer: payload.textAnswer,
      orderedWords: payload.orderedWords,
      matchedIds: payload.matchedIds,
      transcript: payload.transcript,
      submittedValue: payload.submittedAnswer,
      isCorrect: payload.isCorrect,
      firstAttemptCorrect,
      attempts: (prevAnswer?.attempts ?? 0) + 1,
      matchKind: payload.matchKind,
      diacriticWarning: payload.diacriticWarning,
      mistakeCategory: payload.mistakeCategory,
      submittedAt: new Date().toISOString(),
    };

    const nextResults =
      payload.exerciseId in session.exerciseResults
        ? session.exerciseResults
        : { ...session.exerciseResults, [payload.exerciseId]: payload.isCorrect };

    const nextLatest = { ...(session.latestResults ?? {}), [payload.exerciseId]: payload.isCorrect };
    const nextMistakes = Object.entries(nextResults)
      .filter(([, ok]) => !ok)
      .map(([id]) => id);

    persistSnapshot({
      exerciseAnswers: { ...session.exerciseAnswers, [payload.exerciseId]: stored },
      exerciseResults: nextResults,
      latestResults: nextLatest,
      mistakeExerciseIds: nextMistakes,
      completionStatus: 'in-progress',
    });

    const ex = lesson.exercises.find((e) => e.id === payload.exerciseId);
    void recordExerciseAttempt({
      lessonId: lesson.id,
      attemptNumber: session.currentAttempt,
      exerciseId: payload.exerciseId,
      exerciseType: payload.exerciseType,
      skill: payload.skill,
      conceptKey: ex?.conceptKey,
      relatedVocabIds: ex?.relatedVocabIds,
      isCorrect: payload.isCorrect,
      submittedAnswer: payload.submittedAnswer,
      mistakeCategory: payload.mistakeCategory,
      timeSpentMs: payload.timeSpentMs,
      timestamp: stored.submittedAt,
    });
  };

  const handleComplete = async () => {
    if (completing) return;
    setCompleting(true);
    const activeSeconds = timerRef.current ? timerRef.current.tick() : elapsedSeconds;
    const mistakeIds = Object.entries(session.exerciseResults)
      .filter(([, ok]) => !ok)
      .map(([id]) => id);

    const attemptId =
      session.metadata?.activeAttemptId ??
      `${lesson.id}:a${session.currentAttempt}:${Date.now().toString(36)}`;

    persistSnapshot({
      currentStepIndex: totalSteps - 1,
      timeSpentSeconds: activeSeconds,
      mistakeExerciseIds: mistakeIds,
      metadata: { ...session.metadata, activeAttemptId: attemptId, lastStageId: 'review' },
    });

    const res = await completeLessonSession({
      lessonId: lesson.id,
      title: lessonTitle,
      score: currentScore,
      xpReward: lesson.xpReward,
      timeSpentSeconds: activeSeconds,
      attemptNumber: session.currentAttempt,
      attemptId,
      mistakeExerciseIds: mistakeIds,
      reviewThreshold: lesson.reviewThreshold,
    });

    setCompleting(false);
    setCompletionResult(res);
    setResumedBanner(false);
  };

  const handleRestart = async () => {
    const fresh = await restartLessonSession(lesson.id);
    timerRef.current = new ActiveStudyTimer(0);
    sessionRef.current = fresh;
    setElapsedSeconds(0);
    setSession(fresh);
    setCompletionResult(null);
    setConfirmRestart(false);
    setResumedBanner(false);
  };

  const handleNext = () => {
    if (safeStepIdx + 1 < totalSteps) {
      goToStep(safeStepIdx + 1);
    } else {
      void handleComplete();
    }
  };

  // Completion View
  if (completionResult) {
    const runAttempts = exerciseAttempts.filter(
      (a) => a.lessonId === lesson.id && a.attemptNumber === session.currentAttempt
    );
    const runAnalytics = analyzeExerciseAttempts(runAttempts);
    const mistakeIdSet = new Set(
      Object.entries(session.exerciseResults)
        .filter(([, ok]) => !ok)
        .map(([id]) => id)
    );
    const mistakeExercises = lesson.exercises.filter((e) => mistakeIdSet.has(e.id));
    const mistakeCategories = Array.from(
      new Set(
        Object.values(session.exerciseAnswers)
          .filter((a) => !a.firstAttemptCorrect && a.mistakeCategory)
          .map((a) => a.mistakeCategory!)
      )
    );

    const recommendations = buildPostLessonRecommendations({
      lesson,
      score: currentScore,
      mistakeCategories,
      mistakeExerciseCount: mistakeExercises.length,
      lessonVocabIds: lessonVocab.map((v) => v.id),
      savedVocabulary: vocabulary,
      allLessons,
      uiLang,
    });

    return (
      <LessonCompletionView
        lesson={lesson}
        uiLang={uiLang}
        completion={completionResult}
        score={currentScore}
        correctCount={correctFirstCount}
        incorrectCount={incorrectFirstCount}
        timeSpentSeconds={elapsedSeconds}
        lessonVocab={lessonVocab}
        savedVocabIds={savedVocabIds}
        skillsPracticed={runAnalytics.skills}
        mistakeExercises={mistakeExercises}
        mistakeCategories={mistakeCategories}
        recommendations={recommendations}
        onSaveVocab={(item) => {
          void saveVocabularyWord(item);
        }}
        onRestart={() => {
          void handleRestart();
        }}
        onNavigate={navigate}
      />
    );
  }

  const existingProgress = lessonProgress[lesson.id];
  const currentStageMeta = LESSON_STAGE_META[currentStep.stageId];

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Lesson Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            persistSnapshot();
            navigate('path');
          }}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{isAr ? 'الخروج للمسار' : 'Exit lesson'}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className="inline-flex items-center gap-1 text-xs font-mono-data text-[var(--ink-muted)] px-2 py-1"
            title={isAr ? 'وقت التعلّم الفعلي' : 'Active study time'}
          >
            <Clock className="w-3.5 h-3.5" />
            {formatStudyDuration(elapsedSeconds, isAr)}
          </span>
          <button
            type="button"
            onClick={() =>
              persistSnapshot({
                metadata: { ...session.metadata, showDiacritics: !showTashkeel },
              })
            }
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
          >
            {showTashkeel ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{copy.common.showDiacritics}</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmRestart((v) => !v)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isAr ? 'إعادة البدء' : 'Restart'}</span>
          </button>
        </div>
      </div>

      {/* Inline Restart Confirmation */}
      {confirmRestart && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-warm)] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[var(--ink)] leading-relaxed">
            {isAr
              ? 'ستبدأ محاولة جديدة من الخطوة الأولى مع الاحتفاظ بأفضل نتيجة سابقة وسجل التمارين.'
              : `Start a fresh attempt from Step 1? Your best score${existingProgress?.bestScore ? ` (${existingProgress.bestScore}%)` : ''} and attempt history are kept.`}
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmRestart(false)}
              className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs font-medium text-[var(--ink)] cursor-pointer"
            >
              {copy.common.cancel}
            </button>
            <button
              type="button"
              onClick={() => {
                void handleRestart();
              }}
              className="px-3 py-1.5 rounded-lg bg-[var(--brand)] text-[var(--brand-ink)] text-xs font-medium cursor-pointer"
            >
              {isAr ? 'تأكيد الإعادة' : 'Confirm restart'}
            </button>
          </div>
        </div>
      )}

      {/* Resume Banner */}
      {resumedBanner && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--sky-soft)] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[var(--ink)]">
            <History className="w-4 h-4 text-[var(--sky)] shrink-0" />
            <span>
              {isAr
                ? `تمت استعادة تقدمك تلقائياً عند الخطوة ${safeStepIdx + 1} من ${totalSteps}.`
                : `Resumed where you left off — Step ${safeStepIdx + 1} of ${totalSteps} (${answeredCount} answered).`}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setResumedBanner(false)}
            className="text-xs font-medium text-[var(--sky)] hover:underline cursor-pointer"
          >
            {isAr ? 'إخفاء' : 'Dismiss'}
          </button>
        </div>
      )}

      {/* 6-Stage Learning Flow Stepper */}
      <nav aria-label={isAr ? 'مراحل الدرس' : 'Lesson stages'} className="space-y-2.5">
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
          {stageSummary.map((st) => {
            const meta = LESSON_STAGE_META[st.stageId];
            const range = flow.stageStepRanges[st.stageId];
            const label = resolveLocalizedText(meta.label, uiLang);
            const isNavigable = st.present && Boolean(range);

            return (
              <button
                key={st.stageId}
                type="button"
                disabled={!isNavigable}
                onClick={() => range && goToStep(range.start)}
                className={`px-2 py-2 rounded-lg text-start border transition-colors ${
                  st.current
                    ? 'border-[var(--accent)] bg-[var(--surface)] text-[var(--ink)]'
                    : st.completed
                      ? 'border-[var(--sage)] bg-[var(--sage-soft)] text-[var(--sage)]'
                      : st.present
                        ? 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                        : 'border-transparent bg-transparent text-[var(--ink-muted)] opacity-45'
                } ${isNavigable ? 'cursor-pointer' : 'cursor-default'}`}
              >
                <span className="flex items-center justify-between gap-1">
                  <span className="font-mono-data text-[10px]">{meta.order}</span>
                  {st.completed && <Check className="w-3 h-3" />}
                </span>
                <span className="block text-[11px] font-semibold truncate mt-0.5">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Continuous Progress Bar */}
        <div className="h-1.5 w-full rounded-full bg-[var(--surface-subtle)] overflow-hidden">
          <div
            className="h-full bg-[var(--accent)] transition-all duration-200"
            style={{ width: `${Math.max(5, progressPct)}%` }}
          />
        </div>
      </nav>

      {/* Step Context Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <SceneIllustration scene={lesson.illustrationKey} className="w-10 h-10 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[var(--accent)]">
              {resolveLocalizedText(currentStageMeta.label, uiLang)}
              <span className="text-[var(--ink-muted)] font-normal">
                {' · '}
                {resolveLocalizedText(currentStageMeta.description, uiLang)}
              </span>
            </p>
            <p className="text-xs sm:text-sm font-medium text-[var(--ink-secondary)] truncate">
              {lessonTitle} · {lesson.level}
              {answeredCount > 0 ? ` · ${correctFirstCount}/${answeredCount}` : ''}
            </p>
          </div>
        </div>
        <span className="font-mono-data text-xs text-[var(--ink-muted)] shrink-0">
          {safeStepIdx + 1} / {totalSteps}
        </span>
      </div>

      {/* Teaching Section */}
      {currentSection && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-7 space-y-5">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--ink)]">
              {resolveLocalizedText(currentSection.title, uiLang)}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[var(--ink-secondary)] leading-relaxed">
              {resolveLocalizedText(currentSection.body, uiLang)}
            </p>
          </div>

          {currentStep.stageId === 'warmup' && safeStepIdx === 0 && (
            <div className="rounded-lg bg-[var(--surface-subtle)] p-4">
              <p className="text-xs font-semibold text-[var(--ink)] mb-2">
                {isAr ? 'أهداف الدرس' : 'Learning objectives'}
              </p>
              <ul className="space-y-1.5 text-sm text-[var(--ink-secondary)]">
                {lesson.objectives.map((o, i) => (
                  <li key={i}>• {resolveLocalizedText(o, uiLang)}</li>
                ))}
              </ul>
            </div>
          )}

          {currentSection.tip && (
            <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-warm)] p-4 text-sm text-[var(--ink)]">
              <strong className="font-semibold">{isAr ? 'ملاحظة مهمة: ' : 'Key tip: '}</strong>
              {resolveLocalizedText(currentSection.tip, uiLang)}
            </div>
          )}

          {/* Alphabet Explorer */}
          {currentSection.letters && (
            <div className="grid sm:grid-cols-2 gap-3.5">
              {currentSection.letters.map((card) => (
                <div
                  key={card.name}
                  className="rounded-xl border border-[var(--border)] bg-[var(--canvas)] p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        dir="rtl"
                        className="w-12 h-12 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-2xl font-bold text-[var(--ink)] font-arabic"
                      >
                        {card.letter}
                      </span>
                      <div>
                        <p className="font-semibold text-sm text-[var(--ink)]">{card.name}</p>
                        <p className="text-xs text-[var(--ink-muted)] font-mono-data">
                          {card.sound} · {card.ipa}
                        </p>
                      </div>
                    </div>
                    <AudioButton text={card.exampleWord} lang={ttsLang} />
                  </div>
                  <div className="grid grid-cols-4 gap-1 text-center text-xs bg-[var(--surface)] rounded-lg p-2 border border-[var(--border)]">
                    <div>
                      <span className="block text-[10px] text-[var(--ink-muted)]">Init</span>
                      <span className="font-arabic text-base">{card.initial}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-[var(--ink-muted)]">Med</span>
                      <span className="font-arabic text-base">{card.medial}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-[var(--ink-muted)]">Fin</span>
                      <span className="font-arabic text-base">{card.final}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-[var(--ink-muted)]">Join</span>
                      <span className="font-mono-data">{card.connectsLeft ? '↔' : '←'}</span>
                    </div>
                  </div>
                  <p className="text-xs text-[var(--ink-secondary)]">
                    <strong className="font-arabic text-sm">{card.exampleWord}</strong> ({card.exampleTranslit}) —{' '}
                    {card.exampleMeaning}
                  </p>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">{card.articulationTip}</p>
                </div>
              ))}
            </div>
          )}

          {/* Vocabulary Cards */}
          {currentSection.vocabIds && (
            <div className="grid sm:grid-cols-2 gap-3.5">
              {currentSection.vocabIds.map((vid) => {
                const v = getVocabById(vid);
                if (!v) return null;
                return (
                  <div
                    key={v.id}
                    className="rounded-xl border border-[var(--border)] bg-[var(--canvas)] p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span dir="rtl" className="text-xl font-bold text-[var(--ink)] font-arabic">
                          {v.word}
                        </span>
                        <AudioButton text={v.word} lang={ttsLang} />
                      </div>
                      <p className="mt-1 text-sm font-medium text-[var(--sky)]">{v.translation}</p>
                      <p className="text-xs text-[var(--ink-muted)] font-mono-data mt-0.5">
                        {v.pronunciation} {v.ipa ? `· ${v.ipa}` : ''}
                      </p>
                      <p className="mt-2 text-xs text-[var(--ink-secondary)]">
                        <span className="font-arabic text-sm">{v.exampleSentence}</span>
                        <br />
                        <span className="text-[var(--ink-muted)]">{v.exampleTranslation}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void saveVocabularyWord(v)}
                      className="inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-subtle)] cursor-pointer"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>{copy.common.save}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Grammar Box */}
          {currentSection.grammarPoint && (
            <div className="space-y-4">
              <div className="rounded-lg bg-[var(--surface-warm)] p-4">
                <p className="text-xs font-medium text-[var(--ink-muted)]">
                  {resolveLocalizedText(currentSection.grammarPoint.title, uiLang)}
                </p>
                <p className="mt-2 font-mono-data text-sm sm:text-base font-medium text-[var(--ink)]">
                  {currentSection.grammarPoint.rule}
                </p>
              </div>
              <div className="divide-y divide-[var(--border)] border border-[var(--border)] rounded-lg px-4">
                {currentSection.grammarPoint.examples.map((ex, i) => (
                  <div key={i} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <p dir="rtl" className="text-base font-semibold text-[var(--ink)] font-arabic">
                        {ex.target}
                      </p>
                      <p className="text-xs text-[var(--ink-muted)]">
                        {ex.transliteration ? `${ex.transliteration} · ` : ''}
                        {ex.native}
                      </p>
                    </div>
                    <AudioButton text={ex.target} lang={ttsLang} />
                  </div>
                ))}
              </div>
              {currentSection.grammarPoint.commonMistake && (
                <p className="text-xs text-[var(--warning)] bg-[var(--warning-soft)] p-3.5 rounded-lg">
                  <strong>{isAr ? 'تنبيه شائع: ' : 'Common mistake: '}</strong>
                  {resolveLocalizedText(currentSection.grammarPoint.commonMistake, uiLang)}
                </p>
              )}
            </div>
          )}

          {/* Examples */}
          {currentSection.examples && (
            <div className="divide-y divide-[var(--border)] border border-[var(--border)] rounded-lg px-4">
              {currentSection.examples.map((ex, i) => (
                <div key={i} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <InteractiveText
                      text={ex.target}
                      lang="ar"
                      showDiacritics={showTashkeel}
                      className="text-lg font-medium text-[var(--ink)]"
                    />
                    <p className="mt-1 text-xs text-[var(--ink-muted)]">
                      {ex.transliteration ? `${ex.transliteration} — ` : ''}
                      {ex.native}
                    </p>
                  </div>
                  <AudioButton text={ex.audioText ?? ex.target} lang={ttsLang} />
                </div>
              ))}
            </div>
          )}

          {/* Mini Reading Passage */}
          {currentSection.passage && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--canvas)] p-5 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-[var(--ink-muted)]">{copy.common.clickAnyWord}</p>
                <div className="flex gap-1.5">
                  <AudioButton
                    text={currentSection.passage.audioText ?? currentSection.passage.text}
                    lang={ttsLang}
                    label={copy.common.listen}
                  />
                  <button
                    type="button"
                    onClick={() => setShowTranslation((v) => !v)}
                    className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs font-medium text-[var(--ink-secondary)] cursor-pointer"
                  >
                    {showTranslation ? copy.common.hideTranslation : copy.common.showTranslation}
                  </button>
                </div>
              </div>
              <InteractiveText
                text={currentSection.passage.text}
                lang="ar"
                showDiacritics={showTashkeel}
                className="text-xl leading-loose text-[var(--ink)]"
              />
              {showTranslation && (
                <p className="pt-3 border-t border-[var(--border)] text-sm text-[var(--ink-secondary)]">
                  {currentSection.passage.translation}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Interactive Exercise */}
      {currentExercise && (
        <ExerciseCard
          exercise={currentExercise}
          uiLang={uiLang}
          showDiacritics={showTashkeel}
          savedAnswer={session.exerciseAnswers[currentExercise.id]}
          onAnswerSubmitted={handleAnswerSubmitted}
        />
      )}

      {/* Stage 6: Review Recap Step */}
      {currentStep.kind === 'review-recap' && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-7 space-y-5">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-7 h-7 text-[var(--sage)] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--ink)]">
                {isAr ? 'مراجعة سريعة قبل الإنهاء' : 'Review before finishing'}
              </h2>
              <p className="mt-1 text-sm text-[var(--ink-secondary)] leading-relaxed">
                {resolveLocalizedText(lesson.summary, uiLang)}
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-3 pt-2">
            <div className="rounded-lg bg-[var(--surface-subtle)] p-3.5">
              <p className="text-xs text-[var(--ink-muted)]">{isAr ? 'التمارين المُجاب عنها' : 'Exercises answered'}</p>
              <p className="font-mono-data text-xl font-bold text-[var(--ink)] mt-0.5">
                {answeredCount} / {exerciseIds.length}
              </p>
            </div>
            <div className="rounded-lg bg-[var(--surface-subtle)] p-3.5">
              <p className="text-xs text-[var(--ink-muted)]">{isAr ? 'النتيجة الحالية' : 'Current score'}</p>
              <p className="font-mono-data text-xl font-bold text-[var(--ink)] mt-0.5">{currentScore}%</p>
            </div>
            <div className="rounded-lg bg-[var(--surface-subtle)] p-3.5">
              <p className="text-xs text-[var(--ink-muted)]">{isAr ? 'الوقت الفعلي' : 'Active time'}</p>
              <p className="font-mono-data text-xl font-bold text-[var(--ink)] mt-0.5">
                {formatStudyDuration(elapsedSeconds, isAr)}
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border)] p-4 space-y-2">
            <p className="text-xs font-semibold text-[var(--ink)]">
              {isAr ? 'أهداف الدرس التي غطيتها' : 'Lesson objectives covered'}
            </p>
            <ul className="space-y-1.5 text-sm text-[var(--ink-secondary)]">
              {lesson.objectives.map((o, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[var(--sage)] shrink-0 mt-0.5" />
                  <span>{resolveLocalizedText(o, uiLang)}</span>
                </li>
              ))}
            </ul>
          </div>

          {answeredCount < exerciseIds.length && (
            <p className="text-xs text-[var(--warning)] bg-[var(--warning-soft)] rounded-lg px-3.5 py-2.5">
              {isAr
                ? `تبقّى ${exerciseIds.length - answeredCount} تمرين لم تُجب عنه بعد. يمكنك العودة من الشريط بالأعلى أو إكمال الدرس الآن.`
                : `${exerciseIds.length - answeredCount} exercise(s) are still unanswered. You can jump back using the stage bar above or finish now.`}
            </p>
          )}
        </div>
      )}

      {/* Navigation Footer */}
      <div className="flex items-center justify-between gap-4 pt-2">
        <button
          type="button"
          disabled={safeStepIdx === 0}
          onClick={() => goToStep(safeStepIdx - 1)}
          className="px-4 py-2.5 rounded-lg border border-[var(--border)] text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] disabled:opacity-40 cursor-pointer"
        >
          {copy.common.previous}
        </button>

        <button
          type="button"
          disabled={completing}
          onClick={handleNext}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[var(--accent)] text-white text-sm font-semibold hover:bg-[var(--accent-hover)] disabled:opacity-50 cursor-pointer"
        >
          <span>
            {safeStepIdx + 1 === totalSteps
              ? completing
                ? isAr ? 'جاري الحفظ…' : 'Saving…'
                : copy.common.finish
              : copy.common.next}
          </span>
          <ArrowRight className="w-4 h-4 rtl:rotate-180" />
        </button>
      </div>
    </div>
  );
};
