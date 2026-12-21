import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { getArabicLessons } from '../data';
import { BayanDatabase, db } from '../lib/database/db';
import { analyzeExerciseAttempts } from '../lib/lessons/analytics';
import { buildLessonFlow, getStageProgressSummary } from '../lib/lessons/flow';
import {
  buildPostLessonRecommendations,
  getDashboardLearningSummary,
  getLessonDerivedStatus,
  getLessonPrerequisites,
} from '../lib/lessons/recommendations';
import {
  buildWrongAnswerReason,
  evaluateTextAnswer,
  inferExerciseSkill,
  inferMistakeCategory,
} from '../lib/lessons/scoring';
import { ActiveStudyTimer } from '../lib/lessons/timer';
import { useAppStore } from '../stores/useAppStore';
import type { ExerciseAttemptRecord, LessonSession, UserProfile } from '../types';

const baseProfile: UserProfile = {
  id: 'default',
  name: 'Nadia',
  nativeLanguage: 'en',
  targetLanguage: 'ar',
  currentLevel: 'A0',
  dailyGoalMinutes: 15,
  interests: ['everyday'],
  onboardingCompleted: true,
  xp: 0,
  streakDays: 0,
  longestStreak: 0,
  lastActiveDate: '2026-12-21',
  createdAt: '2026-12-21T00:00:00.000Z',
  theme: 'light',
  showDiacritics: true,
  showTransliteration: true,
  ttsRate: 0.95,
};

describe('6-stage lesson flow builder', () => {
  it('maps real curriculum sections and exercises into ordered learning stages ending with review', () => {
    const lessons = getArabicLessons();
    const first = lessons.find((l) => l.id === 'ar-l1')!;
    const flow = buildLessonFlow(first);

    expect(flow.steps.length).toBeGreaterThanOrEqual(first.sections.length + first.exercises.length + 1);
    expect(flow.steps[flow.steps.length - 1].kind).toBe('review-recap');
    expect(flow.steps[flow.steps.length - 1].stageId).toBe('review');
    expect(flow.exerciseIds).toEqual(first.exercises.map((e) => e.id));

    const summary = getStageProgressSummary(flow, 0, [], []);
    expect(summary).toHaveLength(6);
    expect(summary[5].stageId).toBe('review');
    expect(summary[5].present).toBe(true);
  });
});

describe('Arabic scoring and diagnostics', () => {
  it('distinguishes exact tashkīl, normalized tashkīl, orthographic variants, and near-misses', () => {
    expect(evaluateTextAnswer('كِتَابٌ', ['كِتَابٌ']).matchKind).toBe('exact');
    expect(evaluateTextAnswer('كتاب', ['كِتَابٌ'])).toMatchObject({
      isCorrect: true,
      matchKind: 'normalized-tashkeel',
      diacriticWarning: false,
    });
    expect(evaluateTextAnswer('مدرسه', ['مَدْرَسَةٌ'])).toMatchObject({
      isCorrect: true,
      matchKind: 'variant',
    });
    expect(evaluateTextAnswer('كَتَابٌ', ['كِتَابٌ'], { preserveTashkeel: true })).toMatchObject({
      isCorrect: false,
      matchKind: 'diacritic-mismatch',
      diacriticWarning: true,
    });
    expect(evaluateTextAnswer('كتب', ['كِتَابٌ'])).toMatchObject({
      isCorrect: false,
      matchKind: 'near-miss',
    });
    expect(evaluateTextAnswer('...', ['كِتَابٌ'])).toMatchObject({
      isCorrect: false,
      matchKind: 'empty',
    });
  });

  it('infers skills, mistake categories, and specific wrong-option reasons', () => {
    const sampleExercise = {
      id: 'ex-diag',
      type: 'multiple-choice' as const,
      prompt: { en: 'Choose greeting', ar: 'اختر التحية' },
      options: [
        { id: 'a', text: 'مَرْحَبًا' },
        { id: 'b', text: 'شُكْرًا' },
      ],
      correctOptionId: 'a',
      wrongOptionReasons: {
        b: { en: 'Shukran means thank you, not hello.', ar: 'شكراً تعني الامتنان لا التحية.' },
      },
      explanation: { en: 'Marhaban means hello.', ar: 'مرحباً للتحية.' },
    };

    expect(inferExerciseSkill(sampleExercise)).toBe('vocabulary');
    expect(inferMistakeCategory(sampleExercise)).toBe('vocab-recognition');
    expect(buildWrongAnswerReason(sampleExercise, 'b', 'en')).toBe(
      'Shukran means thank you, not hello.'
    );
    expect(
      inferMistakeCategory(sampleExercise, { matchKind: 'diacritic-mismatch', diacriticWarning: true })
    ).toBe('diacritics-script');
  });
});

describe('ActiveStudyTimer', () => {
  it('pauses when inactive/hidden and ignores idle periods and sleep spikes', () => {
    const timer = new ActiveStudyTimer(10, 1000, 60_000);
    // Normal 4s active tick
    expect(timer.tick(5000)).toBe(14);
    // 1s from recordInteraction(1000), then 9s jump clamped to 5s = 6s total
    const t2 = new ActiveStudyTimer(0, 0, 60_000);
    t2.recordInteraction(1000);
    expect(t2.tick(10_000)).toBe(6);
    // Hidden/blurred tab accumulates 0s
    t2.setActive(false, 10_000);
    expect(t2.tick(25_000)).toBe(6);
    t2.setActive(true, 25_000);
    expect(t2.tick(28_000)).toBe(9);
    // Idle > 60s accumulates 0s
    expect(t2.tick(100_000)).toBe(9);
  });
});

describe('Mistake analytics (no false mastery claims)', () => {
  it('never marks a skill strong from 1 correct answer and groups repeated mistakes', () => {
    const singleAttempt: ExerciseAttemptRecord[] = [
      {
        lessonId: 'ar-l1',
        attemptNumber: 1,
        exerciseId: 'e1',
        exerciseType: 'listen-select',
        skill: 'listening',
        isCorrect: true,
        submittedAnswer: 'a',
        timestamp: '2026-12-21T00:00:00.000Z',
      },
    ];
    const single = analyzeExerciseAttempts(singleAttempt);
    expect(single.skills[0].status).toBe('insufficient-data');
    expect(single.hasSufficientData).toBe(false);

    const manyAttempts: ExerciseAttemptRecord[] = [
      ...singleAttempt,
      {
        lessonId: 'ar-l1',
        attemptNumber: 1,
        exerciseId: 'e2',
        exerciseType: 'listen-select',
        skill: 'listening',
        isCorrect: false,
        submittedAnswer: 'b',
        mistakeCategory: 'listening-comprehension',
        timestamp: '2026-12-21T00:01:00.000Z',
      },
      {
        lessonId: 'ar-l2',
        attemptNumber: 1,
        exerciseId: 'e3',
        exerciseType: 'listen-write',
        skill: 'listening',
        isCorrect: false,
        submittedAnswer: 'c',
        mistakeCategory: 'listening-comprehension',
        timestamp: '2026-12-21T00:02:00.000Z',
      },
    ];
    const multi = analyzeExerciseAttempts(manyAttempts);
    expect(multi.skills[0].status).toBe('needs-practice');
    expect(multi.weakestSkill?.skill).toBe('listening');
    expect(multi.topMistakeCategory?.category).toBe('listening-comprehension');
    expect(multi.topMistakeCategory?.count).toBe(2);
    expect(multi.topMistakeCategory?.affectedLessonIds).toEqual(['ar-l1', 'ar-l2']);
  });
});

describe('Prerequisites, derived statuses, and explainable recommendations', () => {
  it('distinguishes not-started, in-progress, completed, needs-review, and locked states consistently', () => {
    const lessons = getArabicLessons();
    const l1 = lessons.find((l) => l.id === 'ar-l1')!;
    const l2 = lessons.find((l) => l.id === 'ar-l2')!;
    const l3 = lessons.find((l) => l.id === 'ar-l3')!;

    expect(getLessonPrerequisites(l1, lessons)).toEqual([]);
    expect(getLessonPrerequisites(l2, lessons)).toEqual(['ar-l1']);

    const locked = getLessonDerivedStatus(l2, {}, {}, baseProfile, lessons, 'en');
    expect(locked.status).toBe('locked');
    expect(locked.missingPrerequisiteIds).toEqual(['ar-l1']);

    // Higher placement level satisfies earlier prerequisite automatically
    const higherLevelStatus = getLessonDerivedStatus(
      l2,
      {},
      {},
      { ...baseProfile, currentLevel: 'A2' },
      lessons,
      'en'
    );
    expect(higherLevelStatus.status).toBe('not-started');

    const inProgSession: LessonSession = {
      lessonId: l1.id,
      currentStepIndex: 2,
      completedSectionIds: ['s1'],
      exerciseAnswers: {},
      exerciseResults: {},
      startedAt: '2026-12-21T00:00:00.000Z',
      lastActivityAt: '2026-12-21T00:02:00.000Z',
      timeSpentSeconds: 90,
      completionStatus: 'in-progress',
      currentAttempt: 1,
    };

    const summary = getDashboardLearningSummary({
      lessons,
      lessonProgress: {
        [l3.id]: {
          lessonId: l3.id,
          completed: true,
          bestScore: 55,
          lastScore: 55,
          attempts: 1,
          timeSpentSeconds: 180,
          needsReview: true,
        },
      },
      lessonSessions: { [l1.id]: inProgSession },
      exerciseAttempts: [],
      vocabulary: [],
      activityLogs: [],
      profile: baseProfile,
      uiLang: 'en',
    });

    expect(summary.statuses[l1.id].status).toBe('in-progress');
    expect(summary.statuses[l2.id].status).toBe('locked');
    expect(summary.statuses[l3.id].status).toBe('needs-review');
    expect(summary.currentUnfinishedLesson?.lesson.id).toBe(l1.id);
    expect(summary.continueLesson?.lesson.id).toBe(l1.id);
    expect(summary.recommendedNext?.kind).toBe('resume-lesson');

    const recs = buildPostLessonRecommendations({
      lesson: l1,
      score: 50,
      mistakeCategories: ['listening-comprehension'],
      mistakeExerciseCount: 2,
      lessonVocabIds: ['v1'],
      savedVocabulary: [],
      allLessons: lessons,
      uiLang: 'en',
    });
    expect(recs.some((r) => r.kind === 'retry-mistakes')).toBe(true);
    expect(recs.some((r) => r.kind === 'practice-listening')).toBe(true);
  });
});

describe('Store session persistence, safe restart, and idempotent XP completion', () => {
  beforeEach(async () => {
    await db.profile.clear();
    await db.lessonProgress.clear();
    await db.lessonSessions.clear();
    await db.exerciseAttempts.clear();
    await db.activityLogs.clear();
    await db.profile.put(baseProfile);
    useAppStore.setState({
      initialized: true,
      profile: baseProfile,
      lessonProgress: {},
      lessonSessions: {},
      exerciseAttempts: [],
      activityLogs: [],
    });
  });

  afterEach(async () => {
    const temp = new BayanDatabase(`noop_${Date.now()}`);
    await temp.delete();
  });

  it('persists session state, prevents duplicate XP on double-submit, and keeps best score across restarts', async () => {
    const store = useAppStore.getState();

    const session: LessonSession = {
      lessonId: 'ar-l1',
      currentStepIndex: 3,
      completedSectionIds: ['sec-intro'],
      exerciseAnswers: {
        ex1: {
          exerciseId: 'ex1',
          exerciseType: 'multiple-choice',
          selectedOptionId: 'a',
          isCorrect: true,
          firstAttemptCorrect: true,
          attempts: 1,
          submittedAt: '2026-12-21T00:05:00.000Z',
        },
      },
      exerciseResults: { ex1: true },
      startedAt: '2026-12-21T00:00:00.000Z',
      lastActivityAt: '2026-12-21T00:05:00.000Z',
      timeSpentSeconds: 120,
      completionStatus: 'in-progress',
      currentAttempt: 1,
      metadata: { activeAttemptId: 'ar-l1:a1:fixed' },
    };

    await store.upsertLessonSession(session);
    const persisted = await db.lessonSessions.get('ar-l1');
    expect(persisted?.currentStepIndex).toBe(3);
    expect(persisted?.exerciseAnswers.ex1?.selectedOptionId).toBe('a');

    // First completion awards full XP
    const first = await store.completeLessonSession({
      lessonId: 'ar-l1',
      title: 'Greeting People',
      score: 60,
      xpReward: 50,
      timeSpentSeconds: 120,
      attemptNumber: 1,
      attemptId: 'ar-l1:a1:fixed',
    });
    expect(first.xpAwarded).toBe(50);
    expect(first.duplicatePrevented).toBe(false);
    expect(first.needsReview).toBe(true);
    expect(useAppStore.getState().profile?.xp).toBe(50);

    // Re-submitting exact same attemptId awards 0 duplicate XP
    const dup = await store.completeLessonSession({
      lessonId: 'ar-l1',
      title: 'Greeting People',
      score: 60,
      xpReward: 50,
      timeSpentSeconds: 125,
      attemptNumber: 1,
      attemptId: 'ar-l1:a1:fixed',
    });
    expect(dup.xpAwarded).toBe(0);
    expect(dup.duplicatePrevented).toBe(true);
    expect(useAppStore.getState().profile?.xp).toBe(50);
    expect(useAppStore.getState().lessonProgress['ar-l1']?.attempts).toBe(1);

    // Intentional restart resets session while preserving bestScore (60)
    const restarted = await store.restartLessonSession('ar-l1');
    expect(restarted.currentAttempt).toBe(2);
    expect(restarted.currentStepIndex).toBe(0);
    expect(Object.keys(restarted.exerciseAnswers)).toHaveLength(0);
    expect(useAppStore.getState().lessonProgress['ar-l1']?.bestScore).toBe(60);

    // Restart with higher score awards bounded improvement bonus only
    const improved = await store.completeLessonSession({
      lessonId: 'ar-l1',
      title: 'Greeting People',
      score: 100,
      xpReward: 50,
      timeSpentSeconds: 95,
      attemptNumber: 2,
      attemptId: restarted.metadata!.activeAttemptId!,
    });
    expect(improved.isRestartImprovement).toBe(true);
    expect(improved.xpAwarded).toBe(10); // min(15, round((100 - 60) * 0.25)) = 10
    expect(improved.bestScore).toBe(100);
    expect(improved.needsReview).toBe(false);
    expect(useAppStore.getState().profile?.xp).toBe(60);
  });
});
