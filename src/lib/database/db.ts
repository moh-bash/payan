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

class BayanDatabase extends Dexie {
  profile!: EntityTable<UserProfile, 'id'>;
  lessonProgress!: EntityTable<LessonProgress, 'lessonId'>;
  vocabulary!: EntityTable<VocabItem, 'id'>;
  activityLogs!: EntityTable<ActivityLog, 'id'>;
  bookmarks!: EntityTable<BookmarkRecord, 'id'>;
  readingHistory!: EntityTable<ReadingHistoryRecord, 'id'>;
  listeningHistory!: EntityTable<ListeningHistoryRecord, 'id'>;
  conversationHistory!: EntityTable<ConversationHistoryRecord, 'id'>;
  aiContent!: EntityTable<GeneratedAIItem, 'id'>;

  constructor() {
    super('bayan_language_studio_db');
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

export async function exportAllDataAsJson(): Promise<string> {
  const payload = {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    app: 'bayan-language-studio',
    profile: await db.profile.toArray(),
    lessonProgress: await db.lessonProgress.toArray(),
    vocabulary: await db.vocabulary.toArray(),
    activityLogs: await db.activityLogs.toArray(),
    bookmarks: await db.bookmarks.toArray(),
    readingHistory: await db.readingHistory.toArray(),
    listeningHistory: await db.listeningHistory.toArray(),
    conversationHistory: await db.conversationHistory.toArray(),
    aiContent: await db.aiContent.toArray(),
  };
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

export async function clearAllLocalData(): Promise<void> {
  await db.transaction(
    'rw',
    [
      db.profile,
      db.lessonProgress,
      db.vocabulary,
      db.activityLogs,
      db.bookmarks,
      db.readingHistory,
      db.listeningHistory,
      db.conversationHistory,
      db.aiContent,
    ],
    async () => {
      await db.profile.clear();
      await db.lessonProgress.clear();
      await db.vocabulary.clear();
      await db.activityLogs.clear();
      await db.bookmarks.clear();
      await db.readingHistory.clear();
      await db.listeningHistory.clear();
      await db.conversationHistory.clear();
      await db.aiContent.clear();
    }
  );
  sessionStorage.removeItem('bayan_ai_key');
  localStorage.removeItem('bayan_ai_key_persisted');
  localStorage.removeItem('bayan_theme');
}
