import { create } from 'zustand';
import {
  db,
  isQuotaExceededError,
  type BookmarkRecord,
  type ConversationHistoryRecord,
  type ListeningHistoryRecord,
  type ReadingHistoryRecord,
} from '../lib/database/db';
import { calculateNextReview, type ReviewQuality } from '../lib/spaced-repetition/sm2';
import { formatLocalDate, normalizeForMatch } from '../lib/utilities/tokenize';
import { toAssessmentHistoryRecord } from '../lib/assessment/ongoing';
import {
  TARGET_LANGUAGE,
  type ActivityLog,
  type AIProviderConfig,
  type AssessmentHistoryRecord,
  type AssessmentResult,
  type ExerciseAttemptRecord,
  type GeneratedAIItem,
  type LegacyArchiveRecord,
  type LessonProgress,
  type LessonSession,
  type LevelCode,
  type RouteId,
  type ScenarioProgressRecordData,
  type ScenarioProgressStatus,
  type ThemeMode,
  type TranslationProviderConfig,
  type UILanguage,
  type UserProfile,
  type VocabItem,
  type VocabPracticeActivityType,
} from '../types';
import { normalizeVocabEntry } from '../lib/vocabulary/service';

export interface CompleteLessonInput {
  lessonId: string;
  title: string;
  score: number;
  xpReward: number;
  timeSpentSeconds: number;
  attemptNumber: number;
  attemptId: string;
  mistakeExerciseIds?: string[];
  reviewThreshold?: number;
}

export interface CompleteLessonResult {
  xpAwarded: number;
  duplicatePrevented: boolean;
  isFirstCompletion: boolean;
  isRestartImprovement: boolean;
  bestScore: number;
  previousBestScore: number;
  needsReview: boolean;
  progress: LessonProgress;
  session?: LessonSession;
}

// Per-lesson promise chain so incremental session writes never race or overwrite newer state
const sessionWriteQueue = new Map<string, Promise<void>>();
function enqueueSessionWrite(lessonId: string, task: () => Promise<void>): Promise<void> {
  const prev = sessionWriteQueue.get(lessonId) ?? Promise.resolve();
  const next = prev.then(task, task);
  sessionWriteQueue.set(lessonId, next);
  return next;
}

function createAttemptId(lessonId: string, attemptNumber: number): string {
  return `${lessonId}:a${attemptNumber}:${Date.now().toString(36)}`;
}

const DEFAULT_AI_CONFIG: AIProviderConfig = {
  enabled: true,
  provider: 'gemini',
  endpoint: '',
  model: 'gemini-helium',
  persistLocally: false,
};

const DEFAULT_TRANSLATION_CONFIG: TranslationProviderConfig = {
  provider: 'local-only',
  libreTranslateEndpoint: 'https://libretranslate.com/translate',
};

function loadAIConfig(): AIProviderConfig {
  try {
    const raw = localStorage.getItem('bayan_ai_config');
    if (raw) {
      const parsed = { ...DEFAULT_AI_CONFIG, ...JSON.parse(raw) } as AIProviderConfig;
      if (parsed.provider === 'gemini' && (!parsed.model || parsed.model === 'gemini-2.0-flash')) {
        parsed.model = 'gemini-helium';
      }
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_AI_CONFIG;
}

function loadTranslationConfig(): TranslationProviderConfig {
  try {
    const raw = localStorage.getItem('bayan_translation_config');
    if (raw) return { ...DEFAULT_TRANSLATION_CONFIG, ...JSON.parse(raw) };
  } catch {
    // ignore storage errors
  }
  return DEFAULT_TRANSLATION_CONFIG;
}

export function getSavedAIApiKey(persistLocally: boolean): string {
  try {
    const session = sessionStorage.getItem('bayan_ai_key');
    if (session) return session;
    if (persistLocally) {
      return localStorage.getItem('bayan_ai_key_persisted') ?? '';
    }
  } catch {
    // ignore
  }
  return '';
}

export function saveAIApiKey(key: string, persistLocally: boolean): void {
  try {
    if (!key) {
      sessionStorage.removeItem('bayan_ai_key');
      localStorage.removeItem('bayan_ai_key_persisted');
      return;
    }
    sessionStorage.setItem('bayan_ai_key', key);
    if (persistLocally) {
      localStorage.setItem('bayan_ai_key_persisted', key);
    } else {
      localStorage.removeItem('bayan_ai_key_persisted');
    }
  } catch {
    // ignore
  }
}

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'info' | 'success' | 'warning' | 'error';
}

interface AppState {
  initialized: boolean;
  route: RouteId;
  activeLessonId: string | null;
  activeReadingId: string | null;
  activeListeningId: string | null;
  activeConversationId: string | null;
  profile: UserProfile | null;
  lessonProgress: Record<string, LessonProgress>;
  lessonSessions: Record<string, LessonSession>;
  exerciseAttempts: ExerciseAttemptRecord[];
  assessmentHistory: AssessmentHistoryRecord[];
  vocabulary: VocabItem[];
  activityLogs: ActivityLog[];
  bookmarks: BookmarkRecord[];
  readingHistory: Record<string, ReadingHistoryRecord>;
  listeningHistory: Record<string, ListeningHistoryRecord>;
  conversationHistory: Record<string, ConversationHistoryRecord>;
  aiContent: GeneratedAIItem[];
  legacyArchive: LegacyArchiveRecord[];
  aiConfig: AIProviderConfig;
  translationConfig: TranslationProviderConfig;
  toasts: ToastMessage[];

  init: () => Promise<void>;
  navigate: (
    route: RouteId,
    params?: { lessonId?: string; readingId?: string; listeningId?: string; conversationId?: string }
  ) => void;
  pushToast: (message: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;

  createOrUpdateProfile: (partial: Partial<UserProfile>) => Promise<void>;
  completeOnboarding: (data: {
    name: string;
    nativeLanguage: UILanguage;
    currentLevel: LevelCode;
    dailyGoalMinutes: number;
    interests: string[];
  }) => Promise<void>;
  setInterfaceLanguage: (lang: UILanguage) => Promise<void>;
  toggleTheme: () => Promise<void>;

  upsertLessonSession: (session: LessonSession) => Promise<void>;
  recordExerciseAttempt: (attempt: Omit<ExerciseAttemptRecord, 'id'>) => Promise<ExerciseAttemptRecord>;
  completeLessonSession: (input: CompleteLessonInput) => Promise<CompleteLessonResult>;
  restartLessonSession: (lessonId: string) => Promise<LessonSession>;
  unlockLessonOverride: (lessonId: string) => Promise<void>;
  recordLessonCompletion: (lessonId: string, title: string, score: number, xpReward: number, minutesSpent: number) => Promise<void>;
  saveVocabularyWord: (item: Omit<VocabItem, 'status' | 'interval' | 'easeFactor' | 'repetitions' | 'correctCount' | 'incorrectCount' | 'nextReviewDate' | 'createdAt'>) => Promise<void>;
  toggleFavoriteWord: (wordId: string) => Promise<void>;
  deleteVocabularyWord: (wordId: string) => Promise<void>;
  reviewVocabularyWord: (wordId: string, quality: ReviewQuality, mode?: VocabPracticeActivityType | 'flashcard') => Promise<void>;

  toggleBookmark: (kind: BookmarkRecord['kind'], refId: string, title: string) => Promise<void>;
  recordReadingCompletion: (passageId: string, title: string, score: number) => Promise<void>;
  recordListeningCompletion: (trackId: string, title: string, score: number) => Promise<void>;
  recordConversationCompletion: (scenarioId: string, title: string, mode: 'guided' | 'free') => Promise<void>;
  updateScenarioProgress: (scenarioId: string, patch: Partial<ScenarioProgressRecordData>) => Promise<void>;
  recordScenarioCompletion: (
    scenarioId: string,
    title: string,
    summary: {
      status: ScenarioProgressStatus;
      activityScore?: number;
      comprehensionScore?: number;
      rolePlayCompleted?: boolean;
      difficultExpressions?: string[];
    }
  ) => Promise<void>;
  saveAssessmentResult: (result: AssessmentResult) => Promise<AssessmentHistoryRecord>;

  saveAIConfig: (config: AIProviderConfig) => void;
  saveTranslationConfig: (config: TranslationProviderConfig) => void;
  saveAIItem: (item: GeneratedAIItem) => Promise<void>;
  flagAIItem: (id: string, issue: string) => Promise<void>;
  deleteAIItem: (id: string) => Promise<void>;
  reloadFromDb: () => Promise<void>;
}

function applyDocumentPreferences(profile: UserProfile | null, fallbackTheme: ThemeMode) {
  if (typeof document === 'undefined') return;
  const theme = profile?.theme ?? fallbackTheme;
  if (theme === 'dark') {
    document.documentElement.classList.add('dark');
    document.documentElement.dataset.insTheme = 'dark';
  } else {
    document.documentElement.classList.remove('dark');
    document.documentElement.dataset.insTheme = 'light';
  }
  const uiLang: UILanguage = profile?.nativeLanguage ?? 'en';
  document.documentElement.lang = uiLang;
  document.documentElement.dir = uiLang === 'ar' ? 'rtl' : 'ltr';
}

function computeNextStreak(lastActiveDate: string, currentStreak: number, longestStreak: number) {
  const today = formatLocalDate();
  if (lastActiveDate === today) {
    return { lastActiveDate: today, streakDays: Math.max(1, currentStreak), longestStreak: Math.max(1, longestStreak) };
  }
  const yesterday = formatLocalDate(new Date(Date.now() - 86400000));
  if (lastActiveDate === yesterday) {
    const next = currentStreak + 1;
    return { lastActiveDate: today, streakDays: next, longestStreak: Math.max(longestStreak, next) };
  }
  return { lastActiveDate: today, streakDays: 1, longestStreak: Math.max(longestStreak, 1) };
}

export const useAppStore = create<AppState>((set, get) => ({
  initialized: false,
  route: 'landing',
  activeLessonId: null,
  activeReadingId: null,
  activeListeningId: null,
  activeConversationId: null,
  profile: null,
  lessonProgress: {},
  lessonSessions: {},
  exerciseAttempts: [],
  assessmentHistory: [],
  vocabulary: [],
  activityLogs: [],
  bookmarks: [],
  readingHistory: {},
  listeningHistory: {},
  conversationHistory: {},
  aiContent: [],
  legacyArchive: [],
  aiConfig: loadAIConfig(),
  translationConfig: loadTranslationConfig(),
  toasts: [],

  init: async () => {
    try {
      const savedTheme = (localStorage.getItem('bayan_theme') as ThemeMode | null) ?? 'light';
      const [
        profile,
        progressArr,
        sessionsArr,
        attemptsArr,
        vocabArr,
        logsArr,
        bookmarksArr,
        readingArr,
        listeningArr,
        convoArr,
        aiArr,
        archiveArr,
        assessmentArr,
      ] = await Promise.all([
        db.profile.get('default'),
        db.lessonProgress.toArray(),
        db.lessonSessions.toArray(),
        db.exerciseAttempts.orderBy('timestamp').reverse().limit(1000).toArray(),
        db.vocabulary.toArray(),
        db.activityLogs.orderBy('timestamp').reverse().limit(120).toArray(),
        db.bookmarks.toArray(),
        db.readingHistory.toArray(),
        db.listeningHistory.toArray(),
        db.conversationHistory.toArray(),
        db.aiContent.orderBy('createdAt').reverse().toArray(),
        db.legacyArchive.toArray(),
        db.assessmentHistory.orderBy('completedAt').reverse().limit(50).toArray(),
      ]);

      const lessonProgress: Record<string, LessonProgress> = {};
      for (const p of progressArr) lessonProgress[p.lessonId] = p;

      const lessonSessions: Record<string, LessonSession> = {};
      for (const s of sessionsArr) lessonSessions[s.lessonId] = s;

      const readingHistory: Record<string, ReadingHistoryRecord> = {};
      for (const r of readingArr) readingHistory[r.id] = r;

      const listeningHistory: Record<string, ListeningHistoryRecord> = {};
      for (const l of listeningArr) listeningHistory[l.id] = l;

      const conversationHistory: Record<string, ConversationHistoryRecord> = {};
      for (const c of convoArr) conversationHistory[c.id] = c;

      applyDocumentPreferences(profile ?? null, savedTheme);

      set({
        initialized: true,
        profile: profile ?? null,
        route: profile?.onboardingCompleted ? 'dashboard' : 'landing',
        lessonProgress,
        lessonSessions,
        exerciseAttempts: attemptsArr,
        vocabulary: vocabArr,
        activityLogs: logsArr,
        bookmarks: bookmarksArr,
        readingHistory,
        listeningHistory,
        conversationHistory,
        aiContent: aiArr,
        legacyArchive: archiveArr,
        assessmentHistory: assessmentArr,
      });
    } catch (err) {
      set({ initialized: true });
      get().pushToast(
        isQuotaExceededError(err)
          ? 'Local storage quota exceeded. Export a backup and free space in Settings.'
          : 'Could not open local browser storage. Some progress may not persist.',
        'error'
      );
    }
  },

  reloadFromDb: async () => {
    set({
      initialized: false,
      activeLessonId: null,
      activeReadingId: null,
      activeListeningId: null,
      activeConversationId: null,
    });
    await get().init();
  },

  navigate: (route, params) => {
    set({
      route,
      activeLessonId: params?.lessonId !== undefined ? params.lessonId : route === 'lesson' ? get().activeLessonId : null,
      activeReadingId: params?.readingId !== undefined ? params.readingId : route === 'reading' ? get().activeReadingId : null,
      activeListeningId: params?.listeningId !== undefined ? params.listeningId : route === 'listening' ? get().activeListeningId : null,
      activeConversationId:
        params?.conversationId !== undefined
          ? params.conversationId
          : route === 'conversations'
            ? get().activeConversationId
            : null,
    });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  },

  pushToast: (message, tone = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((s) => ({ toasts: [...s.toasts.slice(-3), { id, message, tone }] }));
    setTimeout(() => {
      get().dismissToast(id);
    }, 3600);
  },

  dismissToast: (id) => {
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
  },

  createOrUpdateProfile: async (partial) => {
    const existing = get().profile;
    const savedTheme = (localStorage.getItem('bayan_theme') as ThemeMode | null) ?? 'light';
    const next: UserProfile = {
      id: 'default',
      name: existing?.name ?? 'Learner',
      nativeLanguage: existing?.nativeLanguage ?? 'en',
      targetLanguage: TARGET_LANGUAGE,
      currentLevel: existing?.currentLevel ?? 'A0',
      dailyGoalMinutes: existing?.dailyGoalMinutes ?? 15,
      interests: existing?.interests ?? ['everyday', 'travel'],
      onboardingCompleted: existing?.onboardingCompleted ?? false,
      xp: existing?.xp ?? 0,
      streakDays: existing?.streakDays ?? 0,
      longestStreak: existing?.longestStreak ?? 0,
      lastActiveDate: existing?.lastActiveDate ?? '',
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      theme: existing?.theme ?? savedTheme,
      showDiacritics: existing?.showDiacritics ?? true,
      showTransliteration: existing?.showTransliteration ?? true,
      preferredTtsVoiceAr: existing?.preferredTtsVoiceAr,
      ttsRate: existing?.ttsRate ?? 0.95,
      ...partial,
    };
    await db.profile.put(next);
    localStorage.setItem('bayan_theme', next.theme);
    applyDocumentPreferences(next, next.theme);
    set({ profile: next });
  },

  completeOnboarding: async (data) => {
    const today = formatLocalDate();
    const savedTheme = (localStorage.getItem('bayan_theme') as ThemeMode | null) ?? 'light';
    const defaultName =
      data.nativeLanguage === 'ar'
        ? 'متعلم'
        : data.nativeLanguage === 'fr'
          ? 'Apprenant'
          : data.nativeLanguage === 'es'
            ? 'Estudiante'
            : 'Learner';
    const profile: UserProfile = {
      id: 'default',
      name: data.name.trim() || defaultName,
      nativeLanguage: data.nativeLanguage,
      targetLanguage: TARGET_LANGUAGE,
      currentLevel: data.currentLevel,
      dailyGoalMinutes: data.dailyGoalMinutes,
      interests: data.interests,
      onboardingCompleted: true,
      xp: get().profile?.xp ?? 0,
      streakDays: get().profile?.streakDays ?? 0,
      longestStreak: get().profile?.longestStreak ?? 0,
      lastActiveDate: get().profile?.lastActiveDate || today,
      createdAt: get().profile?.createdAt ?? new Date().toISOString(),
      theme: get().profile?.theme ?? savedTheme,
      showDiacritics: true,
      showTransliteration: true,
      ttsRate: 0.95,
    };
    await db.profile.put(profile);
    applyDocumentPreferences(profile, profile.theme);
    set({ profile, route: 'dashboard' });
  },

  setInterfaceLanguage: async (lang) => {
    await get().createOrUpdateProfile({ nativeLanguage: lang });
    const message =
      lang === 'ar'
        ? 'تم تحديث لغة الواجهة إلى العربية.'
        : lang === 'fr'
          ? 'Langue de l’interface mise à jour : Français.'
          : lang === 'es'
            ? 'Idioma de la interfaz actualizado: Español.'
            : 'Interface language updated to English.';
    get().pushToast(message, 'info');
  },

  toggleTheme: async () => {
    const current = get().profile?.theme ?? ((localStorage.getItem('bayan_theme') as ThemeMode | null) ?? 'light');
    const next: ThemeMode = current === 'light' ? 'dark' : 'light';
    localStorage.setItem('bayan_theme', next);
    if (get().profile) {
      await get().createOrUpdateProfile({ theme: next });
    } else {
      applyDocumentPreferences(null, next);
    }
  },

  upsertLessonSession: async (session) => {
    set((s) => ({
      lessonSessions: { ...s.lessonSessions, [session.lessonId]: session },
    }));
    await enqueueSessionWrite(session.lessonId, async () => {
      try {
        await db.lessonSessions.put(session);
      } catch (err) {
        if (isQuotaExceededError(err)) {
          get().pushToast('Storage quota exceeded. Could not persist lesson session.', 'error');
        }
      }
    });
  },

  recordExerciseAttempt: async (attempt) => {
    let saved: ExerciseAttemptRecord = { ...attempt };
    try {
      const id = await db.exerciseAttempts.add(attempt);
      saved = { ...attempt, id };
      set((s) => ({
        exerciseAttempts: [saved, ...s.exerciseAttempts].slice(0, 1000),
      }));
    } catch (err) {
      if (isQuotaExceededError(err)) {
        get().pushToast('Storage quota exceeded. Exercise attempt could not be saved.', 'error');
      }
    }
    return saved;
  },

  completeLessonSession: async (input) => {
    const threshold = input.reviewThreshold ?? 70;
    const boundedScore = Math.max(0, Math.min(100, Math.round(input.score)));
    const nowIso = new Date().toISOString();
    const safeSeconds = Math.max(0, Math.round(input.timeSpentSeconds));

    let result: CompleteLessonResult = {
      xpAwarded: 0,
      duplicatePrevented: false,
      isFirstCompletion: false,
      isRestartImprovement: false,
      bestScore: boundedScore,
      previousBestScore: 0,
      needsReview: boundedScore < threshold,
      progress: get().lessonProgress[input.lessonId] ?? {
        lessonId: input.lessonId,
        completed: true,
        bestScore: boundedScore,
        attempts: 1,
        timeSpentSeconds: safeSeconds,
      },
    };

    try {
      await enqueueSessionWrite(input.lessonId, async () => {
        let savedLog: ActivityLog | null = null;
        let nextProfile: UserProfile | null = null;
        let nextProg: LessonProgress | null = null;
        let nextSession: LessonSession | undefined;

        await db.transaction(
          'rw',
          [db.lessonProgress, db.lessonSessions, db.activityLogs, db.profile],
          async () => {
            const prev = await db.lessonProgress.get(input.lessonId);
            const prevSession = await db.lessonSessions.get(input.lessonId);
            const rewardedIds = prev?.rewardedAttemptIds ?? [];
            const alreadyRewarded = rewardedIds.includes(input.attemptId);
            const isFirstCompletion = !prev?.completed;
            const previousBestScore = prev?.bestScore ?? 0;

            let xpAwarded = 0;
            let isRestartImprovement = false;
            if (!alreadyRewarded) {
              if (isFirstCompletion) {
                xpAwarded = input.xpReward;
              } else if (boundedScore > previousBestScore) {
                // Only award a small improvement bonus on intentional restarts that beat previous best
                xpAwarded = Math.min(15, Math.max(1, Math.round((boundedScore - previousBestScore) * 0.25)));
                isRestartImprovement = true;
              }
            }

            const needsReview = boundedScore < threshold;
            const nextBestScore = Math.max(previousBestScore, boundedScore);
            const nextRewardedIds = alreadyRewarded
              ? rewardedIds
              : [...rewardedIds, input.attemptId];

            const prevCompletedAttempt = prevSession?.lastCompletedAttempt ?? 0;
            const attemptAlreadyCounted = alreadyRewarded || prevCompletedAttempt === input.attemptNumber;

            nextProg = {
              lessonId: input.lessonId,
              completed: true,
              bestScore: nextBestScore,
              lastScore: boundedScore,
              attempts: attemptAlreadyCounted ? Math.max(1, prev?.attempts ?? 1) : (prev?.attempts ?? 0) + 1,
              lastCompletedAt: alreadyRewarded ? prev?.lastCompletedAt ?? nowIso : nowIso,
              lastAttemptAt: nowIso,
              timeSpentSeconds: attemptAlreadyCounted
                ? Math.max(prev?.timeSpentSeconds ?? 0, safeSeconds)
                : (prev?.timeSpentSeconds ?? 0) + safeSeconds,
              needsReview,
              xpAwardedTotal: (prev?.xpAwardedTotal ?? 0) + xpAwarded,
              rewardedAttemptIds: nextRewardedIds,
            };

            await db.lessonProgress.put(nextProg);

            if (prevSession) {
              nextSession = {
                ...prevSession,
                completionStatus: needsReview ? 'needs-review' : 'completed',
                lastCompletedAttempt: Math.max(prevSession.lastCompletedAttempt ?? 0, input.attemptNumber),
                lastActivityAt: nowIso,
                timeSpentSeconds: Math.max(prevSession.timeSpentSeconds, safeSeconds),
                mistakeExerciseIds: input.mistakeExerciseIds ?? prevSession.mistakeExerciseIds ?? [],
                metadata: {
                  ...prevSession.metadata,
                  activeAttemptId: input.attemptId,
                  lastStageId: 'review',
                },
              };
              await db.lessonSessions.put(nextSession);
            }

            if (!alreadyRewarded) {
              const log: ActivityLog = {
                date: formatLocalDate(),
                timestamp: nowIso,
                kind: 'lesson',
                title: input.title,
                xpEarned: xpAwarded,
                minutesSpent: safeSeconds > 0 ? Math.max(1, Math.round(safeSeconds / 60)) : 1,
                score: boundedScore,
              };
              const id = await db.activityLogs.add(log);
              savedLog = { ...log, id };

              const profile = await db.profile.get('default');
              if (profile) {
                const streak = computeNextStreak(profile.lastActiveDate, profile.streakDays, profile.longestStreak);
                nextProfile = { ...profile, xp: profile.xp + xpAwarded, ...streak };
                await db.profile.put(nextProfile);
              }
            }

            result = {
              xpAwarded,
              duplicatePrevented: alreadyRewarded,
              isFirstCompletion,
              isRestartImprovement,
              bestScore: nextBestScore,
              previousBestScore,
              needsReview,
              progress: nextProg,
              session: nextSession,
            };
          }
        );

        set((s) => ({
          lessonProgress: nextProg ? { ...s.lessonProgress, [input.lessonId]: nextProg } : s.lessonProgress,
          lessonSessions: nextSession ? { ...s.lessonSessions, [input.lessonId]: nextSession } : s.lessonSessions,
          activityLogs: savedLog ? [savedLog, ...s.activityLogs].slice(0, 120) : s.activityLogs,
          profile: nextProfile ?? s.profile,
        }));
      });
    } catch (err) {
      get().pushToast(
        isQuotaExceededError(err)
          ? 'Storage quota exceeded. Could not save lesson progress.'
          : 'Failed to save lesson progress locally.',
        'error'
      );
    }

    return result;
  },

  restartLessonSession: async (lessonId) => {
    const existing = get().lessonSessions[lessonId];
    const nextAttempt = (existing?.currentAttempt ?? 0) + 1;
    const nowIso = new Date().toISOString();
    const fresh: LessonSession = {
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
      currentAttempt: nextAttempt,
      lastCompletedAttempt: existing?.lastCompletedAttempt,
      mistakeExerciseIds: [],
      metadata: {
        showDiacritics: existing?.metadata?.showDiacritics ?? get().profile?.showDiacritics ?? true,
        showTransliteration:
          existing?.metadata?.showTransliteration ?? get().profile?.showTransliteration ?? true,
        activeAttemptId: createAttemptId(lessonId, nextAttempt),
        lastStageId: 'warmup',
        unlockedByOverride: existing?.metadata?.unlockedByOverride,
      },
    };
    await get().upsertLessonSession(fresh);
    return fresh;
  },

  unlockLessonOverride: async (lessonId) => {
    const existing = get().lessonSessions[lessonId];
    const nowIso = new Date().toISOString();
    const next: LessonSession = existing
      ? {
          ...existing,
          lastActivityAt: nowIso,
          metadata: { ...existing.metadata, unlockedByOverride: true },
        }
      : {
          lessonId,
          currentStepIndex: 0,
          completedSectionIds: [],
          exerciseAnswers: {},
          exerciseResults: {},
          latestResults: {},
          startedAt: nowIso,
          lastActivityAt: nowIso,
          timeSpentSeconds: 0,
          completionStatus: 'not-started',
          currentAttempt: 1,
          metadata: {
            showDiacritics: get().profile?.showDiacritics ?? true,
            showTransliteration: get().profile?.showTransliteration ?? true,
            activeAttemptId: createAttemptId(lessonId, 1),
            unlockedByOverride: true,
          },
        };
    await get().upsertLessonSession(next);
  },

  recordLessonCompletion: async (lessonId, title, score, xpReward, minutesSpent) => {
    const existingSession = get().lessonSessions[lessonId];
    const attemptNumber = existingSession?.currentAttempt ?? (get().lessonProgress[lessonId]?.attempts ?? 0) + 1;
    const attemptId =
      existingSession?.metadata?.activeAttemptId ?? createAttemptId(lessonId, attemptNumber);
    await get().completeLessonSession({
      lessonId,
      title,
      score,
      xpReward,
      timeSpentSeconds: Math.max(0, Math.round(minutesSpent * 60)),
      attemptNumber,
      attemptId,
    });
  },

  saveVocabularyWord: async (item) => {
    const incomingNorm = normalizeForMatch(item.word);
    const existing = get().vocabulary.find(
      (v) => v.id === item.id || normalizeForMatch(v.word) === incomingNorm
    );
    const uiLang = get().profile?.nativeLanguage ?? 'en';
    if (existing) {
      get().pushToast(
        uiLang === 'ar'
          ? 'الكلمة محفوظة بالفعل في مفرداتك.'
          : uiLang === 'fr'
            ? 'Ce mot est déjà dans votre vocabulaire.'
            : uiLang === 'es'
              ? 'Esta palabra ya está guardada en tu vocabulario.'
              : 'This word is already saved in your vocabulary.',
        'info'
      );
      return;
    }
    const { direction: _dropDir, ...cleanItem } = item;
    const baseItem: VocabItem = {
      ...cleanItem,
      targetLanguage: TARGET_LANGUAGE,
      favorite: item.favorite ?? false,
      status: 'new',
      interval: 0,
      easeFactor: 2.5,
      repetitions: 0,
      correctCount: 0,
      incorrectCount: 0,
      lapseCount: 0,
      recallConfidence: 0,
      reviewHistory: [],
      acquisitionStage: item.acquisitionStage ?? 'saved',
      encounterCount: (item.encounterCount ?? 0) + 1,
      nextReviewDate: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    const newItem = normalizeVocabEntry(baseItem);
    await db.vocabulary.put(newItem);
    set((s) => ({ vocabulary: [newItem, ...s.vocabulary] }));
    get().pushToast(
      uiLang === 'ar'
        ? `تم حفظ "${item.word}" في مفرداتك`
        : uiLang === 'fr'
          ? `« ${item.word} » enregistré dans votre vocabulaire`
          : uiLang === 'es'
            ? `"${item.word}" guardado en tu vocabulario`
            : `Saved "${item.word}" to your vocabulary`,
      'success'
    );
  },

  toggleFavoriteWord: async (wordId) => {
    const item = get().vocabulary.find((v) => v.id === wordId);
    if (!item) return;
    const updated: VocabItem = { ...item, favorite: !item.favorite };
    await db.vocabulary.put(updated);
    set((s) => ({
      vocabulary: s.vocabulary.map((v) => (v.id === wordId ? updated : v)),
    }));
  },

  deleteVocabularyWord: async (wordId) => {
    await db.vocabulary.delete(wordId);
    set((s) => ({
      vocabulary: s.vocabulary.filter((v) => v.id !== wordId),
    }));
  },

  reviewVocabularyWord: async (wordId, quality, mode = 'flashcard') => {
    const item = get().vocabulary.find((v) => v.id === wordId);
    if (!item) return;
    const patch = calculateNextReview(item, quality, { mode });
    const updated: VocabItem = { ...item, ...patch };

    const log: ActivityLog = {
      date: formatLocalDate(),
      timestamp: new Date().toISOString(),
      kind: 'review',
      title: updated.word,
      xpEarned: quality >= 3 ? 5 : 2,
      minutesSpent: 1,
    };

    try {
      let savedLog: ActivityLog = log;
      let nextProfile: UserProfile | null = null;
      await db.transaction('rw', [db.vocabulary, db.activityLogs, db.profile], async () => {
        await db.vocabulary.put(updated);
        const id = await db.activityLogs.add(log);
        savedLog = { ...log, id };
        const profile = await db.profile.get('default');
        if (profile) {
          const streak = computeNextStreak(profile.lastActiveDate, profile.streakDays, profile.longestStreak);
          nextProfile = { ...profile, xp: profile.xp + log.xpEarned, ...streak };
          await db.profile.put(nextProfile);
        }
      });

      set((s) => ({
        vocabulary: s.vocabulary.map((v) => (v.id === wordId ? updated : v)),
        activityLogs: [savedLog, ...s.activityLogs].slice(0, 120),
        profile: nextProfile ?? s.profile,
      }));
    } catch {
      get().pushToast('Failed to save review update locally.', 'error');
    }
  },

  toggleBookmark: async (kind, refId, title) => {
    const id = `${kind}:${refId}`;
    const existing = get().bookmarks.find((b) => b.id === id);
    if (existing) {
      await db.bookmarks.delete(id);
      set((s) => ({ bookmarks: s.bookmarks.filter((b) => b.id !== id) }));
    } else {
      const rec: BookmarkRecord = { id, kind, refId, title, createdAt: new Date().toISOString() };
      await db.bookmarks.put(rec);
      set((s) => ({ bookmarks: [rec, ...s.bookmarks] }));
    }
  },

  recordReadingCompletion: async (passageId, title, score) => {
    const boundedScore = Math.max(0, Math.min(100, Math.round(score)));
    const rec: ReadingHistoryRecord = {
      id: passageId,
      completed: true,
      score: boundedScore,
      lastReadAt: new Date().toISOString(),
    };
    const log: ActivityLog = {
      date: formatLocalDate(),
      timestamp: new Date().toISOString(),
      kind: 'reading',
      title,
      xpEarned: 25,
      minutesSpent: 5,
      score: boundedScore,
    };
    let savedLog: ActivityLog = log;
    let nextProfile: UserProfile | null = null;
    await db.transaction('rw', [db.readingHistory, db.activityLogs, db.profile], async () => {
      await db.readingHistory.put(rec);
      const id = await db.activityLogs.add(log);
      savedLog = { ...log, id };
      const profile = await db.profile.get('default');
      if (profile) {
        const streak = computeNextStreak(profile.lastActiveDate, profile.streakDays, profile.longestStreak);
        nextProfile = { ...profile, xp: profile.xp + 25, ...streak };
        await db.profile.put(nextProfile);
      }
    });
    set((s) => ({
      readingHistory: { ...s.readingHistory, [passageId]: rec },
      activityLogs: [savedLog, ...s.activityLogs].slice(0, 120),
      profile: nextProfile ?? s.profile,
    }));
  },

  recordListeningCompletion: async (trackId, title, score) => {
    const boundedScore = Math.max(0, Math.min(100, Math.round(score)));
    const rec: ListeningHistoryRecord = {
      id: trackId,
      completed: true,
      score: boundedScore,
      lastListenedAt: new Date().toISOString(),
    };
    const log: ActivityLog = {
      date: formatLocalDate(),
      timestamp: new Date().toISOString(),
      kind: 'listening',
      title,
      xpEarned: 20,
      minutesSpent: 4,
      score: boundedScore,
    };
    let savedLog: ActivityLog = log;
    let nextProfile: UserProfile | null = null;
    await db.transaction('rw', [db.listeningHistory, db.activityLogs, db.profile], async () => {
      await db.listeningHistory.put(rec);
      const id = await db.activityLogs.add(log);
      savedLog = { ...log, id };
      const profile = await db.profile.get('default');
      if (profile) {
        const streak = computeNextStreak(profile.lastActiveDate, profile.streakDays, profile.longestStreak);
        nextProfile = { ...profile, xp: profile.xp + 20, ...streak };
        await db.profile.put(nextProfile);
      }
    });
    set((s) => ({
      listeningHistory: { ...s.listeningHistory, [trackId]: rec },
      activityLogs: [savedLog, ...s.activityLogs].slice(0, 120),
      profile: nextProfile ?? s.profile,
    }));
  },

  recordConversationCompletion: async (scenarioId, title, mode) => {
    const rec: ConversationHistoryRecord = {
      id: scenarioId,
      completed: true,
      mode,
      lastPracticedAt: new Date().toISOString(),
    };
    const log: ActivityLog = {
      date: formatLocalDate(),
      timestamp: new Date().toISOString(),
      kind: 'conversation',
      title,
      xpEarned: 30,
      minutesSpent: 6,
    };
    let savedLog: ActivityLog = log;
    let nextProfile: UserProfile | null = null;
    await db.transaction('rw', [db.conversationHistory, db.activityLogs, db.profile], async () => {
      await db.conversationHistory.put(rec);
      const id = await db.activityLogs.add(log);
      savedLog = { ...log, id };
      const profile = await db.profile.get('default');
      if (profile) {
        const streak = computeNextStreak(profile.lastActiveDate, profile.streakDays, profile.longestStreak);
        nextProfile = { ...profile, xp: profile.xp + 30, ...streak };
        await db.profile.put(nextProfile);
      }
    });
    set((s) => ({
      conversationHistory: { ...s.conversationHistory, [scenarioId]: rec },
      activityLogs: [savedLog, ...s.activityLogs].slice(0, 120),
      profile: nextProfile ?? s.profile,
    }));
  },

  updateScenarioProgress: async (scenarioId, patch) => {
    const nowIso = new Date().toISOString();
    const existing = get().conversationHistory[scenarioId];
    const next: ConversationHistoryRecord = {
      id: scenarioId,
      completed: existing?.completed ?? false,
      mode: existing?.mode ?? 'guided',
      lastPracticedAt: nowIso,
      startedAt: existing?.startedAt ?? nowIso,
      status: patch.status ?? existing?.status ?? 'in-progress',
      currentTurnIndex: patch.currentTurnIndex ?? existing?.currentTurnIndex ?? 0,
      rolePlayCharacterIds: patch.rolePlayCharacterIds ?? existing?.rolePlayCharacterIds,
      rolePlayCompleted: patch.rolePlayCompleted ?? existing?.rolePlayCompleted,
      comprehensionScore: patch.comprehensionScore ?? existing?.comprehensionScore,
      activityScore: patch.activityScore ?? existing?.activityScore,
      activityResults: patch.activityResults
        ? { ...(existing?.activityResults ?? {}), ...patch.activityResults }
        : existing?.activityResults,
      difficultExpressions: patch.difficultExpressions ?? existing?.difficultExpressions,
      savedVocabIds: patch.savedVocabIds
        ? Array.from(new Set([...(existing?.savedVocabIds ?? []), ...patch.savedVocabIds]))
        : existing?.savedVocabIds,
      listeningCompleted: patch.listeningCompleted ?? existing?.listeningCompleted,
      attempts: patch.attempts ?? existing?.attempts ?? 1,
    };
    await db.conversationHistory.put(next);
    set((s) => ({
      conversationHistory: { ...s.conversationHistory, [scenarioId]: next },
    }));
  },

  recordScenarioCompletion: async (scenarioId, title, summary) => {
    const nowIso = new Date().toISOString();
    const existing = get().conversationHistory[scenarioId];
    const isFirstCompletion = !existing?.completed;
    const xpEarned = isFirstCompletion ? 35 : 5;
    const rec: ConversationHistoryRecord = {
      ...existing,
      id: scenarioId,
      completed: true,
      mode: existing?.mode ?? 'guided',
      lastPracticedAt: nowIso,
      startedAt: existing?.startedAt ?? nowIso,
      status: summary.status,
      activityScore: summary.activityScore ?? existing?.activityScore,
      comprehensionScore: summary.comprehensionScore ?? existing?.comprehensionScore,
      rolePlayCompleted: summary.rolePlayCompleted ?? existing?.rolePlayCompleted,
      difficultExpressions: summary.difficultExpressions ?? existing?.difficultExpressions,
      attempts: (existing?.attempts ?? 0) + 1,
    };
    const log: ActivityLog = {
      date: formatLocalDate(),
      timestamp: nowIso,
      kind: 'conversation',
      title,
      xpEarned,
      minutesSpent: 8,
      score: summary.activityScore,
    };
    let savedLog: ActivityLog = log;
    let nextProfile: UserProfile | null = null;
    await db.transaction('rw', [db.conversationHistory, db.activityLogs, db.profile], async () => {
      await db.conversationHistory.put(rec);
      const id = await db.activityLogs.add(log);
      savedLog = { ...log, id };
      const profile = await db.profile.get('default');
      if (profile) {
        const streak = computeNextStreak(profile.lastActiveDate, profile.streakDays, profile.longestStreak);
        nextProfile = { ...profile, xp: profile.xp + xpEarned, ...streak };
        await db.profile.put(nextProfile);
      }
    });
    set((s) => ({
      conversationHistory: { ...s.conversationHistory, [scenarioId]: rec },
      activityLogs: [savedLog, ...s.activityLogs].slice(0, 120),
      profile: nextProfile ?? s.profile,
    }));
  },

  saveAIConfig: (config) => {
    localStorage.setItem('bayan_ai_config', JSON.stringify(config));
    set({ aiConfig: config });
  },

  saveTranslationConfig: (config) => {
    localStorage.setItem('bayan_translation_config', JSON.stringify(config));
    set({ translationConfig: config });
  },

  saveAIItem: async (item) => {
    const { direction: _dropDir, ...cleanItem } = item;
    const saved: GeneratedAIItem = { ...cleanItem, targetLanguage: TARGET_LANGUAGE };
    await db.aiContent.put(saved);
    set((s) => ({ aiContent: [saved, ...s.aiContent] }));
  },

  flagAIItem: async (id, issue) => {
    const item = get().aiContent.find((x) => x.id === id);
    if (!item) return;
    const updated = { ...item, flaggedIssue: issue };
    await db.aiContent.put(updated);
    set((s) => ({ aiContent: s.aiContent.map((x) => (x.id === id ? updated : x)) }));
  },

  saveAssessmentResult: async (result) => {
    const record = toAssessmentHistoryRecord(result);
    const log: ActivityLog = {
      date: record.date,
      timestamp: record.completedAt,
      kind: 'placement',
      title: `Assessment (${record.type}) — ${record.estimatedLevel}`,
      xpEarned: 25,
      minutesSpent: Math.max(1, Math.round(record.durationSeconds / 60)),
      score: record.overallAccuracyPct ?? undefined,
    };
    let savedLog: ActivityLog = log;
    await db.transaction('rw', [db.assessmentHistory, db.activityLogs], async () => {
      await db.assessmentHistory.put(record);
      const id = await db.activityLogs.add(log);
      savedLog = { ...log, id };
    });
    set((s) => ({
      assessmentHistory: [record, ...s.assessmentHistory.filter((a) => a.id !== record.id)].slice(0, 50),
      activityLogs: [savedLog, ...s.activityLogs].slice(0, 120),
    }));
    return record;
  },

  deleteAIItem: async (id) => {
    await db.aiContent.delete(id);
    set((s) => ({ aiContent: s.aiContent.filter((x) => x.id !== id) }));
  },
}));
