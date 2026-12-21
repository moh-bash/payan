import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { BayanDatabase, clearAllLocalData, exportAllDataAsJson } from '../lib/database/db';
import { importBackupData, previewBackupImport } from '../lib/database/backup';

let testDb: BayanDatabase;
let counter = 0;

beforeEach(() => {
  counter += 1;
  testDb = new BayanDatabase(`bayan_test_${Date.now()}_${counter}`);
});

afterEach(async () => {
  await testDb.delete();
});

async function seedFullDatabase(target: BayanDatabase) {
  await target.profile.put({
    id: 'default',
    name: 'Amira',
    nativeLanguage: 'en',
    learningDirection: 'en-to-ar',
    currentLevel: 'A1',
    dailyGoalMinutes: 20,
    interests: ['reading'],
    onboardingCompleted: true,
    xp: 250,
    streakDays: 4,
    longestStreak: 6,
    lastActiveDate: '2026-12-20',
    createdAt: '2026-12-01T10:00:00.000Z',
    theme: 'light',
    showDiacritics: true,
    showTransliteration: true,
    ttsRate: 0.95,
  });

  await target.lessonProgress.put({
    lessonId: 'ar-l1',
    completed: true,
    bestScore: 85,
    attempts: 2,
    lastCompletedAt: '2026-12-19T12:00:00.000Z',
    timeSpentSeconds: 420,
  });

  await target.vocabulary.put({
    id: 'v-book',
    word: 'كِتَابٌ',
    translation: 'book',
    direction: 'en-to-ar',
    pronunciation: 'kitāb',
    partOfSpeech: 'noun',
    exampleSentence: 'هَذَا كِتَابٌ مُفِيدٌ.',
    exampleTranslation: 'This is a useful book.',
    level: 'A1',
    topic: 'Education',
    status: 'reviewing',
    interval: 4,
    easeFactor: 2.5,
    repetitions: 2,
    correctCount: 3,
    incorrectCount: 0,
  });

  await target.activityLogs.add({
    date: '2026-12-20',
    timestamp: '2026-12-20T09:00:00.000Z',
    kind: 'lesson',
    title: 'Arabic Greetings',
    xpEarned: 50,
    minutesSpent: 7,
    score: 85,
  });

  await target.bookmarks.put({
    id: 'reading:ar-r1',
    kind: 'reading',
    refId: 'ar-r1',
    title: 'Morning Coffee',
    createdAt: '2026-12-18T08:00:00.000Z',
  });

  await target.readingHistory.put({
    id: 'ar-r1',
    completed: true,
    score: 90,
    lastReadAt: '2026-12-18T08:30:00.000Z',
  });

  await target.listeningHistory.put({
    id: 'ar-ls1',
    completed: true,
    score: 80,
    lastListenedAt: '2026-12-18T09:30:00.000Z',
  });

  await target.conversationHistory.put({
    id: 'ar-c1',
    completed: true,
    mode: 'guided',
    lastPracticedAt: '2026-12-18T10:30:00.000Z',
  });

  await target.aiContent.put({
    id: 'ai-1',
    createdAt: '2026-12-19T14:00:00.000Z',
    kind: 'grammar',
    direction: 'en-to-ar',
    title: 'Nominal sentence basics',
    payload: { summary: 'A nominal sentence starts with a noun.' },
  });
}

describe('Backup export, validation, preview, and atomic restore', () => {
  it('exports and replaces all 9 tables completely', async () => {
    await seedFullDatabase(testDb);
    const json = await exportAllDataAsJson(testDb);

    await clearAllLocalData(testDb);
    expect(await testDb.profile.count()).toBe(0);
    expect(await testDb.readingHistory.count()).toBe(0);
    expect(await testDb.listeningHistory.count()).toBe(0);
    expect(await testDb.conversationHistory.count()).toBe(0);
    expect(await testDb.aiContent.count()).toBe(0);

    const preview = await previewBackupImport(json, testDb);
    expect(preview.ok).toBe(true);
    if (!preview.ok) return;
    expect(preview.totalIncoming).toBe(9);
    expect(preview.totalDuplicates).toBe(0);

    const result = await importBackupData(json, 'replace', testDb);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.totalInserted).toBe(9);
    expect(result.totalSkippedDuplicates).toBe(0);

    expect(await testDb.profile.count()).toBe(1);
    expect(await testDb.lessonProgress.count()).toBe(1);
    expect(await testDb.vocabulary.count()).toBe(1);
    expect(await testDb.activityLogs.count()).toBe(1);
    expect(await testDb.bookmarks.count()).toBe(1);
    expect(await testDb.readingHistory.count()).toBe(1);
    expect(await testDb.listeningHistory.count()).toBe(1);
    expect(await testDb.conversationHistory.count()).toBe(1);
    expect(await testDb.aiContent.count()).toBe(1);
  });

  it('detects normalized Arabic vocabulary duplicates and activity log duplicates on merge', async () => {
    await seedFullDatabase(testDb);
    const exported = JSON.parse(await exportAllDataAsJson(testDb));

    // Add duplicate Arabic word without diacritics and different ID
    exported.vocabulary.push({
      id: 'v-book-dup',
      word: 'كتاب',
      translation: 'book',
      direction: 'en-to-ar',
      pronunciation: 'kitab',
      partOfSpeech: 'noun',
      exampleSentence: '',
      exampleTranslation: '',
      level: 'A1',
      topic: 'Education',
    });

    // Higher score in incoming lesson progress should win during merge
    exported.lessonProgress[0].bestScore = 95;
    exported.profile[0].xp = 400;

    const preview = await previewBackupImport(JSON.stringify(exported), testDb);
    expect(preview.ok).toBe(true);
    if (!preview.ok) return;
    expect(preview.tables.vocabulary.duplicates).toBe(2);
    expect(preview.tables.activityLogs.duplicates).toBe(1);

    const merged = await importBackupData(JSON.stringify(exported), 'merge', testDb);
    expect(merged.ok).toBe(true);
    if (!merged.ok) return;
    expect(merged.tables.vocabulary.skippedDuplicates).toBe(2);
    expect(merged.tables.activityLogs.skippedDuplicates).toBe(1);
    expect((await testDb.vocabulary.toArray()).length).toBe(1);
    expect((await testDb.activityLogs.toArray()).length).toBe(1);
    expect((await testDb.lessonProgress.get('ar-l1'))?.bestScore).toBe(95);
    expect((await testDb.profile.get('default'))?.xp).toBe(400);
  });

  it('rejects malformed or invalid backup payloads without altering existing data', async () => {
    await seedFullDatabase(testDb);

    const badJson = await previewBackupImport('{not valid json', testDb);
    expect(badJson.ok).toBe(false);

    const wrongApp = await previewBackupImport(
      JSON.stringify({ schemaVersion: 1, exportedAt: '2026-12-20T00:00:00Z', app: 'other-app' }),
      testDb
    );
    expect(wrongApp.ok).toBe(false);

    const invalidScore = await importBackupData(
      JSON.stringify({
        schemaVersion: 1,
        exportedAt: '2026-12-20T00:00:00Z',
        app: 'bayan-language-studio',
        lessonProgress: [
          {
            lessonId: 'ar-l1',
            completed: true,
            bestScore: 999,
            attempts: 1,
            timeSpentSeconds: 60,
          },
        ],
      }),
      'replace',
      testDb
    );
    expect(invalidScore.ok).toBe(false);
    // Existing data remains untouched
    expect((await testDb.lessonProgress.get('ar-l1'))?.bestScore).toBe(85);
    expect(await testDb.readingHistory.count()).toBe(1);
  });
});
