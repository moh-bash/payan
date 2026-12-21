import { normalizeForMatch } from '../utilities/tokenize';
import { ExportPayloadSchema, type ExportPayload } from '../validation/schemas';
import { db, getAllDatabaseTables, isQuotaExceededError, type BayanDatabase } from './db';
import { partitionLegacyDataset } from './migration';

export const BACKUP_SCHEMA_VERSION = 4;

export type BackupTableKey =
  | 'profile'
  | 'lessonProgress'
  | 'vocabulary'
  | 'activityLogs'
  | 'bookmarks'
  | 'readingHistory'
  | 'listeningHistory'
  | 'conversationHistory'
  | 'aiContent'
  | 'legacyArchive'
  | 'lessonSessions'
  | 'exerciseAttempts'
  | 'assessmentHistory';

export const BACKUP_TABLE_KEYS: BackupTableKey[] = [
  'profile',
  'lessonProgress',
  'vocabulary',
  'activityLogs',
  'bookmarks',
  'readingHistory',
  'listeningHistory',
  'conversationHistory',
  'aiContent',
  'legacyArchive',
  'lessonSessions',
  'exerciseAttempts',
  'assessmentHistory',
];

export interface TableCountSummary {
  incoming: number;
  existing: number;
  duplicates: number;
}

export interface BackupPreview {
  ok: true;
  schemaVersion: number;
  migratedFromVersion?: number;
  archivedDuringMigration: number;
  exportedAt: string;
  payload: ExportPayload;
  tables: Record<BackupTableKey, TableCountSummary>;
  totalIncoming: number;
  totalDuplicates: number;
}

export interface BackupValidationError {
  ok: false;
  error: string;
  details: string[];
}

export interface TableImportResult {
  inserted: number;
  updated: number;
  skippedDuplicates: number;
}

export interface BackupImportResult {
  ok: true;
  mode: 'merge' | 'replace';
  migratedFromVersion?: number;
  archivedDuringMigration: number;
  tables: Record<BackupTableKey, TableImportResult>;
  totalInserted: number;
  totalUpdated: number;
  totalSkippedDuplicates: number;
}

export interface BackupImportFailure {
  ok: false;
  error: string;
}

function vocabFingerprint(word: string): string {
  return normalizeForMatch(word);
}

function activityLogFingerprint(log: {
  date: string;
  timestamp: string;
  kind: string;
  title: string;
  xpEarned: number;
}): string {
  return `${log.date}|${log.timestamp}|${log.kind}|${log.title}|${log.xpEarned}`;
}

function exerciseAttemptFingerprint(attempt: {
  lessonId: string;
  attemptNumber: number;
  exerciseId: string;
  timestamp: string;
  isCorrect: boolean;
}): string {
  return `${attempt.lessonId}|${attempt.attemptNumber}|${attempt.exerciseId}|${attempt.timestamp}|${attempt.isCorrect}`;
}

export function parseBackupPayload(
  rawJson: string
):
  | {
      ok: true;
      payload: ExportPayload;
      migratedFromVersion?: number;
      archivedDuringMigration: number;
    }
  | BackupValidationError {
  let raw: unknown;
  try {
    raw = JSON.parse(rawJson);
  } catch {
    return {
      ok: false,
      error: 'Invalid JSON syntax. Please select a valid Bayān backup file.',
      details: [],
    };
  }

  const parsed = ExportPayloadSchema.safeParse(raw);
  if (!parsed.success) {
    const details = parsed.error.issues.slice(0, 8).map((issue) => {
      const path = issue.path.length ? issue.path.join('.') : 'root';
      return `${path}: ${issue.message}`;
    });
    return {
      ok: false,
      error: 'Backup file failed schema validation. No existing data was modified.',
      details,
    };
  }

  const data = parsed.data;
  const previousArchiveCount =
    data.schemaVersion === 2 || data.schemaVersion === 3 || data.schemaVersion === 4
      ? data.legacyArchive.length
      : 0;
  const partitioned = partitionLegacyDataset({
    profile: data.profile,
    lessonProgress: data.lessonProgress,
    vocabulary: data.vocabulary,
    bookmarks: data.bookmarks,
    readingHistory: data.readingHistory,
    listeningHistory: data.listeningHistory,
    conversationHistory: data.conversationHistory,
    aiContent: data.aiContent,
    legacyArchive:
      data.schemaVersion === 2 || data.schemaVersion === 3 || data.schemaVersion === 4
        ? data.legacyArchive
        : [],
  });

  const migratedPayload: ExportPayload = {
    schemaVersion: 4,
    exportedAt: data.exportedAt,
    app: 'bayan-language-studio',
    profile: partitioned.profiles,
    lessonProgress: partitioned.lessonProgress,
    vocabulary: partitioned.vocabulary,
    activityLogs: data.activityLogs,
    bookmarks: partitioned.bookmarks,
    readingHistory: partitioned.readingHistory,
    listeningHistory: partitioned.listeningHistory,
    conversationHistory: partitioned.conversationHistory,
    aiContent: partitioned.aiContent,
    legacyArchive: partitioned.archived,
    lessonSessions: data.schemaVersion === 3 || data.schemaVersion === 4 ? data.lessonSessions : [],
    exerciseAttempts: data.schemaVersion === 3 || data.schemaVersion === 4 ? data.exerciseAttempts : [],
    assessmentHistory: data.schemaVersion === 4 ? data.assessmentHistory : [],
  };

  return {
    ok: true,
    payload: migratedPayload,
    migratedFromVersion: data.schemaVersion < 4 ? data.schemaVersion : undefined,
    archivedDuringMigration: Math.max(0, partitioned.archived.length - previousArchiveCount),
  };
}

export async function previewBackupImport(
  rawJson: string,
  targetDb: BayanDatabase = db
): Promise<BackupPreview | BackupValidationError> {
  const parsed = parseBackupPayload(rawJson);
  if (!parsed.ok) return parsed;

  const { payload, migratedFromVersion, archivedDuringMigration } = parsed;

  const [
    existingProfile,
    existingLessons,
    existingVocab,
    existingLogs,
    existingBookmarks,
    existingReading,
    existingListening,
    existingConvo,
    existingAI,
    existingArchive,
    existingSessions,
    existingAttempts,
    existingAssessments,
  ] = await targetDb.transaction('r', getAllDatabaseTables(targetDb), () =>
    Promise.all([
      targetDb.profile.toArray(),
      targetDb.lessonProgress.toArray(),
      targetDb.vocabulary.toArray(),
      targetDb.activityLogs.toArray(),
      targetDb.bookmarks.toArray(),
      targetDb.readingHistory.toArray(),
      targetDb.listeningHistory.toArray(),
      targetDb.conversationHistory.toArray(),
      targetDb.aiContent.toArray(),
      targetDb.legacyArchive.toArray(),
      targetDb.lessonSessions.toArray(),
      targetDb.exerciseAttempts.toArray(),
      targetDb.assessmentHistory.toArray(),
    ])
  );

  const profileIds = new Set(existingProfile.map((p) => p.id));
  const lessonIds = new Set(existingLessons.map((l) => l.lessonId));
  const vocabKeys = new Set(existingVocab.map((v) => vocabFingerprint(v.word)));
  const vocabIds = new Set(existingVocab.map((v) => v.id));
  const logFingerprints = new Set(existingLogs.map(activityLogFingerprint));
  const bookmarkIds = new Set(existingBookmarks.map((b) => b.id));
  const readingIds = new Set(existingReading.map((r) => r.id));
  const listeningIds = new Set(existingListening.map((l) => l.id));
  const convoIds = new Set(existingConvo.map((c) => c.id));
  const aiIds = new Set(existingAI.map((a) => a.id));
  const archiveIds = new Set(existingArchive.map((a) => a.id));
  const sessionIds = new Set(existingSessions.map((s) => s.lessonId));
  const attemptFingerprints = new Set(existingAttempts.map(exerciseAttemptFingerprint));
  const assessmentIds = new Set(existingAssessments.map((a) => a.id));

  const tables: Record<BackupTableKey, TableCountSummary> = {
    profile: {
      incoming: payload.profile.length,
      existing: existingProfile.length,
      duplicates: payload.profile.filter((p) => profileIds.has(p.id)).length,
    },
    lessonProgress: {
      incoming: payload.lessonProgress.length,
      existing: existingLessons.length,
      duplicates: payload.lessonProgress.filter((l) => lessonIds.has(l.lessonId)).length,
    },
    vocabulary: {
      incoming: payload.vocabulary.length,
      existing: existingVocab.length,
      duplicates: payload.vocabulary.filter(
        (v) => vocabIds.has(v.id) || vocabKeys.has(vocabFingerprint(v.word))
      ).length,
    },
    activityLogs: {
      incoming: payload.activityLogs.length,
      existing: existingLogs.length,
      duplicates: payload.activityLogs.filter((l) => logFingerprints.has(activityLogFingerprint(l))).length,
    },
    bookmarks: {
      incoming: payload.bookmarks.length,
      existing: existingBookmarks.length,
      duplicates: payload.bookmarks.filter((b) => bookmarkIds.has(b.id)).length,
    },
    readingHistory: {
      incoming: payload.readingHistory.length,
      existing: existingReading.length,
      duplicates: payload.readingHistory.filter((r) => readingIds.has(r.id)).length,
    },
    listeningHistory: {
      incoming: payload.listeningHistory.length,
      existing: existingListening.length,
      duplicates: payload.listeningHistory.filter((l) => listeningIds.has(l.id)).length,
    },
    conversationHistory: {
      incoming: payload.conversationHistory.length,
      existing: existingConvo.length,
      duplicates: payload.conversationHistory.filter((c) => convoIds.has(c.id)).length,
    },
    aiContent: {
      incoming: payload.aiContent.length,
      existing: existingAI.length,
      duplicates: payload.aiContent.filter((a) => aiIds.has(a.id)).length,
    },
    legacyArchive: {
      incoming: payload.legacyArchive.length,
      existing: existingArchive.length,
      duplicates: payload.legacyArchive.filter((a) => archiveIds.has(a.id)).length,
    },
    lessonSessions: {
      incoming: payload.lessonSessions.length,
      existing: existingSessions.length,
      duplicates: payload.lessonSessions.filter((s) => sessionIds.has(s.lessonId)).length,
    },
    exerciseAttempts: {
      incoming: payload.exerciseAttempts.length,
      existing: existingAttempts.length,
      duplicates: payload.exerciseAttempts.filter((a) =>
        attemptFingerprints.has(exerciseAttemptFingerprint(a))
      ).length,
    },
    assessmentHistory: {
      incoming: payload.assessmentHistory.length,
      existing: existingAssessments.length,
      duplicates: payload.assessmentHistory.filter((a) => assessmentIds.has(a.id)).length,
    },
  };

  const totalIncoming = BACKUP_TABLE_KEYS.reduce((s, k) => s + tables[k].incoming, 0);
  const totalDuplicates = BACKUP_TABLE_KEYS.reduce((s, k) => s + tables[k].duplicates, 0);

  return {
    ok: true,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    migratedFromVersion,
    archivedDuringMigration,
    exportedAt: payload.exportedAt,
    payload,
    tables,
    totalIncoming,
    totalDuplicates,
  };
}

function emptyTableResult(): TableImportResult {
  return { inserted: 0, updated: 0, skippedDuplicates: 0 };
}

/**
 * Atomically imports all 12 tables into IndexedDB (including legacyArchive,
 * lessonSessions, and exerciseAttempts).
 * Legacy v1/v2 backups are migrated safely with zero silent data loss.
 */
export async function importBackupData(
  rawJson: string,
  mode: 'merge' | 'replace',
  targetDb: BayanDatabase = db
): Promise<BackupImportResult | BackupImportFailure> {
  const parsed = parseBackupPayload(rawJson);
  if (!parsed.ok) {
    return { ok: false, error: parsed.error };
  }

  const { payload, migratedFromVersion, archivedDuringMigration } = parsed;
  const results: Record<BackupTableKey, TableImportResult> = {
    profile: emptyTableResult(),
    lessonProgress: emptyTableResult(),
    vocabulary: emptyTableResult(),
    activityLogs: emptyTableResult(),
    bookmarks: emptyTableResult(),
    readingHistory: emptyTableResult(),
    listeningHistory: emptyTableResult(),
    conversationHistory: emptyTableResult(),
    aiContent: emptyTableResult(),
    legacyArchive: emptyTableResult(),
    lessonSessions: emptyTableResult(),
    exerciseAttempts: emptyTableResult(),
    assessmentHistory: emptyTableResult(),
  };

  try {
    await targetDb.transaction('rw', getAllDatabaseTables(targetDb), async () => {
      if (mode === 'replace') {
        await Promise.all([
          targetDb.profile.clear(),
          targetDb.lessonProgress.clear(),
          targetDb.vocabulary.clear(),
          targetDb.activityLogs.clear(),
          targetDb.bookmarks.clear(),
          targetDb.readingHistory.clear(),
          targetDb.listeningHistory.clear(),
          targetDb.conversationHistory.clear(),
          targetDb.aiContent.clear(),
          targetDb.legacyArchive.clear(),
          targetDb.lessonSessions.clear(),
          targetDb.exerciseAttempts.clear(),
          targetDb.assessmentHistory.clear(),
        ]);

        if (payload.profile.length) {
          await targetDb.profile.bulkPut(payload.profile);
          results.profile.inserted = payload.profile.length;
        }
        if (payload.lessonProgress.length) {
          await targetDb.lessonProgress.bulkPut(payload.lessonProgress);
          results.lessonProgress.inserted = payload.lessonProgress.length;
        }
        if (payload.vocabulary.length) {
          const seenVocab = new Set<string>();
          const uniqueVocab = [];
          for (const v of payload.vocabulary) {
            const fp = vocabFingerprint(v.word);
            if (seenVocab.has(fp)) {
              results.vocabulary.skippedDuplicates += 1;
              continue;
            }
            seenVocab.add(fp);
            uniqueVocab.push(v);
          }
          await targetDb.vocabulary.bulkPut(uniqueVocab);
          results.vocabulary.inserted = uniqueVocab.length;
        }
        if (payload.activityLogs.length) {
          const seenLogs = new Set<string>();
          const cleanLogs = [];
          for (const log of payload.activityLogs) {
            const fp = activityLogFingerprint(log);
            if (seenLogs.has(fp)) {
              results.activityLogs.skippedDuplicates += 1;
              continue;
            }
            seenLogs.add(fp);
            const { id: _dropId, ...withoutId } = log;
            cleanLogs.push(withoutId);
          }
          await targetDb.activityLogs.bulkAdd(cleanLogs);
          results.activityLogs.inserted = cleanLogs.length;
        }
        if (payload.bookmarks.length) {
          await targetDb.bookmarks.bulkPut(payload.bookmarks);
          results.bookmarks.inserted = payload.bookmarks.length;
        }
        if (payload.readingHistory.length) {
          await targetDb.readingHistory.bulkPut(payload.readingHistory);
          results.readingHistory.inserted = payload.readingHistory.length;
        }
        if (payload.listeningHistory.length) {
          await targetDb.listeningHistory.bulkPut(payload.listeningHistory);
          results.listeningHistory.inserted = payload.listeningHistory.length;
        }
        if (payload.conversationHistory.length) {
          await targetDb.conversationHistory.bulkPut(payload.conversationHistory);
          results.conversationHistory.inserted = payload.conversationHistory.length;
        }
        if (payload.aiContent.length) {
          await targetDb.aiContent.bulkPut(payload.aiContent);
          results.aiContent.inserted = payload.aiContent.length;
        }
        if (payload.legacyArchive.length) {
          await targetDb.legacyArchive.bulkPut(payload.legacyArchive);
          results.legacyArchive.inserted = payload.legacyArchive.length;
        }
        if (payload.lessonSessions.length) {
          await targetDb.lessonSessions.bulkPut(payload.lessonSessions);
          results.lessonSessions.inserted = payload.lessonSessions.length;
        }
        if (payload.exerciseAttempts.length) {
          const seenAttempts = new Set<string>();
          const cleanAttempts = [];
          for (const att of payload.exerciseAttempts) {
            const fp = exerciseAttemptFingerprint(att);
            if (seenAttempts.has(fp)) {
              results.exerciseAttempts.skippedDuplicates += 1;
              continue;
            }
            seenAttempts.add(fp);
            const { id: _dropId, ...withoutId } = att;
            cleanAttempts.push(withoutId);
          }
          await targetDb.exerciseAttempts.bulkAdd(cleanAttempts);
          results.exerciseAttempts.inserted = cleanAttempts.length;
        }
        if (payload.assessmentHistory.length) {
          await targetDb.assessmentHistory.bulkPut(payload.assessmentHistory);
          results.assessmentHistory.inserted = payload.assessmentHistory.length;
        }
        return;
      }

      // MERGE MODE
      // 1. Profile
      for (const incoming of payload.profile) {
        const existing = await targetDb.profile.get(incoming.id);
        if (!existing) {
          await targetDb.profile.put(incoming);
          results.profile.inserted += 1;
        } else {
          await targetDb.profile.put({
            ...existing,
            targetLanguage: 'ar',
            xp: Math.max(existing.xp, incoming.xp),
            longestStreak: Math.max(existing.longestStreak, incoming.longestStreak),
            streakDays: Math.max(existing.streakDays, incoming.streakDays),
            onboardingCompleted: existing.onboardingCompleted || incoming.onboardingCompleted,
          });
          results.profile.updated += 1;
        }
      }

      // 2. Lesson Progress
      for (const incoming of payload.lessonProgress) {
        const existing = await targetDb.lessonProgress.get(incoming.lessonId);
        if (!existing) {
          await targetDb.lessonProgress.put(incoming);
          results.lessonProgress.inserted += 1;
        } else {
          await targetDb.lessonProgress.put({
            lessonId: incoming.lessonId,
            completed: existing.completed || incoming.completed,
            bestScore: Math.max(existing.bestScore, incoming.bestScore),
            attempts: Math.max(existing.attempts, incoming.attempts),
            lastCompletedAt:
              (incoming.lastCompletedAt ?? '') > (existing.lastCompletedAt ?? '')
                ? incoming.lastCompletedAt
                : existing.lastCompletedAt,
            timeSpentSeconds: Math.max(existing.timeSpentSeconds, incoming.timeSpentSeconds),
            lastScore:
              (incoming.lastAttemptAt ?? incoming.lastCompletedAt ?? '') >
              (existing.lastAttemptAt ?? existing.lastCompletedAt ?? '')
                ? incoming.lastScore ?? existing.lastScore
                : existing.lastScore ?? incoming.lastScore,
            lastAttemptAt:
              (incoming.lastAttemptAt ?? '') > (existing.lastAttemptAt ?? '')
                ? incoming.lastAttemptAt
                : existing.lastAttemptAt,
            needsReview:
              (incoming.lastAttemptAt ?? incoming.lastCompletedAt ?? '') >
              (existing.lastAttemptAt ?? existing.lastCompletedAt ?? '')
                ? incoming.needsReview ?? existing.needsReview
                : existing.needsReview ?? incoming.needsReview,
            xpAwardedTotal: Math.max(existing.xpAwardedTotal ?? 0, incoming.xpAwardedTotal ?? 0) || undefined,
            rewardedAttemptIds: Array.from(
              new Set([...(existing.rewardedAttemptIds ?? []), ...(incoming.rewardedAttemptIds ?? [])])
            ),
          });
          results.lessonProgress.updated += 1;
        }
      }

      // 3. Vocabulary (deduplicate by id AND normalized Arabic word)
      const existingVocab = await targetDb.vocabulary.toArray();
      const vocabById = new Set(existingVocab.map((v) => v.id));
      const vocabByFp = new Set(existingVocab.map((v) => vocabFingerprint(v.word)));
      for (const incoming of payload.vocabulary) {
        const fp = vocabFingerprint(incoming.word);
        if (vocabById.has(incoming.id) || vocabByFp.has(fp)) {
          results.vocabulary.skippedDuplicates += 1;
          continue;
        }
        vocabById.add(incoming.id);
        vocabByFp.add(fp);
        await targetDb.vocabulary.put(incoming);
        results.vocabulary.inserted += 1;
      }

      // 4. Activity Logs
      const existingLogs = await targetDb.activityLogs.toArray();
      const existingLogFps = new Set(existingLogs.map(activityLogFingerprint));
      const newLogs = [];
      for (const incoming of payload.activityLogs) {
        const fp = activityLogFingerprint(incoming);
        if (existingLogFps.has(fp)) {
          results.activityLogs.skippedDuplicates += 1;
          continue;
        }
        existingLogFps.add(fp);
        const { id: _dropId, ...withoutId } = incoming;
        newLogs.push(withoutId);
      }
      if (newLogs.length) {
        await targetDb.activityLogs.bulkAdd(newLogs);
        results.activityLogs.inserted = newLogs.length;
      }

      // 5. Bookmarks
      for (const incoming of payload.bookmarks) {
        const existing = await targetDb.bookmarks.get(incoming.id);
        if (existing) {
          results.bookmarks.skippedDuplicates += 1;
        } else {
          await targetDb.bookmarks.put(incoming);
          results.bookmarks.inserted += 1;
        }
      }

      // 6. Reading History
      for (const incoming of payload.readingHistory) {
        const existing = await targetDb.readingHistory.get(incoming.id);
        if (!existing) {
          await targetDb.readingHistory.put(incoming);
          results.readingHistory.inserted += 1;
        } else {
          await targetDb.readingHistory.put({
            id: incoming.id,
            completed: existing.completed || incoming.completed,
            score: Math.max(existing.score ?? 0, incoming.score ?? 0) || undefined,
            lastReadAt: incoming.lastReadAt > existing.lastReadAt ? incoming.lastReadAt : existing.lastReadAt,
          });
          results.readingHistory.updated += 1;
        }
      }

      // 7. Listening History
      for (const incoming of payload.listeningHistory) {
        const existing = await targetDb.listeningHistory.get(incoming.id);
        if (!existing) {
          await targetDb.listeningHistory.put(incoming);
          results.listeningHistory.inserted += 1;
        } else {
          await targetDb.listeningHistory.put({
            id: incoming.id,
            completed: existing.completed || incoming.completed,
            score: Math.max(existing.score ?? 0, incoming.score ?? 0) || undefined,
            lastListenedAt:
              incoming.lastListenedAt > existing.lastListenedAt ? incoming.lastListenedAt : existing.lastListenedAt,
          });
          results.listeningHistory.updated += 1;
        }
      }

      // 8. Conversation History (preserve optional Phase 6 scenario progress fields)
      for (const incoming of payload.conversationHistory) {
        const existing = await targetDb.conversationHistory.get(incoming.id);
        if (!existing) {
          await targetDb.conversationHistory.put(incoming);
          results.conversationHistory.inserted += 1;
        } else {
          const incomingNewer = incoming.lastPracticedAt > existing.lastPracticedAt;
          await targetDb.conversationHistory.put({
            ...(incomingNewer ? existing : incoming),
            ...(incomingNewer ? incoming : existing),
            id: incoming.id,
            completed: existing.completed || incoming.completed,
            mode: incomingNewer ? incoming.mode : existing.mode,
            lastPracticedAt: incomingNewer ? incoming.lastPracticedAt : existing.lastPracticedAt,
            rolePlayCompleted: Boolean(existing.rolePlayCompleted || incoming.rolePlayCompleted) || undefined,
            listeningCompleted: Boolean(existing.listeningCompleted || incoming.listeningCompleted) || undefined,
            activityScore:
              Math.max(existing.activityScore ?? 0, incoming.activityScore ?? 0) ||
              existing.activityScore ||
              incoming.activityScore,
            comprehensionScore:
              Math.max(existing.comprehensionScore ?? 0, incoming.comprehensionScore ?? 0) ||
              existing.comprehensionScore ||
              incoming.comprehensionScore,
            attempts: Math.max(existing.attempts ?? 0, incoming.attempts ?? 0) || undefined,
            savedVocabIds: Array.from(
              new Set([...(existing.savedVocabIds ?? []), ...(incoming.savedVocabIds ?? [])])
            ),
            difficultExpressions: Array.from(
              new Set([...(existing.difficultExpressions ?? []), ...(incoming.difficultExpressions ?? [])])
            ),
            rolePlayCharacterIds: Array.from(
              new Set([...(existing.rolePlayCharacterIds ?? []), ...(incoming.rolePlayCharacterIds ?? [])])
            ),
          });
          results.conversationHistory.updated += 1;
        }
      }

      // 9. AI Content
      for (const incoming of payload.aiContent) {
        const existing = await targetDb.aiContent.get(incoming.id);
        if (existing) {
          results.aiContent.skippedDuplicates += 1;
        } else {
          await targetDb.aiContent.put(incoming);
          results.aiContent.inserted += 1;
        }
      }

      // 10. Legacy Archive (never drop retired English-track records)
      for (const incoming of payload.legacyArchive) {
        const existing = await targetDb.legacyArchive.get(incoming.id);
        if (existing) {
          results.legacyArchive.skippedDuplicates += 1;
        } else {
          await targetDb.legacyArchive.put(incoming);
          results.legacyArchive.inserted += 1;
        }
      }

      // 11. Lesson Sessions (keep newer lastActivityAt or higher currentAttempt)
      for (const incoming of payload.lessonSessions) {
        const existing = await targetDb.lessonSessions.get(incoming.lessonId);
        if (!existing) {
          await targetDb.lessonSessions.put(incoming);
          results.lessonSessions.inserted += 1;
        } else if (
          incoming.currentAttempt > existing.currentAttempt ||
          (incoming.currentAttempt === existing.currentAttempt &&
            incoming.lastActivityAt > existing.lastActivityAt)
        ) {
          await targetDb.lessonSessions.put(incoming);
          results.lessonSessions.updated += 1;
        } else {
          results.lessonSessions.skippedDuplicates += 1;
        }
      }

      // 12. Exercise Attempts (deduplicate by stable fingerprint)
      const existingAttempts = await targetDb.exerciseAttempts.toArray();
      const attemptFps = new Set(existingAttempts.map(exerciseAttemptFingerprint));
      const newAttempts = [];
      for (const incoming of payload.exerciseAttempts) {
        const fp = exerciseAttemptFingerprint(incoming);
        if (attemptFps.has(fp)) {
          results.exerciseAttempts.skippedDuplicates += 1;
          continue;
        }
        attemptFps.add(fp);
        const { id: _dropId, ...withoutId } = incoming;
        newAttempts.push(withoutId);
      }
      if (newAttempts.length) {
        await targetDb.exerciseAttempts.bulkAdd(newAttempts);
        results.exerciseAttempts.inserted = newAttempts.length;
      }

      // 13. Assessment History (deduplicate by id)
      for (const incoming of payload.assessmentHistory) {
        const existing = await targetDb.assessmentHistory.get(incoming.id);
        if (existing) {
          results.assessmentHistory.skippedDuplicates += 1;
        } else {
          await targetDb.assessmentHistory.put(incoming);
          results.assessmentHistory.inserted += 1;
        }
      }
    });
  } catch (err) {
    if (isQuotaExceededError(err)) {
      return {
        ok: false,
        error: 'Storage quota exceeded. Import was rolled back and your existing data is unchanged.',
      };
    }
    return {
      ok: false,
      error: 'Import failed and was rolled back. Your existing data is unchanged.',
    };
  }

  const totalInserted = BACKUP_TABLE_KEYS.reduce((s, k) => s + results[k].inserted, 0);
  const totalUpdated = BACKUP_TABLE_KEYS.reduce((s, k) => s + results[k].updated, 0);
  const totalSkippedDuplicates = BACKUP_TABLE_KEYS.reduce((s, k) => s + results[k].skippedDuplicates, 0);

  return {
    ok: true,
    mode,
    migratedFromVersion,
    archivedDuringMigration,
    tables: results,
    totalInserted,
    totalUpdated,
    totalSkippedDuplicates,
  };
}
