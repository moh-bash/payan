import { describe, expect, it } from 'vitest';
import { ARABIC_ALPHABET, getArabicLessons, getLessonById } from '../data';
import { ARABIC_LEVEL_ORDER, LEVEL_INDEX } from '../data/curriculum/levels';
import {
  ALL_CURRICULUM_SKILL_IDS,
  mapExerciseTypeToCurriculumSkills,
  mapLegacySkillToCurriculumSkill,
} from '../data/curriculum/skills';
import { getLocalizedValue } from '../lib/curriculum/localize';
import { detectCircularDependencies } from '../lib/curriculum/prerequisites';
import {
  computeSkillPerformance,
  getIntelligentPathRecommendations,
} from '../lib/curriculum/recommendations';
import {
  getAuthenticConversations,
  getCurriculumManifest,
  getCurriculumStats,
  getEnrichedLessonById,
  getEnrichedLessons,
  getLevels,
  getSuggestedPathOrder,
  getTeacherLessonPlan,
} from '../lib/curriculum/service';
import { validateCurriculum } from '../lib/curriculum/validator';
import { getDashboardLearningSummary, getLessonPrerequisites } from '../lib/lessons/recommendations';
import type { EnrichedLesson, ExerciseAttemptRecord, LessonProgress, UserProfile } from '../types';

const makeProfile = (level: UserProfile['currentLevel'] = 'A0'): UserProfile => ({
  id: 'default',
  name: 'Test Learner',
  nativeLanguage: 'en',
  targetLanguage: 'ar',
  currentLevel: level,
  dailyGoalMinutes: 15,
  interests: [],
  onboardingCompleted: true,
  xp: 0,
  streakDays: 0,
  longestStreak: 0,
  lastActiveDate: '2026-12-21',
  createdAt: new Date().toISOString(),
  theme: 'light',
  showDiacritics: true,
  showTransliteration: true,
  ttsRate: 1,
});

describe('Phase 2 Curriculum Architecture', () => {
  it('defines Arabic-adapted CEFR levels A0–C2 with B2–C2 honestly marked as planned', () => {
    const levels = getLevels();
    expect(levels.map((l) => l.code)).toEqual([...ARABIC_LEVEL_ORDER]);
    expect(levels.filter((l) => l.lifecycleStatus === 'planned').map((l) => l.code)).toEqual([
      'B2',
      'C1',
      'C2',
    ]);
    for (const lvl of levels.filter((l) => l.lifecycleStatus === 'planned')) {
      expect(lvl.unitIds).toHaveLength(0);
    }
  });

  it('covers all 28 Arabic letters across ar-l1 and ar-l2 including ز (Zāy)', () => {
    const l1 = getLessonById('ar-l1');
    const l2 = getLessonById('ar-l2');
    const s1 = l1?.sections.find((s) => s.kind === 'visual-alphabet')?.letters ?? [];
    const s2 = l2?.sections.find((s) => s.kind === 'visual-alphabet')?.letters ?? [];
    const combined = new Set([...s1, ...s2].map((l) => l.letter));
    expect(combined.size).toBe(ARABIC_ALPHABET.length);
    expect(combined.has('ز')).toBe(true);
  });

  it('defines the 9-skill taxonomy and clean exercise/legacy mappings', () => {
    expect(ALL_CURRICULUM_SKILL_IDS).toHaveLength(9);
    expect(mapExerciseTypeToCurriculumSkills('listen-select')).toContain('listening');
    expect(mapExerciseTypeToCurriculumSkills('conversation-completion')).toContain(
      'communication-interaction'
    );
    expect(mapLegacySkillToCurriculumSkill('script')).toBe('script-spelling');
    expect(mapLegacySkillToCurriculumSkill('syntax')).toBe('writing');
  });

  it('provides safe deterministic localization fallback for en, fr, es, ar', () => {
    expect(getLocalizedValue({ en: 'Hello', ar: 'مرحباً' }, 'fr')).toBe('Hello');
    expect(getLocalizedValue({ en: 'Hello', fr: 'Bonjour', ar: 'مرحباً' }, 'fr')).toBe('Bonjour');
    expect(getLocalizedValue({ en: 'Hello', es: 'Hola', ar: 'مرحباً' }, 'es')).toBe('Hola');
    expect(getLocalizedValue({ en: 'Hello', ar: 'مرحباً' }, 'ar')).toBe('مرحباً');
  });

  it('orders the suggested Arabic path monotonically by CEFR level (A0 → A1 → A2 → B1)', () => {
    const ordered = getSuggestedPathOrder();
    expect(ordered.length).toBe(21);
    for (let i = 1; i < ordered.length; i += 1) {
      expect(LEVEL_INDEX[ordered[i].level]).toBeGreaterThanOrEqual(
        LEVEL_INDEX[ordered[i - 1].level]
      );
    }
  });

  it('passes automated curriculum validator with zero errors and exposes honest stats', () => {
    const report = validateCurriculum();
    expect(report.valid).toBe(true);
    expect(report.errorCount).toBe(0);
    expect(report.checkedCounts.lessons).toBe(21);
    expect(report.checkedCounts.units).toBe(20);
    expect(report.checkedCounts.conversations).toBe(3);

    const stats = getCurriculumStats();
    expect(stats.activeLevels).toBe(4);
    expect(stats.plannedLevels).toBe(3);
    expect(stats.completeLessons).toBe(6);
    expect(stats.compactLessons).toBe(15);

    const manifest = getCurriculumManifest();
    expect(manifest.targetLanguage).toBe('ar');
  });

  it('keeps teacher plans separate and attaches authentic conversation metadata with variety/register', () => {
    const plan = getTeacherLessonPlan('ar-l1');
    expect(plan).toBeDefined();
    expect(plan!.recommendedDurationMinutes).toBeGreaterThan(0);
    expect(plan!.classroomActivities.length).toBeGreaterThan(0);

    const convs = getAuthenticConversations({ variety: 'msa-simplified' });
    expect(convs.length).toBeGreaterThan(0);
    for (const c of convs) {
      expect(['msa', 'msa-simplified']).toContain(c.variety);
      expect(c.register).toBeTruthy();
    }
  });

  it('detects synthetic circular dependencies and flags invalid fixtures in validator', () => {
    const cycles = detectCircularDependencies([
      { id: 'a', level: 'A0', prerequisites: ['b'] },
      { id: 'b', level: 'A0', prerequisites: ['a'] },
    ]);
    expect(cycles.length).toBeGreaterThan(0);

    const base = getEnrichedLessonById('ar-l1')!;
    const badLesson: EnrichedLesson = {
      ...base,
      id: 'bad-1',
      unitId: 'missing-unit',
      prerequisites: ['bad-1', 'non-existent'],
      structuredObjectives: [],
      sections: [
        {
          ...base.sections[0],
          id: 'empty-sec',
          body: { en: '', ar: '' },
          vocabIds: undefined,
          letters: undefined,
          examples: undefined,
          passage: undefined,
          grammarPoint: undefined,
        },
        {
          ...base.sections[0],
          id: 'bad-vocab-sec',
          body: { en: 'Sample text', ar: 'نص تجريبي' },
          vocabIds: ['missing-vocab'],
          letters: undefined,
          examples: undefined,
          passage: undefined,
          grammarPoint: undefined,
        },
      ],
      teacherPlan: {
        ...base.teacherPlan,
        teacherObjectives: [],
      },
    };
    const dupLesson: EnrichedLesson = { ...base };

    const report = validateCurriculum({
      lessons: [base, dupLesson, badLesson],
    });
    expect(report.valid).toBe(false);
    const codes = new Set(report.issues.map((i) => i.code));
    expect(codes.has('DUPLICATE_ID')).toBe(true);
    expect(codes.has('BROKEN_REFERENCE')).toBe(true);
    expect(codes.has('MISSING_OBJECTIVE')).toBe(true);
    expect(codes.has('INVALID_PREREQUISITE')).toBe(true);
    expect(codes.has('EMPTY_SECTION')).toBe(true);
    expect(codes.has('MISSING_VOCAB_REFERENCE')).toBe(true);
    expect(codes.has('INCOMPLETE_TEACHER_PLAN')).toBe(true);
  });

  it('produces explainable recommendations and never claims mastery from a single attempt', () => {
    const oneAttempt: ExerciseAttemptRecord[] = [
      {
        lessonId: 'ar-l1',
        attemptNumber: 1,
        exerciseId: 'ex-1',
        exerciseType: 'listen-select',
        skill: 'listening',
        submittedAnswer: 'ب',
        isCorrect: true,
        mistakeCategory: 'listening-comprehension',
        timestamp: new Date().toISOString(),
      },
    ];
    const perf = computeSkillPerformance(oneAttempt);
    expect(perf.listening.attempts).toBe(1);
    expect(perf.listening.hasSufficientEvidence).toBe(false);

    const repeatedMisses: ExerciseAttemptRecord[] = [
      { ...oneAttempt[0], isCorrect: false, exerciseId: 'ex-2' },
      { ...oneAttempt[0], isCorrect: false, exerciseId: 'ex-3' },
    ];
    const recs = getIntelligentPathRecommendations({
      profile: makeProfile('A0'),
      lessonProgress: {
        'ar-l1': {
          lessonId: 'ar-l1',
          completed: true,
          attempts: 1,
          bestScore: 90,
          lastScore: 90,
          lastCompletedAt: new Date().toISOString(),
        } as LessonProgress,
      },
      lessonSessions: {},
      exerciseAttempts: repeatedMisses,
      vocabulary: [],
      uiLang: 'en',
    });
    expect(recs.some((r) => r.kind === 'reinforce-skill')).toBe(true);
    expect(recs.some((r) => r.params?.lessonId === 'ar-l2')).toBe(true);
  });

  it('keeps Phase 1 Dashboard summary synced with Phase 2 explicit prerequisites', () => {
    const lessons = getArabicLessons();
    const l3 = getLessonById('ar-l3')!;
    const bk1 = getLessonById('bk1-l1')!;
    expect(getLessonPrerequisites(l3, lessons)).toEqual(['ar-l2']);
    expect(getLessonPrerequisites(bk1, lessons)).toEqual(['ar-l2']);

    const summary = getDashboardLearningSummary({
      lessons,
      lessonProgress: {},
      lessonSessions: {},
      exerciseAttempts: [],
      vocabulary: [],
      activityLogs: [],
      profile: makeProfile('A0'),
      uiLang: 'en',
    });
    expect(summary.totalLessons).toBe(getEnrichedLessons().length);
    expect(summary.statuses['ar-l1'].status).toBe('not-started');
    expect(summary.statuses['ar-l2'].status).toBe('locked');
  });
});
