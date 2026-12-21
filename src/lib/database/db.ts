import Dexie, { type EntityTable } from 'dexie';
import type {
  ActivityLog,
  GeneratedAIItem,
  LessonProgress,
  UserProfile,
  VocabItem,
} from '../../types';

export interface BookmarkRecord {
  id: string;
  kind: 'lesson' | 'reading' | 'listening' | 'conversation';
  refId: string;
  title: string;
  createdAt: string;
}

export interface ReadingHistoryRecord {
  id: string; // passageId
  completed: boolean;
  score?: number;
  lastReadAt: string;
}

export interface ListeningHistoryRecord {
  id: string; // trackId
  completed: boolean;
  score?: number;
  lastListenedAt: string;
}

export interface ConversationHistoryRecord {
  id: string; // scenarioId
  completed: boolean;
  mode: 'guided' | 'free';
  lastPracticedAt: string;
}

export class BayanDatabase extends Dexie {
  profile!: EntityTable<UserProfile, 'id'>;
  lessonProgress!: EntityTable<LessonProgress, 'lessonId'>;
  vocabulary!: EntityTable<VocabItem, 'id'>;
  activityLogs!: EntityTable<ActivityLog, 'id'>;
  bookmarks!: EntityTable<BookmarkRecord, 'id'>;
  readingHistory!: EntityTable<ReadingHistoryRecord, 'id'>;
  listeningHistory!: EntityTable<ListeningHistoryRecord, 'id'>;
  conversationHistory!: EntityTable<ConversationHistoryRecord, 'id'>;
  aiContent!: EntityTable<GeneratedAIItem, 'id'>;

  constructor(name = 'bayan_language_studio_db') {
    super(name);
    this.version(1).stores({
      profile: 'id',
      lessonProgress: 'lessonId, completed, lastCompletedAt',
      vocabulary: 'id, direction, level, status, favorite, nextReviewDate, topic, word',
      activityLogs: '++id, date, kind, timestamp',
      bookmarks: 'id, kind, refId',
      readingHistory: 'id, completed, lastReadAt',
      listeningHistory: 'id, completed, lastListenedAt',
      conversationHistory: 'id, completed, lastPracticedAt',
      aiContent: 'id, kind, direction, createdAt',
    });
  }
}

export const db = new BayanDatabase();

export function isQuotaExceededError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const anyErr = err as { name?: string; message?: string };
  return (
    anyErr.name === 'QuotaExceededError' ||
    /QuotaExceeded|quota exceeded|storage quota/i.test(anyErr.message ?? '')
  );
}

export function getAllDatabaseTables(targetDb: BayanDatabase = db) {
  return [
    targetDb.profile,
    targetDb.lessonProgress,
    targetDb.vocabulary,
    targetDb.activityLogs,
    targetDb.bookmarks,
    targetDb.readingHistory,
    targetDb.listeningHistory,
    targetDb.conversationHistory,
    targetDb.aiContent,
  ];
}

export async function exportAllDataAsJson(targetDb: BayanDatabase = db): Promise<string> {
  const payload = await targetDb.transaction('r', getAllDatabaseTables(targetDb), async () => ({
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    app: 'bayan-language-studio' as const,
    profile: await targetDb.profile.toArray(),
    lessonProgress: await targetDb.lessonProgress.toArray(),
    vocabulary: await targetDb.vocabulary.toArray(),
    activityLogs: await targetDb.activityLogs.toArray(),
    bookmarks: await targetDb.bookmarks.toArray(),
    readingHistory: await targetDb.readingHistory.toArray(),
    listeningHistory: await targetDb.listeningHistory.toArray(),
    conversationHistory: await targetDb.conversationHistory.toArray(),
    aiContent: await targetDb.aiContent.toArray(),
  }));
  return JSON.stringify(payload, null, 2);
}

export async function estimateStorageUsage(): Promise<{ usedBytes: number; quotaBytes: number } | null> {
  if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
    try {
      const est = await navigator.storage.estimate();
      return {
        usedBytes: est.usage ?? 0,
        quotaBytes: est.quota ?? 0,
      };
    } catch {
      return null;
    }
  }
  return null;
}

export async function clearAllLocalData(targetDb: BayanDatabase = db): Promise<void> {
  await targetDb.transaction('rw', getAllDatabaseTables(targetDb), async () => {
    await targetDb.profile.clear();
    await targetDb.lessonProgress.clear();
    await targetDb.vocabulary.clear();
    await targetDb.activityLogs.clear();
    await targetDb.bookmarks.clear();
    await targetDb.readingHistory.clear();
    await targetDb.listeningHistory.clear();
    await targetDb.conversationHistory.clear();
    await targetDb.aiContent.clear();
  });
  if (typeof sessionStorage !== 'undefined') {
    sessionStorage.removeItem('bayan_ai_key');
  }
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem('bayan_ai_key_persisted');
    localStorage.removeItem('bayan_theme');
    localStorage.removeItem('bayan_ai_config');
    localStorage.removeItem('bayan_translation_config');
  }
}
