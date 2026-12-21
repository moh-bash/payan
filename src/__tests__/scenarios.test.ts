import { describe, expect, it } from 'vitest';
import { SCENARIO_UI } from '../config/scenarioI18n';
import { ALL_LESSONS, CURRICULUM_VOCAB } from '../data';
import {
  COMMUNICATION_SCENARIOS,
  FUNCTIONAL_ARABIC_ITEMS,
  SCENARIO_CATEGORIES,
} from '../data/scenarios/library';
import { VOCAB_TOPIC_COLLECTIONS } from '../data/vocabulary/metadata';
import { recommendScenarios } from '../lib/scenarios/recommendations';
import {
  computeActivityAggregateScore,
  computeScenarioStatus,
  evaluateArrangeDialogueActivity,
  evaluateBuildResponseActivity,
  evaluateMatchSpeakerActivity,
  evaluateScenarioOptionActivity,
} from '../lib/scenarios/scoring';
import { validateScenarioLibrary } from '../lib/scenarios/validation';
import { ConversationHistoryRecordSchema } from '../lib/validation/schemas';

describe('Phase 6: Real-World Arabic Communication & Scenarios', () => {
  it('validates all scenarios and functional Arabic items with zero schema or cross-reference errors', () => {
    const validVocabIds = new Set(CURRICULUM_VOCAB.map((v) => v.id));
    const validLessonIds = new Set(ALL_LESSONS.map((l) => l.id));
    const validCollectionIds = new Set(VOCAB_TOPIC_COLLECTIONS.map((c) => c.id));

    const report = validateScenarioLibrary(COMMUNICATION_SCENARIOS, FUNCTIONAL_ARABIC_ITEMS, {
      validVocabIds,
      validLessonIds,
      validCollectionIds,
    });

    const errors = report.issues.filter((i) => i.severity === 'error');
    const warnings = report.issues.filter((i) => i.severity === 'warning');

    expect(errors).toEqual([]);
    expect(warnings).toEqual([]);
    expect(report.valid).toBe(true);
    expect(report.checkedScenarios).toBeGreaterThanOrEqual(8);
    expect(report.checkedFunctionalItems).toBe(12);
  });

  it('includes all 8 required scenario categories and all 8 minimum sample scenarios', () => {
    expect(SCENARIO_CATEGORIES).toHaveLength(8);
    const ids = COMMUNICATION_SCENARIOS.map((s) => s.id);
    expect(ids).toEqual(
      expect.arrayContaining([
        'sc-meet-first-time',
        'sc-order-restaurant',
        'sc-shopping-store',
        'sc-asking-directions',
        'sc-visiting-doctor',
        'sc-doctor-nurse-patient',
        'sc-at-airport',
        'sc-university-classmate',
      ])
    );
  });

  it('includes a 3-character hospital scenario and educational-only disclaimers on healthcare scenarios', () => {
    const dnp = COMMUNICATION_SCENARIOS.find((s) => s.id === 'sc-doctor-nurse-patient');
    expect(dnp).toBeDefined();
    expect(dnp?.characters).toHaveLength(3);
    expect(dnp?.disclaimer?.en).toMatch(/educational/i);

    const healthcare = COMMUNICATION_SCENARIOS.filter((s) => s.category === 'healthcare-hospital');
    expect(healthcare.length).toBeGreaterThanOrEqual(2);
    for (const sc of healthcare) {
      expect(sc.disclaimer?.en).toBeTruthy();
      expect(sc.disclaimer?.ar).toBeTruthy();
    }
  });

  it('covers all 8 interactive conversation activity types across the scenario library', () => {
    const kinds = new Set(
      COMMUNICATION_SCENARIOS.flatMap((sc) => sc.activities.map((a) => a.kind))
    );
    expect(kinds).toEqual(
      new Set([
        'complete-conversation',
        'natural-response',
        'arrange-dialogue',
        'what-would-you-say',
        'match-speaker',
        'contextual-vocab',
        'build-response',
        'comprehension',
      ])
    );
  });

  it('keeps zero fake audio URLs and explicitly labels any spoken dialect alternatives with MSA equivalents', () => {
    for (const sc of COMMUNICATION_SCENARIOS) {
      for (const turn of sc.turns) {
        expect(turn.audioUrl).toBeUndefined();
        expect(/[\u0600-\u06FF]/.test(turn.text)).toBe(true);
        if (turn.spokenAlternative) {
          expect(turn.spokenAlternative.dialect).toBeTruthy();
          expect(turn.spokenAlternative.msaEquivalent.trim().length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('scores natural responses, ordering, speaker matching, and built responses accurately', () => {
    const food = COMMUNICATION_SCENARIOS.find((s) => s.id === 'sc-order-restaurant')!;
    const naturalAct = food.activities.find((a) => a.kind === 'natural-response')!;
    if (naturalAct.kind === 'natural-response') {
      expect(evaluateScenarioOptionActivity(naturalAct, 'a')).toMatchObject({ isCorrect: true, score: 100 });
      expect(evaluateScenarioOptionActivity(naturalAct, 'b')).toMatchObject({ isCorrect: true, score: 75, feedbackKey: 'acceptable' });
      expect(evaluateScenarioOptionActivity(naturalAct, 'c')).toMatchObject({ isCorrect: false, score: 0 });
    }

    const meet = COMMUNICATION_SCENARIOS.find((s) => s.id === 'sc-meet-first-time')!;
    const arrangeAct = meet.activities.find((a) => a.kind === 'arrange-dialogue')!;
    if (arrangeAct.kind === 'arrange-dialogue') {
      expect(evaluateArrangeDialogueActivity(arrangeAct, ['i1', 'i2', 'i3']).isCorrect).toBe(true);
      expect(evaluateArrangeDialogueActivity(arrangeAct, ['i2', 'i1', 'i3']).isCorrect).toBe(false);
    }

    const buildAct = meet.activities.find((a) => a.kind === 'build-response')!;
    if (buildAct.kind === 'build-response') {
      expect(evaluateBuildResponseActivity(buildAct, ['اِسْمِي', 'طَارِقٌ،', 'تَشَرَّفْنَا']).isCorrect).toBe(true);
      expect(evaluateBuildResponseActivity(buildAct, ['تَشَرَّفْنَا', 'اِسْمِي', 'طَارِقٌ،']).isCorrect).toBe(false);
    }

    const dnp = COMMUNICATION_SCENARIOS.find((s) => s.id === 'sc-doctor-nurse-patient')!;
    const matchAct = dnp.activities.find((a) => a.kind === 'match-speaker')!;
    if (matchAct.kind === 'match-speaker') {
      expect(
        evaluateMatchSpeakerActivity(matchAct, { ms1: 'nurse', ms2: 'doctor', ms3: 'patient' }).score
      ).toBe(100);
      expect(
        evaluateMatchSpeakerActivity(matchAct, { ms1: 'doctor', ms2: 'doctor', ms3: 'patient' }).score
      ).toBe(67);
    }
  });

  it('tracks honest scenario progress statuses and never inflates mastery on a single open', () => {
    const meet = COMMUNICATION_SCENARIOS.find((s) => s.id === 'sc-meet-first-time')!;

    expect(computeScenarioStatus(meet, undefined)).toBe('not-started');
    expect(
      computeScenarioStatus(meet, {
        id: meet.id,
        completed: false,
        mode: 'guided',
        lastPracticedAt: '2026-12-21T00:00:00Z',
        currentTurnIndex: 0,
      })
    ).toBe('started');
    expect(
      computeScenarioStatus(meet, {
        id: meet.id,
        completed: true,
        mode: 'guided',
        lastPracticedAt: '2026-12-21T00:00:00Z',
        activityScore: 50,
        activityResults: {
          'act-meet-1': { isCorrect: false, score: 0, attempts: 1, answeredAt: '2026-12-21T00:00:00Z' },
          'act-meet-2': { isCorrect: true, score: 100, attempts: 1, answeredAt: '2026-12-21T00:00:00Z' },
        },
      })
    ).toBe('needs-practice');
    expect(
      computeScenarioStatus(meet, {
        id: meet.id,
        completed: true,
        mode: 'guided',
        lastPracticedAt: '2026-12-21T00:00:00Z',
        rolePlayCompleted: true,
        activityScore: 95,
        activityResults: {
          'act-meet-1': { isCorrect: true, score: 100, attempts: 1, answeredAt: '2026-12-21T00:00:00Z' },
          'act-meet-2': { isCorrect: true, score: 90, attempts: 1, answeredAt: '2026-12-21T00:00:00Z' },
        },
      })
    ).toBe('strong-performance');

    const agg = computeActivityAggregateScore(
      { 'act-meet-1': { isCorrect: true, score: 100, attempts: 1, answeredAt: '2026-12-21T00:00:00Z' } },
      meet.activities
    );
    expect(agg.overallScore).toBe(100);
    expect(agg.answeredCount).toBe(1);
  });

  it('produces deterministic recommendations prioritizing resume and needs-practice', () => {
    const recs = recommendScenarios(
      COMMUNICATION_SCENARIOS,
      'A1',
      {
        'sc-order-restaurant': {
          id: 'sc-order-restaurant',
          completed: false,
          mode: 'guided',
          lastPracticedAt: '2026-12-21T00:00:00Z',
          currentTurnIndex: 2,
        },
        'sc-visiting-doctor': {
          id: 'sc-visiting-doctor',
          completed: true,
          mode: 'guided',
          lastPracticedAt: '2026-12-21T00:00:00Z',
          activityScore: 40,
          activityResults: {
            'act-doc-1': { isCorrect: false, score: 0, attempts: 1, answeredAt: '2026-12-21T00:00:00Z' },
            'act-doc-2': { isCorrect: false, score: 80, attempts: 1, answeredAt: '2026-12-21T00:00:00Z' },
          },
        },
      },
      {},
      3
    );

    expect(recs[0]?.scenario.id).toBe('sc-order-restaurant');
    expect(recs[0]?.reason).toBe('resume');
    expect(recs[1]?.scenario.id).toBe('sc-visiting-doctor');
    expect(recs[1]?.reason).toBe('needs-practice');
  });

  it('supports backward-compatible ConversationHistoryRecord parsing and all 4 UI languages', () => {
    expect(
      ConversationHistoryRecordSchema.safeParse({
        id: 'conv-ar-1',
        completed: true,
        mode: 'guided',
        lastPracticedAt: '2026-12-21T00:00:00Z',
      }).success
    ).toBe(true);

    expect(
      ConversationHistoryRecordSchema.safeParse({
        id: 'sc-doctor-nurse-patient',
        completed: true,
        mode: 'guided',
        lastPracticedAt: '2026-12-21T00:00:00Z',
        status: 'strong-performance',
        rolePlayCompleted: true,
        rolePlayCharacterIds: ['doctor', 'nurse', 'patient'],
        activityScore: 95,
      }).success
    ).toBe(true);

    for (const lang of ['en', 'fr', 'es', 'ar'] as const) {
      expect(SCENARIO_UI[lang].tabScenarios.length).toBeGreaterThan(0);
      expect(SCENARIO_UI[lang].tabFunctional.length).toBeGreaterThan(0);
      expect(SCENARIO_UI[lang].statusLabels['strong-performance'].length).toBeGreaterThan(0);
    }
  });
});
