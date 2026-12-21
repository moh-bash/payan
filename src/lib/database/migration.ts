import {
  TARGET_LANGUAGE,
  type GeneratedAIItem,
  type LegacyArchiveKind,
  type LegacyArchiveRecord,
  type LegacyLearningDirection,
  type LessonProgress,
  type UILanguage,
  type UserProfile,
  type VocabItem,
} from '../../types';

const VALID_UI_LANGS: readonly UILanguage[] = ['en', 'fr', 'es', 'ar'];

export interface LegacyBookmarkLike {
  id: string;
  kind: 'lesson' | 'reading' | 'listening' | 'conversation';
  refId: string;
  title: string;
  createdAt: string;
}

export interface LegacyHistoryLike {
  id: string;
  completed: boolean;
  lastReadAt?: string;
  lastListenedAt?: string;
  lastPracticedAt?: string;
  score?: number;
  mode?: 'guided' | 'free';
}

export interface LegacyUserProfileLike {
  id: string;
  name: string;
  nativeLanguage?: string;
  learningDirection?: LegacyLearningDirection;
  targetLanguage?: string;
  currentLevel: UserProfile['currentLevel'];
  dailyGoalMinutes: number;
  interests?: string[];
  onboardingCompleted: boolean;
  xp: number;
  streakDays: number;
  longestStreak: number;
  lastActiveDate: string;
  createdAt: string;
  theme: UserProfile['theme'];
  showDiacritics: boolean;
  showTransliteration: boolean;
  preferredTtsVoiceAr?: string;
  preferredTtsVoiceEn?: string;
  ttsRate: number;
}

export function isLegacyEnglishLessonId(lessonId: string): boolean {
  return lessonId.startsWith('en-');
}

export function isLegacyEnglishReadingId(readingId: string): boolean {
  return readingId.startsWith('read-en-');
}

export function isLegacyEnglishListeningId(trackId: string): boolean {
  return trackId.startsWith('lis-en-');
}

export function isLegacyEnglishConversationId(scenarioId: string): boolean {
  return scenarioId.startsWith('conv-en-');
}

export function isLegacyEnglishVocab(item: Pick<VocabItem, 'id' | 'direction'>): boolean {
  return (
    item.direction === 'ar-to-en' ||
    item.id.startsWith('en-v-') ||
    item.id.startsWith('user-en-')
  );
}

export function isLegacyEnglishBookmark(b: Pick<LegacyBookmarkLike, 'kind' | 'refId'>): boolean {
  if (b.kind === 'lesson') return isLegacyEnglishLessonId(b.refId);
  if (b.kind === 'reading') return isLegacyEnglishReadingId(b.refId);
  if (b.kind === 'listening') return isLegacyEnglishListeningId(b.refId);
  if (b.kind === 'conversation') return isLegacyEnglishConversationId(b.refId);
  return false;
}

export function isLegacyEnglishAIItem(item: Pick<GeneratedAIItem, 'direction'>): boolean {
  return item.direction === 'ar-to-en';
}

export function makeArchiveRecord(
  kind: LegacyArchiveKind,
  originalId: string,
  payload: unknown,
  archivedAt = new Date().toISOString()
): LegacyArchiveRecord {
  return {
    id: `${kind}:${originalId}`,
    kind,
    originalId,
    reason: 'english-learning-track-retired',
    archivedAt,
    payload,
  };
}

/**
 * Safely migrates a legacy v1 UserProfile into the Arabic-only v2 profile shape.
 * Preserves XP, streak, level, name, theme, Arabic TTS voice, and valid interface language.
 * If the user previously used the English learning track (`ar-to-en`) or stored an English TTS voice,
 * emits an explicit archive metadata record so nothing is silently discarded.
 */
export function migrateLegacyProfile(
  raw: LegacyUserProfileLike,
  archivedAt = new Date().toISOString()
): { profile: UserProfile; archive?: LegacyArchiveRecord } {
  const safeNativeLang: UILanguage = VALID_UI_LANGS.includes(raw.nativeLanguage as UILanguage)
    ? (raw.nativeLanguage as UILanguage)
    : 'en';

  const hadRetiredTrackData = raw.learningDirection === 'ar-to-en' || Boolean(raw.preferredTtsVoiceEn);

  const profile: UserProfile = {
    id: raw.id || 'default',
    name: raw.name || 'Learner',
    nativeLanguage: safeNativeLang,
    targetLanguage: TARGET_LANGUAGE,
    currentLevel: raw.currentLevel,
    dailyGoalMinutes: raw.dailyGoalMinutes,
    interests: raw.interests ?? [],
    onboardingCompleted: raw.onboardingCompleted,
    xp: raw.xp,
    streakDays: raw.streakDays,
    longestStreak: raw.longestStreak,
    lastActiveDate: raw.lastActiveDate,
    createdAt: raw.createdAt,
    theme: raw.theme,
    showDiacritics: raw.showDiacritics,
    showTransliteration: raw.showTransliteration,
    ...(raw.preferredTtsVoiceAr ? { preferredTtsVoiceAr: raw.preferredTtsVoiceAr } : {}),
    ttsRate: raw.ttsRate,
  };

  if (!hadRetiredTrackData) {
    return { profile };
  }

  return {
    profile,
    archive: makeArchiveRecord(
      'profile-meta',
      raw.id || 'default',
      {
        previousLearningDirection: raw.learningDirection,
        previousPreferredTtsVoiceEn: raw.preferredTtsVoiceEn,
        previousNativeLanguage: raw.nativeLanguage,
      },
      archivedAt
    ),
  };
}

export function normalizeActiveVocab(item: VocabItem): VocabItem {
  const { direction: _dropDirection, ...rest } = item;
  return {
    ...rest,
    targetLanguage: TARGET_LANGUAGE,
  };
}

export function normalizeActiveAIItem(item: GeneratedAIItem): GeneratedAIItem {
  const { direction: _dropDirection, ...rest } = item;
  return {
    ...rest,
    targetLanguage: TARGET_LANGUAGE,
  };
}

export interface PartitionedMigrationResult {
  profiles: UserProfile[];
  lessonProgress: LessonProgress[];
  vocabulary: VocabItem[];
  bookmarks: LegacyBookmarkLike[];
  readingHistory: { id: string; completed: boolean; score?: number; lastReadAt: string }[];
  listeningHistory: { id: string; completed: boolean; score?: number; lastListenedAt: string }[];
  conversationHistory: { id: string; completed: boolean; mode: 'guided' | 'free'; lastPracticedAt: string }[];
  aiContent: GeneratedAIItem[];
  archived: LegacyArchiveRecord[];
}

export function partitionLegacyDataset(
  input: {
    profile: LegacyUserProfileLike[];
    lessonProgress: LessonProgress[];
    vocabulary: VocabItem[];
    bookmarks: LegacyBookmarkLike[];
    readingHistory: { id: string; completed: boolean; score?: number; lastReadAt: string }[];
    listeningHistory: { id: string; completed: boolean; score?: number; lastListenedAt: string }[];
    conversationHistory: { id: string; completed: boolean; mode: 'guided' | 'free'; lastPracticedAt: string }[];
    aiContent: GeneratedAIItem[];
    legacyArchive?: LegacyArchiveRecord[];
  },
  archivedAt = new Date().toISOString()
): PartitionedMigrationResult {
  const archived: LegacyArchiveRecord[] = [...(input.legacyArchive ?? [])];
  const archivedIds = new Set(archived.map((r) => r.id));

  const pushArchive = (record: LegacyArchiveRecord) => {
    if (!archivedIds.has(record.id)) {
      archivedIds.add(record.id);
      archived.push(record);
    }
  };

  const profiles: UserProfile[] = [];
  for (const p of input.profile) {
    const res = migrateLegacyProfile(p, archivedAt);
    profiles.push(res.profile);
    if (res.archive) pushArchive(res.archive);
  }

  const lessonProgress: LessonProgress[] = [];
  for (const lp of input.lessonProgress) {
    if (isLegacyEnglishLessonId(lp.lessonId)) {
      pushArchive(makeArchiveRecord('lessonProgress', lp.lessonId, lp, archivedAt));
    } else {
      lessonProgress.push(lp);
    }
  }

  const vocabulary: VocabItem[] = [];
  for (const v of input.vocabulary) {
    if (isLegacyEnglishVocab(v)) {
      pushArchive(makeArchiveRecord('vocabulary', v.id, v, archivedAt));
    } else {
      vocabulary.push(normalizeActiveVocab(v));
    }
  }

  const bookmarks: LegacyBookmarkLike[] = [];
  for (const b of input.bookmarks) {
    if (isLegacyEnglishBookmark(b)) {
      pushArchive(makeArchiveRecord('bookmarks', b.id, b, archivedAt));
    } else {
      bookmarks.push(b);
    }
  }

  const readingHistory = [];
  for (const r of input.readingHistory) {
    if (isLegacyEnglishReadingId(r.id)) {
      pushArchive(makeArchiveRecord('readingHistory', r.id, r, archivedAt));
    } else {
      readingHistory.push(r);
    }
  }

  const listeningHistory = [];
  for (const l of input.listeningHistory) {
    if (isLegacyEnglishListeningId(l.id)) {
      pushArchive(makeArchiveRecord('listeningHistory', l.id, l, archivedAt));
    } else {
      listeningHistory.push(l);
    }
  }

  const conversationHistory = [];
  for (const c of input.conversationHistory) {
    if (isLegacyEnglishConversationId(c.id)) {
      pushArchive(makeArchiveRecord('conversationHistory', c.id, c, archivedAt));
    } else {
      conversationHistory.push(c);
    }
  }

  const aiContent: GeneratedAIItem[] = [];
  for (const a of input.aiContent) {
    if (isLegacyEnglishAIItem(a)) {
      pushArchive(makeArchiveRecord('aiContent', a.id, a, archivedAt));
    } else {
      aiContent.push(normalizeActiveAIItem(a));
    }
  }

  return {
    profiles,
    lessonProgress,
    vocabulary,
    bookmarks,
    readingHistory,
    listeningHistory,
    conversationHistory,
    aiContent,
    archived,
  };
}
