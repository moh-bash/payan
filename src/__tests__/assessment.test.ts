import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import {
  ASSESSMENT_QUESTION_BANK,
  PLACEMENT_BLUEPRINT,
} from '../data/assessments/questionBank';
import {
  createAdaptiveSession,
  difficultyToLevel,
  finalizeAssessmentResult,
  selectNextQuestion,
  submitAdaptiveAnswer,
} from '../lib/assessment/engine';
import {
  compareAssessments,
  createLevelAssessmentBlueprint,
  createRemediationBlueprint,
  createUnitAssessmentBlueprint,
  toAssessmentHistoryRecord,
} from '../lib/assessment/ongoing';
import { scoreAssessmentResponse } from '../lib/assessment/scoring';
import {
  getOptionalAIAssessmentAdapter,
  registerOptionalAIAssessmentAdapter,
} from '../lib/assessment/aiAdapter';
import { BayanDatabase, exportAllDataAsJson } from '../lib/database/db';
import { importBackupData, previewBackupImport } from '../lib/database/backup';
import { getLocalizedValue } from '../lib/curriculum/localize';
import type { ExerciseAttemptRecord } from '../types';

function runSimulatedLearner(
  mode: 'beginner' | 'intermediate' | 'advanced' | 'uneven' | 'all-skip',
  audioAvailable = true
) {
  let state = createAdaptiveSession({
    blueprint: PLACEMENT_BLUEPRINT,
    questionBank: ASSESSMENT_QUESTION_BANK,
    startingLevel: mode === 'advanced' ? 'B2' : mode === 'intermediate' ? 'A2' : 'A0',
    audioAvailable,
  });

  let guard = 0;
  while (!state.isComplete && state.currentQuestionId && guard < 30) {
    guard += 1;
    const q = ASSESSMENT_QUESTION_BANK.find((item) => item.id === state.currentQuestionId)!;

    if (mode === 'all-skip') {
      state = submitAdaptiveAnswer(
        state,
        { questionId: q.id, skipped: true, timeSpentSeconds: 3 },
        ASSESSMENT_QUESTION_BANK
      );
      continue;
    }

    const shouldBeCorrect =
      mode === 'advanced'
        ? q.difficulty <= 6.2
        : mode === 'intermediate'
          ? q.difficulty <= 3.5
          : mode === 'uneven'
            ? q.dimension === 'script-reading' || q.dimension === 'vocabulary'
            : q.difficulty <= 1.2;

    if (q.options && q.correctOptionId) {
      const wrongOpt = q.options.find((o) => o.id !== q.correctOptionId)?.id ?? 'wrong';
      state = submitAdaptiveAnswer(
        state,
        {
          questionId: q.id,
          selectedOptionId: shouldBeCorrect ? q.correctOptionId : wrongOpt,
          timeSpentSeconds: 12,
        },
        ASSESSMENT_QUESTION_BANK
      );
    } else if (q.type === 'word-matching' && q.matchingPairs) {
      state = submitAdaptiveAnswer(
        state,
        {
          questionId: q.id,
          matchedPairs: q.matchingPairs.map((p, i) => ({
            leftId: p.id,
            rightId: shouldBeCorrect ? p.id : q.matchingPairs![(i + 1) % q.matchingPairs!.length].id,
          })),
          timeSpentSeconds: 20,
        },
        ASSESSMENT_QUESTION_BANK
      );
    } else if (q.type === 'sentence-order' && q.correctOrder) {
      state = submitAdaptiveAnswer(
        state,
        {
          questionId: q.id,
          orderedWords: shouldBeCorrect ? q.correctOrder : [...q.correctOrder].reverse(),
          timeSpentSeconds: 15,
        },
        ASSESSMENT_QUESTION_BANK
      );
    } else {
      state = submitAdaptiveAnswer(
        state,
        {
          questionId: q.id,
          textAnswer: shouldBeCorrect
            ? q.correctAnswer ?? (q.requiredKeywords ? q.requiredKeywords.join(' ') : 'العربية')
            : 'كلمة غير صحيحة',
          timeSpentSeconds: 20,
        },
        ASSESSMENT_QUESTION_BANK
      );
    }
  }

  return finalizeAssessmentResult({
    state,
    explanationLanguage: 'en',
  });
}

describe('Phase 3 Adaptive Arabic Assessment Engine', () => {
  it('contains rich A0–C2 Arabic items spanning all 6 dimensions and 11 question types', () => {
    const dims = new Set(ASSESSMENT_QUESTION_BANK.map((q) => q.dimension));
    const types = new Set(ASSESSMENT_QUESTION_BANK.map((q) => q.type));
    const levels = new Set(ASSESSMENT_QUESTION_BANK.map((q) => q.level));

    expect(dims.size).toBe(6);
    expect(types.size).toBe(11);
    expect(levels.has('A0')).toBe(true);
    expect(levels.has('A1')).toBe(true);
    expect(levels.has('A2')).toBe(true);
    expect(levels.has('B1')).toBe(true);
    expect(levels.has('B2')).toBe(true);
    expect(levels.has('C1')).toBe(true);
    expect(levels.has('C2')).toBe(true);
  });

  it('scores Arabic variants, tashkīl-free input, matching partial credit, sentence order, and skips accurately', () => {
    const fillQ = ASSESSMENT_QUESTION_BANK.find((q) => q.id === 'aq-voc-a2-1')!;
    expect(scoreAssessmentResponse(fillQ, { questionId: fillQ.id, textAnswer: 'الماء' }).isCorrect).toBe(true);
    expect(scoreAssessmentResponse(fillQ, { questionId: fillQ.id, textAnswer: 'الْمَاءِ' }).isCorrect).toBe(true);

    const matchQ = ASSESSMENT_QUESTION_BANK.find((q) => q.id === 'aq-voc-a0-1')!;
    const partial = scoreAssessmentResponse(matchQ, {
      questionId: matchQ.id,
      matchedPairs: [
        { leftId: 'p1', rightId: 'p1' },
        { leftId: 'p2', rightId: 'p2' },
        { leftId: 'p3', rightId: 'p4' },
        { leftId: 'p4', rightId: 'p3' },
      ],
    });
    expect(partial.isCorrect).toBe(false);
    expect(partial.scoreRatio).toBe(0.5);

    const orderQ = ASSESSMENT_QUESTION_BANK.find((q) => q.id === 'aq-wr-a1-1')!;
    expect(
      scoreAssessmentResponse(orderQ, {
        questionId: orderQ.id,
        orderedWords: ['هٰذَا', 'الْبَيْتُ', 'كَبِيرٌ'],
      }).isCorrect
    ).toBe(true);

    const skipped = scoreAssessmentResponse(fillQ, { questionId: fillQ.id, skipped: true });
    expect(skipped.skipped).toBe(true);
    expect(skipped.isCorrect).toBe(false);
    expect(skipped.scoreRatio).toBe(0);
  });

  it('handles empty question banks and missing Arabic audio gracefully', () => {
    const emptyState = createAdaptiveSession({
      blueprint: PLACEMENT_BLUEPRINT,
      questionBank: [],
    });
    expect(emptyState.isComplete).toBe(true);
    expect(emptyState.stopReason).toBe('bank-exhausted');

    const noAudioState = createAdaptiveSession({
      blueprint: PLACEMENT_BLUEPRINT,
      questionBank: ASSESSMENT_QUESTION_BANK,
      audioAvailable: false,
    });
    const next = selectNextQuestion(noAudioState, ASSESSMENT_QUESTION_BANK);
    expect(next?.type).not.toBe('listening-comprehension');
  });

  it('places beginner, intermediate, and advanced learners distinctly and avoids wild jumps', () => {
    const beginner = runSimulatedLearner('beginner');
    const intermediate = runSimulatedLearner('intermediate');
    const advanced = runSimulatedLearner('advanced');

    expect(['A0', 'A1']).toContain(beginner.estimatedLevel);
    expect(['A2', 'B1']).toContain(intermediate.estimatedLevel);
    expect(['B2', 'C1', 'C2']).toContain(advanced.estimatedLevel);
    expect(difficultyToLevel(1.2)).toBe('A0');
    expect(difficultyToLevel(6.7)).toBe('C2');
  });

  it('reports uneven skill profiles and explicit insufficient evidence when questions are skipped', () => {
    const uneven = runSimulatedLearner('uneven');
    expect(uneven.skillEstimates['script-reading'].accuracyPct).toBeGreaterThan(
      uneven.skillEstimates.grammar.accuracyPct ?? 0
    );

    const skipped = runSimulatedLearner('all-skip');
    expect(skipped.estimatedLevel).toBe('A0');
    expect(skipped.confidence).toBe('low');
    expect(skipped.overallAccuracyPct).toBeNull();
    expect(skipped.skillEstimates['script-reading'].evidenceStatus).toBe('insufficient-evidence');
    expect(skipped.skillEstimates.listening.evidenceStatus).toBe('insufficient-evidence');
  });

  it('links assessment results to Phase 2 curriculum without auto-marking skipped lessons mastered', () => {
    const res = runSimulatedLearner('intermediate');
    expect(res.guidance.immediateStartLessonIds.length).toBeGreaterThan(0);
    const values = Object.values(res.guidance.lessonClassifications);
    expect(values.includes('completed')).toBe(false);
    expect(values.some((v) => v === 'inferred' || v === 'demonstrated')).toBe(true);
    expect(getLocalizedValue(res.summary, 'fr')).toContain(res.estimatedLevel);
  });

  it('supports ongoing unit/level/remediation blueprints, history comparison, and optional AI adapter slot', () => {
    const unitBp = createUnitAssessmentBlueprint('ar-u1', 'A0');
    expect(unitBp.targetUnitId).toBe('ar-u1');

    const levelBp = createLevelAssessmentBlueprint('A2');
    expect(levelBp.targetLevel).toBe('A2');

    const attempts: ExerciseAttemptRecord[] = [
      {
        lessonId: 'ar-l4',
        attemptNumber: 1,
        exerciseId: 'e1',
        exerciseType: 'grammar',
        skill: 'grammar',
        conceptKey: 'concept:nominal-sentence',
        isCorrect: false,
        submittedAnswer: 'x',
        timestamp: new Date().toISOString(),
      },
      {
        lessonId: 'ar-l4',
        attemptNumber: 2,
        exerciseId: 'e2',
        exerciseType: 'grammar',
        skill: 'grammar',
        conceptKey: 'concept:nominal-sentence',
        isCorrect: false,
        submittedAnswer: 'y',
        timestamp: new Date().toISOString(),
      },
    ];
    const remBp = createRemediationBlueprint(attempts);
    expect(remBp?.focusConceptKeys).toContain('concept:nominal-sentence');

    const r1 = toAssessmentHistoryRecord(runSimulatedLearner('beginner'));
    const r2 = toAssessmentHistoryRecord(runSimulatedLearner('intermediate'));
    expect(compareAssessments(r1, r2).levelDelta).toBeGreaterThan(0);

    expect(getOptionalAIAssessmentAdapter()).toBeNull();
    registerOptionalAIAssessmentAdapter({ id: 'mock-optional' });
    expect(getOptionalAIAssessmentAdapter()?.id).toBe('mock-optional');
    registerOptionalAIAssessmentAdapter(null);
  });

  it('persists assessmentHistory in Dexie v4 and round-trips through v4 backup export/import', async () => {
    const dbA = new BayanDatabase(`bayan_test_v4_a_${Date.now()}`);
    const dbB = new BayanDatabase(`bayan_test_v4_b_${Date.now()}`);
    const record = toAssessmentHistoryRecord(runSimulatedLearner('beginner'));

    await dbA.assessmentHistory.put(record);
    const json = await exportAllDataAsJson(dbA);

    const preview = await previewBackupImport(json, dbB);
    expect(preview.ok).toBe(true);
    if (preview.ok) {
      expect(preview.schemaVersion).toBe(4);
      expect(preview.tables.assessmentHistory.incoming).toBe(1);
    }

    const imported = await importBackupData(json, 'merge', dbB);
    expect(imported.ok).toBe(true);
    const loaded = await dbB.assessmentHistory.get(record.id);
    expect(loaded?.estimatedLevel).toBe(record.estimatedLevel);

    await dbA.delete();
    await dbB.delete();
  });
});
