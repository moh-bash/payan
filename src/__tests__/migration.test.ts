import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { afterEach, describe, expect, it } from 'vitest';
import { BayanDatabase } from '../lib/database/db';
import { migrateLegacyProfile, partitionLegacyDataset } from '../lib/database/migration';

const createdDbNames: string[] = [];

function trackDbName(prefix: string): string {
  const name = `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  createdDbNames.push(name);
  return name;
}

afterEach(async () => {
  while (createdDbNames.length > 0) {
    const name = createdDbNames.pop()!;
    await Dexie.delete(name);
  }
});

describe('Phase 1 Arabic-only migration & zero silent data loss', () => {
  it('migrateLegacyProfile preserves learner progress and archives ar-to-en / preferredTtsVoiceEn metadata', () => {
    const { profile, archive } = migrateLegacyProfile(
      {
        id: 'default',
        name: 'Salma',
        nativeLanguage: 'ar',
        learningDirection: 'ar-to-en',
        currentLevel: 'B1',
        dailyGoalMinutes: 30,
        interests: ['reading'],
        onboardingCompleted: true,
        xp: 720,
        streakDays: 11,
        longestStreak: 19,
        lastActiveDate: '2026-12-20',
        createdAt: '2026-10-01T00:00:00.000Z',
        theme: 'dark',
        showDiacritics: true,
        showTransliteration: false,
        preferredTtsVoiceAr: 'Tariq',
        preferredTtsVoiceEn: 'Samantha',
        ttsRate: 0.9,
      },
      '2026-12-21T00:00:00.000Z'
    );

    expect(profile.targetLanguage).toBe('ar');
    expect(profile.nativeLanguage).toBe('ar');
    expect(profile.xp).toBe(720);
    expect(profile.streakDays).toBe(11);
    expect(profile.longestStreak).toBe(19);
    expect(profile.theme).toBe('dark');
    expect(profile.preferredTtsVoiceAr).toBe('Tariq');
    expect('learningDirection' in profile).toBe(false);
    expect('preferredTtsVoiceEn' in profile).toBe(false);

    expect(archive).toBeDefined();
    expect(archive?.kind).toBe('profile-meta');
    expect(archive?.reason).toBe('english-learning-track-retired');
    expect(archive?.payload).toEqual({
      previousLearningDirection: 'ar-to-en',
      previousPreferredTtsVoiceEn: 'Samantha',
      previousNativeLanguage: 'ar',
    });
  });

  it('migrateLegacyProfile accepts fr and es interface languages and falls back invalid codes to en', () => {
    const frRes = migrateLegacyProfile({
      id: 'fr-user',
      name: 'Camille',
      nativeLanguage: 'fr',
      currentLevel: 'A0',
      dailyGoalMinutes: 15,
      onboardingCompleted: true,
      xp: 0,
      streakDays: 0,
      longestStreak: 0,
      lastActiveDate: '2026-12-21',
      createdAt: '2026-12-21T00:00:00.000Z',
      theme: 'light',
      showDiacritics: true,
      showTransliteration: true,
      ttsRate: 1,
    });
    expect(frRes.profile.nativeLanguage).toBe('fr');
    expect(frRes.archive).toBeUndefined();

    const invalidRes = migrateLegacyProfile({
      id: 'x-user',
      name: 'Guest',
      nativeLanguage: 'de',
      currentLevel: 'A0',
      dailyGoalMinutes: 15,
      onboardingCompleted: false,
      xp: 0,
      streakDays: 0,
      longestStreak: 0,
      lastActiveDate: '2026-12-21',
      createdAt: '2026-12-21T00:00:00.000Z',
      theme: 'light',
      showDiacritics: true,
      showTransliteration: true,
      ttsRate: 1,
    });
    expect(invalidRes.profile.nativeLanguage).toBe('en');
  });

  it('partitionLegacyDataset is idempotent and archives every retired English-track record without loss', () => {
    const input = {
      profile: [
        {
          id: 'default',
          name: 'Nadia',
          nativeLanguage: 'es',
          learningDirection: 'ar-to-en' as const,
          currentLevel: 'A1' as const,
          dailyGoalMinutes: 15,
          onboardingCompleted: true,
          xp: 120,
          streakDays: 2,
          longestStreak: 5,
          lastActiveDate: '2026-12-20',
          createdAt: '2026-12-01T00:00:00.000Z',
          theme: 'light' as const,
          showDiacritics: true,
          showTransliteration: true,
          preferredTtsVoiceEn: 'Alex',
          ttsRate: 0.95,
        },
      ],
      lessonProgress: [
        { lessonId: 'ar-l1', completed: true, bestScore: 90, attempts: 1, timeSpentSeconds: 180 },
        { lessonId: 'bk1-l2', completed: true, bestScore: 85, attempts: 1, timeSpentSeconds: 200 },
        { lessonId: 'en-l1', completed: true, bestScore: 80, attempts: 1, timeSpentSeconds: 150 },
      ],
      vocabulary: [
        {
          id: 'ar-v-1',
          word: 'قَلَمٌ',
          translation: 'pen',
          direction: 'en-to-ar' as const,
          pronunciation: 'qalam',
          partOfSpeech: 'noun',
          exampleSentence: '',
          exampleTranslation: '',
          level: 'A0' as const,
          topic: 'School',
        },
        {
          id: 'en-v-1',
          word: 'apple',
          translation: 'تفاحة',
          direction: 'ar-to-en' as const,
          pronunciation: 'apple',
          partOfSpeech: 'noun',
          exampleSentence: '',
          exampleTranslation: '',
          level: 'A0' as const,
          topic: 'Food',
        },
        {
          id: 'user-en-42',
          word: 'notebook',
          translation: 'دفتر',
          pronunciation: 'notebook',
          partOfSpeech: 'noun',
          exampleSentence: '',
          exampleTranslation: '',
          level: 'A1' as const,
          topic: 'School',
        },
      ],
      bookmarks: [
        { id: 'lesson:ar-l1', kind: 'lesson' as const, refId: 'ar-l1', title: 'Arabic 1', createdAt: '2026-12-01T00:00:00.000Z' },
        { id: 'lesson:en-l1', kind: 'lesson' as const, refId: 'en-l1', title: 'English 1', createdAt: '2026-12-01T00:00:00.000Z' },
      ],
      readingHistory: [
        { id: 'read-ar-1', completed: true, score: 90, lastReadAt: '2026-12-02T00:00:00.000Z' },
        { id: 'read-en-1', completed: true, score: 75, lastReadAt: '2026-12-02T00:00:00.000Z' },
      ],
      listeningHistory: [
        { id: 'lis-ar-1', completed: true, score: 85, lastListenedAt: '2026-12-03T00:00:00.000Z' },
        { id: 'lis-en-1', completed: true, score: 80, lastListenedAt: '2026-12-03T00:00:00.000Z' },
      ],
      conversationHistory: [
        { id: 'conv-ar-1', completed: true, mode: 'guided' as const, lastPracticedAt: '2026-12-04T00:00:00.000Z' },
        { id: 'conv-en-1', completed: true, mode: 'free' as const, lastPracticedAt: '2026-12-04T00:00:00.000Z' },
      ],
      aiContent: [
        { id: 'ai-ar-1', createdAt: '2026-12-05T00:00:00.000Z', kind: 'vocabulary' as const, direction: 'en-to-ar' as const, title: 'Arabic', payload: {} },
        { id: 'ai-en-1', createdAt: '2026-12-05T00:00:00.000Z', kind: 'grammar' as const, direction: 'ar-to-en' as const, title: 'English', payload: {} },
      ],
    };

    const first = partitionLegacyDataset(input, '2026-12-21T00:00:00.000Z');
    expect(first.profiles).toHaveLength(1);
    expect(first.profiles[0].nativeLanguage).toBe('es');
    expect(first.profiles[0].targetLanguage).toBe('ar');
    expect(first.lessonProgress.map((l) => l.lessonId)).toEqual(['ar-l1', 'bk1-l2']);
    expect(first.vocabulary.map((v) => v.id)).toEqual(['ar-v-1']);
    expect(first.vocabulary[0].targetLanguage).toBe('ar');
    expect('direction' in first.vocabulary[0]).toBe(false);
    expect(first.bookmarks.map((b) => b.id)).toEqual(['lesson:ar-l1']);
    expect(first.readingHistory.map((r) => r.id)).toEqual(['read-ar-1']);
    expect(first.listeningHistory.map((l) => l.id)).toEqual(['lis-ar-1']);
    expect(first.conversationHistory.map((c) => c.id)).toEqual(['conv-ar-1']);
    expect(first.aiContent.map((a) => a.id)).toEqual(['ai-ar-1']);
    // 1 profile-meta + 1 en-l1 + 2 vocab + 1 bookmark + 1 reading + 1 listening + 1 conv + 1 ai = 9
    expect(first.archived).toHaveLength(9);

    // Running again on already-migrated output must be idempotent
    const second = partitionLegacyDataset(
      {
        profile: first.profiles,
        lessonProgress: first.lessonProgress,
        vocabulary: first.vocabulary,
        bookmarks: first.bookmarks,
        readingHistory: first.readingHistory,
        listeningHistory: first.listeningHistory,
        conversationHistory: first.conversationHistory,
        aiContent: first.aiContent,
        legacyArchive: first.archived,
      },
      '2026-12-22T00:00:00.000Z'
    );
    expect(second.archived).toHaveLength(9);
  });

  it('upgrades a real Dexie v1 database to v2 keeping Arabic active and archiving English records', async () => {
    const dbName = trackDbName('bayan_v1_to_v2');

    // Step 1: Seed a genuine v1 Dexie database
    const v1 = new Dexie(dbName);
    v1.version(1).stores({
      profile: 'id',
      lessonProgress: 'lessonId, completed',
      vocabulary: 'id, direction, status, nextReviewDate, topic, word',
      activityLogs: '++id, date, kind',
      bookmarks: 'id, kind, refId',
      readingHistory: 'id, completed',
      listeningHistory: 'id, completed',
      conversationHistory: 'id, completed',
      aiContent: 'id, kind, direction, createdAt',
    });
    await v1.open();
    await v1.table('profile').put({
      id: 'default',
      name: 'Omar',
      nativeLanguage: 'ar',
      learningDirection: 'ar-to-en',
      currentLevel: 'A2',
      dailyGoalMinutes: 20,
      interests: ['everyday'],
      onboardingCompleted: true,
      xp: 340,
      streakDays: 5,
      longestStreak: 9,
      lastActiveDate: '2026-12-20',
      createdAt: '2026-11-15T00:00:00.000Z',
      theme: 'dark',
      showDiacritics: true,
      showTransliteration: true,
      preferredTtsVoiceAr: 'Majed',
      preferredTtsVoiceEn: 'Samantha',
      ttsRate: 0.95,
    });
    await v1.table('lessonProgress').bulkPut([
      { lessonId: 'ar-l1', completed: true, bestScore: 92, attempts: 1, timeSpentSeconds: 200 },
      { lessonId: 'en-l1', completed: true, bestScore: 84, attempts: 1, timeSpentSeconds: 180 },
    ]);
    await v1.table('vocabulary').bulkPut([
      {
        id: 'ar-v-1',
        word: 'سَلَامٌ',
        translation: 'peace',
        direction: 'en-to-ar',
        pronunciation: 'salām',
        partOfSpeech: 'noun',
        exampleSentence: '',
        exampleTranslation: '',
        level: 'A0',
        topic: 'Greetings',
      },
      {
        id: 'en-v-1',
        word: 'morning',
        translation: 'صباح',
        direction: 'ar-to-en',
        pronunciation: 'morning',
        partOfSpeech: 'noun',
        exampleSentence: '',
        exampleTranslation: '',
        level: 'A0',
        topic: 'Time',
      },
    ]);
    await v1.table('bookmarks').bulkPut([
      { id: 'reading:read-ar-1', kind: 'reading', refId: 'read-ar-1', title: 'Arabic Reading', createdAt: '2026-12-01T00:00:00.000Z' },
      { id: 'reading:read-en-1', kind: 'reading', refId: 'read-en-1', title: 'English Reading', createdAt: '2026-12-01T00:00:00.000Z' },
    ]);
    await v1.table('readingHistory').bulkPut([
      { id: 'read-ar-1', completed: true, score: 95, lastReadAt: '2026-12-05T00:00:00.000Z' },
      { id: 'read-en-1', completed: true, score: 80, lastReadAt: '2026-12-05T00:00:00.000Z' },
    ]);
    await v1.table('listeningHistory').bulkPut([
      { id: 'lis-ar-1', completed: true, score: 88, lastListenedAt: '2026-12-06T00:00:00.000Z' },
      { id: 'lis-en-1', completed: true, score: 77, lastListenedAt: '2026-12-06T00:00:00.000Z' },
    ]);
    await v1.table('conversationHistory').bulkPut([
      { id: 'conv-ar-1', completed: true, mode: 'guided', lastPracticedAt: '2026-12-07T00:00:00.000Z' },
      { id: 'conv-en-1', completed: true, mode: 'free', lastPracticedAt: '2026-12-07T00:00:00.000Z' },
    ]);
    await v1.table('aiContent').bulkPut([
      { id: 'ai-ar-1', createdAt: '2026-12-08T00:00:00.000Z', kind: 'grammar', direction: 'en-to-ar', title: 'Idafa', payload: {} },
      { id: 'ai-en-1', createdAt: '2026-12-08T00:00:00.000Z', kind: 'writing', direction: 'ar-to-en', title: 'Email', payload: {} },
    ]);
    v1.close();

    // Step 2: Reopen using v2 BayanDatabase to trigger .upgrade()
    const v2 = new BayanDatabase(dbName);
    await v2.open();

    const migratedProfile = await v2.profile.get('default');
    expect(migratedProfile?.targetLanguage).toBe('ar');
    expect(migratedProfile?.xp).toBe(340);
    expect(migratedProfile?.streakDays).toBe(5);
    expect(migratedProfile?.preferredTtsVoiceAr).toBe('Majed');
    expect((migratedProfile as unknown as Record<string, unknown>).learningDirection).toBeUndefined();
    expect((migratedProfile as unknown as Record<string, unknown>).preferredTtsVoiceEn).toBeUndefined();

    expect((await v2.lessonProgress.toArray()).map((x) => x.lessonId)).toEqual(['ar-l1']);
    expect((await v2.vocabulary.toArray()).map((x) => x.id)).toEqual(['ar-v-1']);
    expect((await v2.bookmarks.toArray()).map((x) => x.id)).toEqual(['reading:read-ar-1']);
    expect((await v2.readingHistory.toArray()).map((x) => x.id)).toEqual(['read-ar-1']);
    expect((await v2.listeningHistory.toArray()).map((x) => x.id)).toEqual(['lis-ar-1']);
    expect((await v2.conversationHistory.toArray()).map((x) => x.id)).toEqual(['conv-ar-1']);
    expect((await v2.aiContent.toArray()).map((x) => x.id)).toEqual(['ai-ar-1']);

    const archived = await v2.legacyArchive.toArray();
    // profile-meta + en-l1 + en-v-1 + reading:read-en-1 + read-en-1 + lis-en-1 + conv-en-1 + ai-en-1 = 8
    expect(archived).toHaveLength(8);
    expect(archived.every((r) => r.reason === 'english-learning-track-retired')).toBe(true);
    expect(archived.map((r) => r.id).sort()).toEqual([
      'aiContent:ai-en-1',
      'bookmarks:reading:read-en-1',
      'conversationHistory:conv-en-1',
      'lessonProgress:en-l1',
      'listeningHistory:lis-en-1',
      'profile-meta:default',
      'readingHistory:read-en-1',
      'vocabulary:en-v-1',
    ]);

    v2.close();
  });

  it('upgrades a Dexie v2 database to v3 preserving existing records and initializing session/attempt stores', async () => {
    const dbName = trackDbName('bayan_v2_to_v3');

    const v2 = new Dexie(dbName);
    v2.version(2).stores({
      profile: 'id',
      lessonProgress: 'lessonId, completed',
      vocabulary: 'id, targetLanguage, status, nextReviewDate, topic, word',
      activityLogs: '++id, date, kind, timestamp',
      bookmarks: 'id, kind, refId',
      readingHistory: 'id, completed',
      listeningHistory: 'id, completed',
      conversationHistory: 'id, completed',
      aiContent: 'id, kind, targetLanguage, createdAt',
      legacyArchive: 'id, kind, originalId, archivedAt',
    });
    await v2.open();
    await v2.table('lessonProgress').put({
      lessonId: 'ar-l1',
      completed: true,
      bestScore: 88,
      attempts: 1,
      timeSpentSeconds: 300,
    });
    await v2.table('legacyArchive').put({
      id: 'vocabulary:en-old',
      kind: 'vocabulary',
      originalId: 'en-old',
      reason: 'english-learning-track-retired',
      archivedAt: '2026-12-20T00:00:00.000Z',
      payload: { word: 'hello' },
    });
    v2.close();

    const v3 = new BayanDatabase(dbName);
    await v3.open();

    expect((await v3.lessonProgress.get('ar-l1'))?.bestScore).toBe(88);
    expect(await v3.legacyArchive.count()).toBe(1);
    expect(await v3.lessonSessions.count()).toBe(0);
    expect(await v3.exerciseAttempts.count()).toBe(0);

    await v3.lessonSessions.put({
      lessonId: 'ar-l2',
      currentStepIndex: 1,
      completedSectionIds: ['s1'],
      exerciseAnswers: {},
      exerciseResults: {},
      startedAt: '2026-12-21T00:00:00.000Z',
      lastActivityAt: '2026-12-21T00:01:00.000Z',
      timeSpentSeconds: 45,
      completionStatus: 'in-progress',
      currentAttempt: 1,
    });
    expect((await v3.lessonSessions.get('ar-l2'))?.currentStepIndex).toBe(1);

    v3.close();
  });
});
