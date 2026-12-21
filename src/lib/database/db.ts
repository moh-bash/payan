import Dexie, { type EntityTable } from 'dexie';
import type {
  ActivityLog,
  AssessmentHistoryRecord,
  ExerciseAttemptRecord,
  GeneratedAIItem,
  LegacyArchiveRecord,
  LessonProgress,
  LessonSession,
  ScenarioProgressRecordData,
  UserProfile,
  VocabItem,
} from '../../types';
import {
  isLegacyEnglishAIItem,
  isLegacyEnglishBookmark,
  isLegacyEnglishConversationId,
  isLegacyEnglishLessonId,
  isLegacyEnglishListeningId,
  isLegacyEnglishReadingId,
  isLegacyEnglishVocab,
  makeArchiveRecord,
  migrateLegacyProfile,
  normalizeActiveAIItem,
  normalizeActiveVocab,
  type LegacyUserProfileLike,
} from './migration';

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

export interface ConversationHistoryRecord extends ScenarioProgressRecordData {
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
  legacyArchive!: EntityTable<LegacyArchiveRecord, 'id'>;
  lessonSessions!: EntityTable<LessonSession, 'lessonId'>;
  exerciseAttempts!: EntityTable<ExerciseAttemptRecord, 'id'>;
  assessmentHistory!: EntityTable<AssessmentHistoryRecord, 'id'>;

  constructor(name = 'bayan_language_studio_db') {
    super(name);

    // v1 schema retained verbatim so existing installs upgrade cleanly to v2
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

    // v2: Arabic-only learning platform + explicit legacyArchive table (zero silent data loss)
    this.version(2)
      .stores({
        profile: 'id',
        lessonProgress: 'lessonId, completed, lastCompletedAt',
        vocabulary: 'id, level, status, favorite, nextReviewDate, topic, word',
        activityLogs: '++id, date, kind, timestamp',
        bookmarks: 'id, kind, refId',
        readingHistory: 'id, completed, lastReadAt',
        listeningHistory: 'id, completed, lastListenedAt',
        conversationHistory: 'id, completed, lastPracticedAt',
        aiContent: 'id, kind, createdAt',
        legacyArchive: 'id, kind, originalId, archivedAt',
      })
      .upgrade(async (tx) => {
        const archivedAt = new Date().toISOString();
        const archiveTable = tx.table<LegacyArchiveRecord, string>('legacyArchive');
        const recordsToArchive: LegacyArchiveRecord[] = [];

        // 1. Migrate profiles to Arabic-only targetLanguage while preserving XP, streaks, preferences
        const profileTable = tx.table<LegacyUserProfileLike, string>('profile');
        const profiles = await profileTable.toArray();
        for (const rawProfile of profiles) {
          const { profile, archive } = migrateLegacyProfile(rawProfile, archivedAt);
          await profileTable.put(profile as unknown as LegacyUserProfileLike);
          if (archive) recordsToArchive.push(archive);
        }

        // 2. Archive legacy English-track lesson progress (en-*)
        const lessonTable = tx.table<LessonProgress, string>('lessonProgress');
        const lessons = await lessonTable.toArray();
        for (const lp of lessons) {
          if (isLegacyEnglishLessonId(lp.lessonId)) {
            recordsToArchive.push(makeArchiveRecord('lessonProgress', lp.lessonId, lp, archivedAt));
            await lessonTable.delete(lp.lessonId);
          }
        }

        // 3. Archive legacy English-track vocabulary; keep and normalize Arabic vocabulary
        const vocabTable = tx.table<VocabItem, string>('vocabulary');
        const vocabItems = await vocabTable.toArray();
        for (const item of vocabItems) {
          if (isLegacyEnglishVocab(item)) {
            recordsToArchive.push(makeArchiveRecord('vocabulary', item.id, item, archivedAt));
            await vocabTable.delete(item.id);
          } else {
            await vocabTable.put(normalizeActiveVocab(item));
          }
        }

        // 4. Archive legacy English-track bookmarks
        const bookmarkTable = tx.table<BookmarkRecord, string>('bookmarks');
        const bookmarks = await bookmarkTable.toArray();
        for (const bm of bookmarks) {
          if (isLegacyEnglishBookmark(bm)) {
            recordsToArchive.push(makeArchiveRecord('bookmarks', bm.id, bm, archivedAt));
            await bookmarkTable.delete(bm.id);
          }
        }

        // 5. Archive legacy English-track reading history (read-en-*)
        const readingTable = tx.table<ReadingHistoryRecord, string>('readingHistory');
        const readings = await readingTable.toArray();
        for (const r of readings) {
          if (isLegacyEnglishReadingId(r.id)) {
            recordsToArchive.push(makeArchiveRecord('readingHistory', r.id, r, archivedAt));
            await readingTable.delete(r.id);
          }
        }

        // 6. Archive legacy English-track listening history (lis-en-*)
        const listeningTable = tx.table<ListeningHistoryRecord, string>('listeningHistory');
        const listenings = await listeningTable.toArray();
        for (const l of listenings) {
          if (isLegacyEnglishListeningId(l.id)) {
            recordsToArchive.push(makeArchiveRecord('listeningHistory', l.id, l, archivedAt));
            await listeningTable.delete(l.id);
          }
        }

        // 7. Archive legacy English-track conversation history (conv-en-*)
        const convoTable = tx.table<ConversationHistoryRecord, string>('conversationHistory');
        const convos = await convoTable.toArray();
        for (const c of convos) {
          if (isLegacyEnglishConversationId(c.id)) {
            recordsToArchive.push(makeArchiveRecord('conversationHistory', c.id, c, archivedAt));
            await convoTable.delete(c.id);
          }
        }

        // 8. Archive legacy English-track AI generations; keep and normalize Arabic AI content
        const aiTable = tx.table<GeneratedAIItem, string>('aiContent');
        const aiItems = await aiTable.toArray();
        for (const item of aiItems) {
          if (isLegacyEnglishAIItem(item)) {
            recordsToArchive.push(makeArchiveRecord('aiContent', item.id, item, archivedAt));
            await aiTable.delete(item.id);
          } else {
            await aiTable.put(normalizeActiveAIItem(item));
          }
        }

        if (recordsToArchive.length > 0) {
          await archiveTable.bulkPut(recordsToArchive);
        }
      });

    // v3: Persistent lesson sessions & structured exercise attempt/mistake analytics
    this.version(3).stores({
      profile: 'id',
      lessonProgress: 'lessonId, completed, lastCompletedAt',
      vocabulary: 'id, level, status, favorite, nextReviewDate, topic, word',
      activityLogs: '++id, date, kind, timestamp',
      bookmarks: 'id, kind, refId',
      readingHistory: 'id, completed, lastReadAt',
      listeningHistory: 'id, completed, lastListenedAt',
      conversationHistory: 'id, completed, lastPracticedAt',
      aiContent: 'id, kind, createdAt',
      legacyArchive: 'id, kind, originalId, archivedAt',
      lessonSessions: 'lessonId, completionStatus, lastActivityAt',
      exerciseAttempts: '++id, lessonId, exerciseId, skill, exerciseType, isCorrect, timestamp',
    });

    // v4: Additive assessmentHistory table for adaptive placement & ongoing assessments
    this.version(4).stores({
      profile: 'id',
      lessonProgress: 'lessonId, completed, lastCompletedAt',
      vocabulary: 'id, level, status, favorite, nextReviewDate, topic, word',
      activityLogs: '++id, date, kind, timestamp',
      bookmarks: 'id, kind, refId',
      readingHistory: 'id, completed, lastReadAt',
      listeningHistory: 'id, completed, lastListenedAt',
      conversationHistory: 'id, completed, lastPracticedAt',
      aiContent: 'id, kind, createdAt',
      legacyArchive: 'id, kind, originalId, archivedAt',
      lessonSessions: 'lessonId, completionStatus, lastActivityAt',
      exerciseAttempts: '++id, lessonId, exerciseId, skill, exerciseType, isCorrect, timestamp',
      assessmentHistory: 'id, date, type, completedAt, estimatedLevel',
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
    targetDb.legacyArchive,
    targetDb.lessonSessions,
    targetDb.exerciseAttempts,
    targetDb.assessmentHistory,
  ];
}

export async function exportAllDataAsJson(targetDb: BayanDatabase = db): Promise<string> {
  const payload = await targetDb.transaction('r', getAllDatabaseTables(targetDb), async () => ({
    schemaVersion: 4,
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
    legacyArchive: await targetDb.legacyArchive.toArray(),
    lessonSessions: await targetDb.lessonSessions.toArray(),
    exerciseAttempts: await targetDb.exerciseAttempts.toArray(),
    assessmentHistory: await targetDb.assessmentHistory.toArray(),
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
    await targetDb.legacyArchive.clear();
    await targetDb.lessonSessions.clear();
    await targetDb.exerciseAttempts.clear();
    await targetDb.assessmentHistory.clear();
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
