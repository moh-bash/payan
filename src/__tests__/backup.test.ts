import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { BayanDatabase, clearAllLocalData, exportAllDataAsJson } from '../lib/database/db';
import { BACKUP_SCHEMA_VERSION, importBackupData, previewBackupImport } from '../lib/database/backup';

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
    targetLanguage: 'ar',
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
    lastScore: 85,
    attempts: 2,
    lastCompletedAt: '2026-12-19T12:00:00.000Z',
    lastAttemptAt: '2026-12-19T12:00:00.000Z',
    timeSpentSeconds: 420,
    needsReview: false,
    xpAwardedTotal: 60,
    rewardedAttemptIds: ['ar-l1:a1:init'],
  });

  await target.vocabulary.put({
    id: 'v-book',
    word: 'كِتَابٌ',
    translation: 'book',
    targetLanguage: 'ar',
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
    id: 'reading:read-ar-1',
    kind: 'reading',
    refId: 'read-ar-1',
    title: 'Morning Coffee',
    createdAt: '2026-12-18T08:00:00.000Z',
  });

  await target.readingHistory.put({
    id: 'read-ar-1',
    completed: true,
    score: 90,
    lastReadAt: '2026-12-18T08:30:00.000Z',
  });

  await target.listeningHistory.put({
    id: 'lis-ar-1',
    completed: true,
    score: 80,
    lastListenedAt: '2026-12-18T09:30:00.000Z',
  });

  await target.conversationHistory.put({
    id: 'conv-ar-1',
    completed: true,
    mode: 'guided',
    lastPracticedAt: '2026-12-18T10:30:00.000Z',
  });

  await target.aiContent.put({
    id: 'ai-1',
    createdAt: '2026-12-19T14:00:00.000Z',
    kind: 'grammar',
    targetLanguage: 'ar',
    title: 'Nominal sentence basics',
    payload: { summary: 'A nominal sentence starts with a noun.' },
  });

  await target.legacyArchive.put({
    id: 'vocabulary:en-v-1',
    kind: 'vocabulary',
    originalId: 'en-v-1',
    reason: 'english-learning-track-retired',
    archivedAt: '2026-12-20T11:00:00.000Z',
    payload: { id: 'en-v-1', word: 'hello', direction: 'ar-to-en' },
  });

  await target.lessonSessions.put({
    lessonId: 'ar-l2',
    currentStepIndex: 2,
    completedSectionIds: ['sec-1'],
    exerciseAnswers: {
      'ex-1': {
        exerciseId: 'ex-1',
        exerciseType: 'multiple-choice',
        selectedOptionId: 'a',
        isCorrect: true,
        firstAttemptCorrect: true,
        attempts: 1,
        submittedAt: '2026-12-20T12:00:00.000Z',
      },
    },
    exerciseResults: { 'ex-1': true },
    latestResults: { 'ex-1': true },
    startedAt: '2026-12-20T11:55:00.000Z',
    lastActivityAt: '2026-12-20T12:02:00.000Z',
    timeSpentSeconds: 185,
    completionStatus: 'in-progress',
    currentAttempt: 1,
    metadata: { showDiacritics: true, activeAttemptId: 'ar-l2:a1:seed' },
  });

  await target.exerciseAttempts.add({
    lessonId: 'ar-l2',
    attemptNumber: 1,
    exerciseId: 'ex-1',
    exerciseType: 'multiple-choice',
    skill: 'vocabulary',
    isCorrect: true,
    submittedAnswer: 'مَرْحَبًا',
    timeSpentMs: 4200,
    timestamp: '2026-12-20T12:00:00.000Z',
  });
}

describe('Backup export, validation, preview, and atomic restore (v3 / 12 tables)', () => {
  it('exports and replaces all 12 tables completely at schemaVersion 3', async () => {
    await seedFullDatabase(testDb);
    const json = await exportAllDataAsJson(testDb);
    const parsed = JSON.parse(json);
    expect(parsed.schemaVersion).toBe(BACKUP_SCHEMA_VERSION);
    expect(parsed.schemaVersion).toBe(4);

    await clearAllLocalData(testDb);
    expect(await testDb.profile.count()).toBe(0);
    expect(await testDb.lessonSessions.count()).toBe(0);
    expect(await testDb.exerciseAttempts.count()).toBe(0);
    expect(await testDb.legacyArchive.count()).toBe(0);

    const preview = await previewBackupImport(json, testDb);
    expect(preview.ok).toBe(true);
    if (!preview.ok) return;
    expect(preview.schemaVersion).toBe(4);
    expect(preview.totalIncoming).toBe(12);
    expect(preview.totalDuplicates).toBe(0);

    const result = await importBackupData(json, 'replace', testDb);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.totalInserted).toBe(12);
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
    expect(await testDb.legacyArchive.count()).toBe(1);
    expect(await testDb.lessonSessions.count()).toBe(1);
    expect(await testDb.exerciseAttempts.count()).toBe(1);
  });

  it('deduplicates vocabulary, logs, and exerciseAttempts while keeping newer lessonSessions on merge', async () => {
    await seedFullDatabase(testDb);
    const exported = JSON.parse(await exportAllDataAsJson(testDb));

    exported.vocabulary.push({
      id: 'v-book-dup',
      word: 'كتاب',
      translation: 'book',
      targetLanguage: 'ar',
      pronunciation: 'kitab',
      partOfSpeech: 'noun',
      exampleSentence: '',
      exampleTranslation: '',
      level: 'A1',
      topic: 'Education',
    });

    exported.lessonProgress[0].bestScore = 95;
    exported.profile[0].xp = 400;
    exported.lessonSessions[0].currentStepIndex = 4;
    exported.lessonSessions[0].lastActivityAt = '2026-12-20T12:10:00.000Z';

    const preview = await previewBackupImport(JSON.stringify(exported), testDb);
    expect(preview.ok).toBe(true);
    if (!preview.ok) return;
    expect(preview.tables.vocabulary.duplicates).toBe(2);
    expect(preview.tables.activityLogs.duplicates).toBe(1);
    expect(preview.tables.lessonSessions.duplicates).toBe(1);
    expect(preview.tables.exerciseAttempts.duplicates).toBe(1);

    const merged = await importBackupData(JSON.stringify(exported), 'merge', testDb);
    expect(merged.ok).toBe(true);
    if (!merged.ok) return;
    expect(merged.tables.vocabulary.skippedDuplicates).toBe(2);
    expect(merged.tables.exerciseAttempts.skippedDuplicates).toBe(1);
    expect(merged.tables.lessonSessions.updated).toBe(1);
    expect((await testDb.lessonSessions.get('ar-l2'))?.currentStepIndex).toBe(4);
    expect((await testDb.exerciseAttempts.toArray()).length).toBe(1);
    expect((await testDb.lessonProgress.get('ar-l1'))?.bestScore).toBe(95);
    expect((await testDb.profile.get('default'))?.xp).toBe(400);
  });

  it('migrates legacy v1 backups and v2 backups safely to v3', async () => {
    const legacyV1Backup = {
      schemaVersion: 1,
      exportedAt: '2026-12-15T12:00:00.000Z',
      app: 'bayan-language-studio',
      profile: [
        {
          id: 'default',
          name: 'Tariq',
          nativeLanguage: 'ar',
          learningDirection: 'ar-to-en',
          currentLevel: 'A2',
          dailyGoalMinutes: 25,
          interests: ['travel'],
          onboardingCompleted: true,
          xp: 500,
          streakDays: 8,
          longestStreak: 12,
          lastActiveDate: '2026-12-15',
          createdAt: '2026-11-01T10:00:00.000Z',
          theme: 'dark',
          showDiacritics: true,
          showTransliteration: false,
          preferredTtsVoiceAr: 'Majed',
          preferredTtsVoiceEn: 'Samantha',
          ttsRate: 0.9,
        },
      ],
      lessonProgress: [
        { lessonId: 'ar-l1', completed: true, bestScore: 90, attempts: 1, timeSpentSeconds: 300 },
        { lessonId: 'en-l1', completed: true, bestScore: 88, attempts: 1, timeSpentSeconds: 240 },
      ],
      vocabulary: [
        {
          id: 'ar-v-1',
          word: 'مَرْحَبًا',
          translation: 'hello',
          direction: 'en-to-ar',
          pronunciation: 'marhaban',
          partOfSpeech: 'interjection',
          exampleSentence: 'مَرْحَبًا بِكَ',
          exampleTranslation: 'Welcome',
          level: 'A0',
          topic: 'Greetings',
        },
        {
          id: 'en-v-1',
          word: 'breakfast',
          translation: 'فطور',
          direction: 'ar-to-en',
          pronunciation: 'brekfast',
          partOfSpeech: 'noun',
          exampleSentence: 'I eat breakfast.',
          exampleTranslation: 'أتناول الفطور.',
          level: 'A1',
          topic: 'Food',
        },
      ],
      activityLogs: [],
      bookmarks: [
        { id: 'lesson:en-l1', kind: 'lesson', refId: 'en-l1', title: 'English Lesson 1', createdAt: '2026-12-10T00:00:00.000Z' },
      ],
      readingHistory: [
        { id: 'read-en-1', completed: true, score: 80, lastReadAt: '2026-12-11T00:00:00.000Z' },
      ],
      listeningHistory: [
        { id: 'lis-en-1', completed: true, score: 75, lastListenedAt: '2026-12-12T00:00:00.000Z' },
      ],
      conversationHistory: [
        { id: 'conv-en-1', completed: true, mode: 'guided', lastPracticedAt: '2026-12-13T00:00:00.000Z' },
      ],
      aiContent: [
        { id: 'ai-en-1', createdAt: '2026-12-14T00:00:00.000Z', kind: 'grammar', direction: 'ar-to-en', title: 'Past simple', payload: {} },
      ],
    };

    const previewV1 = await previewBackupImport(JSON.stringify(legacyV1Backup), testDb);
    expect(previewV1.ok).toBe(true);
    if (!previewV1.ok) return;
    expect(previewV1.migratedFromVersion).toBe(1);
    expect(previewV1.archivedDuringMigration).toBe(8);
    expect(previewV1.payload.lessonSessions).toEqual([]);
    expect(previewV1.payload.exerciseAttempts).toEqual([]);

    const v2Backup = {
      schemaVersion: 2,
      exportedAt: '2026-12-20T12:00:00.000Z',
      app: 'bayan-language-studio',
      profile: [],
      lessonProgress: [
        { lessonId: 'ar-l1', completed: true, bestScore: 80, attempts: 1, timeSpentSeconds: 180 },
      ],
      vocabulary: [],
      activityLogs: [],
      bookmarks: [],
      readingHistory: [],
      listeningHistory: [],
      conversationHistory: [],
      aiContent: [],
      legacyArchive: [],
    };
    const previewV2 = await previewBackupImport(JSON.stringify(v2Backup), testDb);
    expect(previewV2.ok).toBe(true);
    if (!previewV2.ok) return;
    expect(previewV2.migratedFromVersion).toBe(2);
    expect(previewV2.archivedDuringMigration).toBe(0);
    expect(previewV2.payload.schemaVersion).toBe(4);
  });

  it('rejects malformed or invalid backup payloads without altering existing data', async () => {
    await seedFullDatabase(testDb);

    const badJson = await previewBackupImport('{not valid json', testDb);
    expect(badJson.ok).toBe(false);

    const wrongApp = await previewBackupImport(
      JSON.stringify({ schemaVersion: 3, exportedAt: '2026-12-20T00:00:00Z', app: 'other-app' }),
      testDb
    );
    expect(wrongApp.ok).toBe(false);

    const invalidScore = await importBackupData(
      JSON.stringify({
        schemaVersion: 3,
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
    expect((await testDb.lessonProgress.get('ar-l1'))?.bestScore).toBe(85);
    expect(await testDb.lessonSessions.count()).toBe(1);
  });
});
