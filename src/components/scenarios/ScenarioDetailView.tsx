import React, { useMemo, useState } from 'react';
import { Badge, Button, Card, Panel, Pill, Seg } from '@insiyab/react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  Layers,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { resolveLocalizedText } from '../../config/i18n';
import { SCENARIO_UI } from '../../config/scenarioI18n';
import { VOCAB_TOPIC_COLLECTIONS } from '../../data/vocabulary/metadata';
import type { ConversationHistoryRecord } from '../../lib/database/db';
import { computeActivityAggregateScore, computeScenarioStatus } from '../../lib/scenarios/scoring';
import type { UILanguage, VocabItem } from '../../types';
import type { CommunicationScenario, ScenarioActivityAttempt } from '../../types/scenarios';
import { SceneIllustration } from '../illustrations/Illustrations';
import { WordPronunciationButton } from '../learning/audio/WordPronunciationButton';
import { RolePlayStudio } from './RolePlayStudio';
import { ScenarioActivitiesPanel } from './ScenarioActivitiesPanel';
import { ScenarioDialogueEngine } from './ScenarioDialogueEngine';

type DetailTab = 'dialogue' | 'roleplay' | 'activities' | 'resources';

interface ScenarioDetailViewProps {
  scenario: CommunicationScenario;
  record?: ConversationHistoryRecord;
  vocabLookup: Map<string, VocabItem>;
  savedVocabIds: Set<string>;
  uiLang: UILanguage;
  onBack: () => void;
  onSaveVocab: (item: VocabItem) => void;
  onUpdateProgress: (patch: Partial<ConversationHistoryRecord>) => void;
  onCompleteScenario: (summary: {
    status: ReturnType<typeof computeScenarioStatus>;
    activityScore?: number;
    comprehensionScore?: number;
    rolePlayCompleted?: boolean;
  }) => void;
  onOpenLesson: (lessonId: string) => void;
  onOpenVisualLab: () => void;
  onOpenVocabulary: () => void;
}

export const ScenarioDetailView: React.FC<ScenarioDetailViewProps> = ({
  scenario,
  record,
  vocabLookup,
  savedVocabIds,
  uiLang,
  onBack,
  onSaveVocab,
  onUpdateProgress,
  onCompleteScenario,
  onOpenLesson,
  onOpenVisualLab,
  onOpenVocabulary,
}) => {
  const s = SCENARIO_UI[uiLang];
  const isAr = uiLang === 'ar';

  const [tab, setTab] = useState<DetailTab>('dialogue');
  const [largeText, setLargeText] = useState(false);

  const status = computeScenarioStatus(scenario, record);
  const linkedVocab = useMemo(
    () => scenario.vocabIds.map((id) => vocabLookup.get(id)).filter((v): v is VocabItem => Boolean(v)),
    [scenario.vocabIds, vocabLookup]
  );
  const linkedCollections = useMemo(
    () => VOCAB_TOPIC_COLLECTIONS.filter((c) => scenario.relatedCollectionIds.includes(c.id)),
    [scenario.relatedCollectionIds]
  );

  const handleActivityScored = (activityId: string, attempt: ScenarioActivityAttempt) => {
    const mergedResults = { ...(record?.activityResults ?? {}), [activityId]: attempt };
    const agg = computeActivityAggregateScore(mergedResults, scenario.activities);
    onUpdateProgress({
      activityResults: { [activityId]: attempt },
      activityScore: agg.overallScore,
      comprehensionScore: agg.comprehensionScore,
      status:
        agg.answeredCount >= scenario.assessmentCriteria.requiredActivityCount
          ? agg.overallScore < scenario.assessmentCriteria.minimumPassScore
            ? 'needs-practice'
            : agg.overallScore >= scenario.assessmentCriteria.strongPerformanceScore &&
                (record?.rolePlayCompleted || agg.answeredCount >= scenario.activities.length)
              ? 'strong-performance'
              : 'in-progress'
          : 'in-progress',
    });
  };

  const handleSaveWord = (item: VocabItem) => {
    onSaveVocab(item);
    onUpdateProgress({ savedVocabIds: [item.id] });
  };

  const handleMarkRolePlayDone = (characterIds: string[]) => {
    onUpdateProgress({ rolePlayCompleted: true, rolePlayCharacterIds: characterIds });
  };

  const handleFinishScenario = () => {
    const results = record?.activityResults ?? {};
    const agg = computeActivityAggregateScore(results, scenario.activities);
    const nextStatus = computeScenarioStatus(scenario, {
      id: scenario.id,
      completed: true,
      mode: record?.mode ?? 'guided',
      lastPracticedAt: new Date().toISOString(),
      ...record,
      activityScore: agg.overallScore,
    });
    onCompleteScenario({
      status: nextStatus === 'not-started' ? 'completed' : nextStatus,
      activityScore: agg.answeredCount > 0 ? agg.overallScore : undefined,
      comprehensionScore: agg.comprehensionScore,
      rolePlayCompleted: record?.rolePlayCompleted,
    });
  };

  return (
    <div className="space-y-5">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="w-4 h-4" />
          <span>{s.backToLibrary}</span>
        </Button>

        <Button
          type="button"
          variant={largeText ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => setLargeText((v) => !v)}
          aria-pressed={largeText}
        >
          {largeText ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          <span>{largeText ? s.standardText : s.largeText}</span>
        </Button>
      </div>

      {/* Scenario Hero / Context */}
      <Card className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start gap-4">
          <SceneIllustration scene={scenario.illustrationKey} className="w-14 h-14 shrink-0" />
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge tone="brand">{scenario.level}</Badge>
              <Badge tone="info">{scenario.variety}</Badge>
              <Badge tone="mute">{scenario.register}</Badge>
              <Pill tone={status === 'completed' || status === 'strong-performance' ? 'ok' : status === 'not-started' ? 'mute' : 'warn'}>
                {s.statusLabels[status]}
                {typeof record?.activityScore === 'number' ? ` · ${record.activityScore}%` : ''}
              </Pill>
            </div>
            <h2 className={`font-display font-bold text-[var(--ink)] ${largeText ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'}`}>
              {resolveLocalizedText(scenario.title, uiLang)}
            </h2>
            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
              {resolveLocalizedText(scenario.context, uiLang)}
            </p>
            <p className="text-xs text-[var(--ink-muted)]">
              <strong className="text-[var(--ink)]">{s.setting}:</strong>{' '}
              {resolveLocalizedText(scenario.setting, uiLang)} · {scenario.estimatedMinutes} {s.durationMin}
            </p>
          </div>
        </div>

        {/* Educational disclaimer (healthcare scenarios) */}
        {scenario.disclaimer && (
          <div className="rounded-xl bg-[var(--warning-soft)] border border-[var(--warning)]/30 px-4 py-3 text-xs flex items-start gap-2 text-[var(--ink)]">
            <AlertTriangle className="w-4 h-4 text-[var(--warning)] shrink-0 mt-0.5" />
            <span>{resolveLocalizedText(scenario.disclaimer, uiLang)}</span>
          </div>
        )}

        {/* Learning objectives */}
        <div className="pt-2 border-t border-[var(--border)] space-y-1.5">
          <p className="text-xs font-semibold text-[var(--ink-muted)]">{s.objectives}</p>
          <ul className="grid sm:grid-cols-2 gap-1.5">
            {scenario.objectives.map((obj, idx) => (
              <li key={idx} className="text-xs text-[var(--ink-secondary)] flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--brand)] shrink-0 mt-0.5" />
                <span>{resolveLocalizedText(obj, uiLang)}</span>
              </li>
            ))}
          </ul>
        </div>
      </Card>

      {/* Section tabs */}
      <div className="overflow-x-auto pb-0.5">
        <Seg
          label={resolveLocalizedText(scenario.title, uiLang)}
          value={tab}
          onValueChange={(v) => setTab(v as DetailTab)}
          options={[
            { value: 'dialogue', label: s.dialogueTab },
            { value: 'roleplay', label: s.rolePlayTab },
            { value: 'activities', label: `${s.activitiesTab} (${scenario.activities.length})` },
            { value: 'resources', label: s.resourcesTab },
          ]}
        />
      </div>

      {tab === 'dialogue' && (
        <ScenarioDialogueEngine
          scenario={scenario}
          vocabLookup={vocabLookup}
          savedVocabIds={savedVocabIds}
          uiLang={uiLang}
          largeText={largeText}
          onSaveVocab={handleSaveWord}
          onOpenGrammar={onOpenVisualLab}
          onTurnFocus={(idx) => onUpdateProgress({ currentTurnIndex: idx })}
        />
      )}

      {tab === 'roleplay' && (
        <RolePlayStudio
          scenario={scenario}
          uiLang={uiLang}
          largeText={largeText}
          rolePlayCompleted={record?.rolePlayCompleted}
          selectedCharacterIds={record?.rolePlayCharacterIds}
          onMarkPracticed={handleMarkRolePlayDone}
        />
      )}

      {tab === 'activities' && (
        <div className="space-y-4">
          <ScenarioActivitiesPanel
            scenario={scenario}
            existingResults={record?.activityResults}
            uiLang={uiLang}
            onActivityScored={handleActivityScored}
          />
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
            <p className="text-xs text-[var(--ink-secondary)]">
              {resolveLocalizedText(scenario.assessmentCriteria.criteriaNote, uiLang)}
            </p>
            <Button type="button" variant="primary" size="sm" onClick={handleFinishScenario}>
              <CheckCircle2 className="w-4 h-4" />
              <span>{s.completeScenario}</span>
            </Button>
          </div>
        </div>
      )}

      {tab === 'resources' && (
        <div className="grid lg:grid-cols-2 gap-5">
          {/* Useful Expressions */}
          <Panel title={s.usefulExpressions}>
            <div className="space-y-2.5">
              {scenario.usefulExpressions.map((ex) => (
                <div
                  key={ex.id}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3 flex items-start justify-between gap-2"
                >
                  <div className="space-y-0.5 min-w-0">
                    <p dir="rtl" className="font-arabic font-bold text-base text-[var(--ink)]">{ex.arabic}</p>
                    {ex.transliteration && (
                      <p className="text-[11px] font-mono-data text-[var(--ink-muted)]">{ex.transliteration}</p>
                    )}
                    <p className="text-xs text-[var(--ink-secondary)]">{resolveLocalizedText(ex.translation, uiLang)}</p>
                  </div>
                  <WordPronunciationButton text={ex.arabic} uiLang={uiLang} />
                </div>
              ))}
            </div>
          </Panel>

          {/* Linked Vocabulary (learner controls saving — zero auto-queue spam) */}
          <Panel title={isAr ? 'مفردات الموقف' : 'Scenario vocabulary'}>
            <div className="space-y-2">
              {linkedVocab.map((v) => {
                const saved = savedVocabIds.has(v.id);
                return (
                  <div
                    key={v.id}
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p dir="rtl" className="font-arabic font-bold text-base text-[var(--ink)]">{v.word}</p>
                      <p className="text-xs text-[var(--ink-muted)]">{v.translation}</p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant={saved ? 'ghost' : 'secondary'}
                      disabled={saved}
                      onClick={() => handleSaveWord(v)}
                    >
                      {saved ? <Check className="w-3.5 h-3.5 text-[var(--sage)]" /> : <Bookmark className="w-3.5 h-3.5" />}
                      <span>{saved ? s.wordSaved : s.saveWord}</span>
                    </Button>
                  </div>
                );
              })}
            </div>
          </Panel>

          {/* Grammar references */}
          <Panel title={s.grammarReferences}>
            <div className="space-y-3">
              {scenario.grammarRefs.map((g) => (
                <div key={g.id} className="rounded-xl bg-[var(--surface-subtle)] p-3.5 space-y-1.5">
                  <p className="text-sm font-semibold text-[var(--ink)]">{resolveLocalizedText(g.title, uiLang)}</p>
                  <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                    {resolveLocalizedText(g.explanation, uiLang)}
                  </p>
                  {g.example && (
                    <p dir="rtl" className="font-arabic text-base font-bold text-[var(--brand)]">{g.example}</p>
                  )}
                </div>
              ))}
              <Button type="button" size="sm" variant="secondary" onClick={onOpenVisualLab}>
                <Layers className="w-3.5 h-3.5" />
                <span>{s.openVisualLab}</span>
              </Button>
            </div>
          </Panel>

          {/* Related lessons & vocab collections */}
          <Panel title={s.relatedLessons}>
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {scenario.relatedLessonIds.map((lid) => (
                  <Button key={lid} type="button" size="sm" variant="secondary" onClick={() => onOpenLesson(lid)}>
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{lid}</span>
                  </Button>
                ))}
              </div>
              {linkedCollections.length > 0 && (
                <div className="pt-2 border-t border-[var(--border)] space-y-2">
                  <p className="text-xs font-semibold text-[var(--ink-muted)]">{s.relatedCollections}</p>
                  <div className="flex flex-wrap gap-2">
                    {linkedCollections.map((col) => (
                      <Button key={col.id} type="button" size="sm" variant="ghost" onClick={onOpenVocabulary}>
                        {resolveLocalizedText(col.title, uiLang)}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Panel>
        </div>
      )}
    </div>
  );
};
