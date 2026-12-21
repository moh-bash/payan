import React, { useEffect, useMemo, useState } from 'react';
import { Badge, Input, PageHead, Seg } from '@insiyab/react';
import { Search } from 'lucide-react';
import { resolveLocalizedText, UI_COPY } from '../config/i18n';
import { SCENARIO_UI } from '../config/scenarioI18n';
import { CONVERSATION_SCENARIOS, CURRICULUM_VOCAB } from '../data';
import {
  COMMUNICATION_SCENARIOS,
  FUNCTIONAL_ARABIC_ITEMS,
  SCENARIO_CATEGORIES,
} from '../data/scenarios/library';
import { recommendScenarios } from '../lib/scenarios/recommendations';
import { computeScenarioStatus } from '../lib/scenarios/scoring';
import { useAppStore } from '../stores/useAppStore';
import type { LevelCode, VocabItem } from '../types';
import type { ScenarioCategoryId } from '../types/scenarios';
import { EducationalReveal } from '../components/learning/animations/MotionPrimitives';
import { ClassicQuickChat } from '../components/scenarios/ClassicQuickChat';
import { FunctionalArabicExplorer } from '../components/scenarios/FunctionalArabicExplorer';
import { ScenarioCard } from '../components/scenarios/ScenarioCard';
import { ScenarioDetailView } from '../components/scenarios/ScenarioDetailView';

type HubTab = 'scenarios' | 'functional' | 'classic';

const LEVEL_FILTERS: ('all' | LevelCode)[] = ['all', 'A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export const ConversationCenterPage: React.FC = () => {
  const profile = useAppStore((s) => s.profile);
  const savedVocab = useAppStore((s) => s.vocabulary);
  const lessonProgress = useAppStore((s) => s.lessonProgress);
  const conversationHistory = useAppStore((s) => s.conversationHistory);
  const activeConversationId = useAppStore((s) => s.activeConversationId);
  const saveVocabularyWord = useAppStore((s) => s.saveVocabularyWord);
  const updateScenarioProgress = useAppStore((s) => s.updateScenarioProgress);
  const recordScenarioCompletion = useAppStore((s) => s.recordScenarioCompletion);
  const navigate = useAppStore((s) => s.navigate);
  const pushToast = useAppStore((s) => s.pushToast);

  const uiLang = profile?.nativeLanguage ?? 'en';
  const copy = UI_COPY[uiLang];
  const s = SCENARIO_UI[uiLang];

  const [tab, setTab] = useState<HubTab>(() =>
    activeConversationId && CONVERSATION_SCENARIOS.some((c) => c.id === activeConversationId)
      ? 'classic'
      : 'scenarios'
  );
  const [selectedScenarioId, setSelectedScenarioId] = useState<string | null>(() =>
    activeConversationId && COMMUNICATION_SCENARIOS.some((c) => c.id === activeConversationId)
      ? activeConversationId
      : null
  );
  const [categoryFilter, setCategoryFilter] = useState<'all' | ScenarioCategoryId>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | LevelCode>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!activeConversationId) return;
    if (COMMUNICATION_SCENARIOS.some((c) => c.id === activeConversationId)) {
      setTab('scenarios');
      setSelectedScenarioId(activeConversationId);
    } else if (CONVERSATION_SCENARIOS.some((c) => c.id === activeConversationId)) {
      setTab('classic');
      setSelectedScenarioId(null);
    }
  }, [activeConversationId]);

  const vocabLookup = useMemo(() => {
    const map = new Map<string, VocabItem>();
    for (const v of CURRICULUM_VOCAB) map.set(v.id, v);
    return map;
  }, []);

  const savedVocabIds = useMemo(() => {
    const ids = new Set<string>();
    for (const v of savedVocab) ids.add(v.id);
    return ids;
  }, [savedVocab]);

  const recommendations = useMemo(
    () =>
      recommendScenarios(
        COMMUNICATION_SCENARIOS,
        profile?.currentLevel ?? 'A0',
        conversationHistory,
        lessonProgress,
        3
      ),
    [profile?.currentLevel, conversationHistory, lessonProgress]
  );

  const filteredScenarios = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return COMMUNICATION_SCENARIOS.filter((sc) => {
      if (categoryFilter !== 'all' && sc.category !== categoryFilter) return false;
      if (levelFilter !== 'all' && sc.level !== levelFilter) return false;
      if (!q) return true;
      return (
        sc.title.en.toLowerCase().includes(q) ||
        sc.title.ar.includes(q) ||
        (sc.title.fr?.toLowerCase().includes(q) ?? false) ||
        (sc.title.es?.toLowerCase().includes(q) ?? false) ||
        sc.shortDescription.en.toLowerCase().includes(q) ||
        sc.shortDescription.ar.includes(q)
      );
    });
  }, [categoryFilter, levelFilter, searchQuery]);

  const activeScenario = selectedScenarioId
    ? COMMUNICATION_SCENARIOS.find((c) => c.id === selectedScenarioId) ?? null
    : null;

  const handleOpenScenario = (scenarioId: string) => {
    setTab('scenarios');
    setSelectedScenarioId(scenarioId);
    if (!conversationHistory[scenarioId]) {
      void updateScenarioProgress(scenarioId, { status: 'started', currentTurnIndex: 0 });
    }
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveVocab = (item: VocabItem) => {
    const {
      status: _s,
      interval: _i,
      easeFactor: _ef,
      repetitions: _rep,
      correctCount: _cc,
      incorrectCount: _ic,
      nextReviewDate: _nrd,
      createdAt: _ca,
      ...rest
    } = item;
    void saveVocabularyWord({
      ...rest,
      source: 'curriculum',
      relatedDialogueIds: activeScenario ? [activeScenario.id] : undefined,
    });
  };

  // Detail view for an open communication scenario
  if (tab === 'scenarios' && activeScenario) {
    return (
      <EducationalReveal key={activeScenario.id}>
        <ScenarioDetailView
          scenario={activeScenario}
          record={conversationHistory[activeScenario.id]}
          vocabLookup={vocabLookup}
          savedVocabIds={savedVocabIds}
          uiLang={uiLang}
          onBack={() => setSelectedScenarioId(null)}
          onSaveVocab={handleSaveVocab}
          onUpdateProgress={(patch) => void updateScenarioProgress(activeScenario.id, patch)}
          onCompleteScenario={async (summary) => {
            await recordScenarioCompletion(
              activeScenario.id,
              resolveLocalizedText(activeScenario.title, uiLang),
              summary
            );
            pushToast(s.scenarioSaved, 'success');
          }}
          onOpenLesson={(lessonId) => navigate('lesson', { lessonId })}
          onOpenVisualLab={() => navigate('studio')}
          onOpenVocabulary={() => navigate('vocabulary')}
        />
      </EducationalReveal>
    );
  }

  return (
    <div className="space-y-6">
      <PageHead eyebrow={s.pageEyebrow} title={copy.nav.conversations} />

      <div className="overflow-x-auto pb-0.5">
        <Seg
          label={copy.nav.conversations}
          value={tab}
          onValueChange={(v) => {
            setTab(v as HubTab);
            setSelectedScenarioId(null);
          }}
          options={[
            { value: 'scenarios', label: s.tabScenarios },
            { value: 'functional', label: s.tabFunctional },
            { value: 'classic', label: s.tabClassic },
          ]}
        />
      </div>

      <EducationalReveal key={tab}>
        {tab === 'scenarios' && (
          <div className="space-y-6">
            {/* Recommended Next (deterministic & explainable) */}
            {recommendations.length > 0 && !searchQuery && categoryFilter === 'all' && levelFilter === 'all' && (
              <section className="space-y-3">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                  {s.recommendedTitle}
                </h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {recommendations.map((rec) => {
                    const record = conversationHistory[rec.scenario.id];
                    return (
                      <ScenarioCard
                        key={rec.scenario.id}
                        scenario={rec.scenario}
                        status={computeScenarioStatus(rec.scenario, record)}
                        score={record?.activityScore}
                        uiLang={uiLang}
                        reasonLabel={s.reasonLabels[rec.reason]}
                        onOpen={handleOpenScenario}
                      />
                    );
                  })}
                </div>
              </section>
            )}

            {/* Search & Filters */}
            <div className="space-y-3">
              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-[var(--ink-muted)] absolute top-1/2 -translate-y-1/2 start-3.5" />
                <Input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={s.searchPlaceholder}
                  className="ps-10"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setCategoryFilter('all')}
                  className={`rounded-xl px-3 py-1.5 text-xs font-medium border cursor-pointer transition-colors ${
                    categoryFilter === 'all'
                      ? 'border-[var(--brand)] bg-[var(--brand)] text-[var(--brand-ink)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:border-[var(--brand)]'
                  }`}
                >
                  {s.allCategories}
                </button>
                {SCENARIO_CATEGORIES.map((cat) => {
                  const count = COMMUNICATION_SCENARIOS.filter((c) => c.category === cat.id).length;
                  const active = categoryFilter === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoryFilter(cat.id)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-medium border cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                        active
                          ? 'border-[var(--brand)] bg-[var(--brand)] text-[var(--brand-ink)]'
                          : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:border-[var(--brand)]'
                      }`}
                    >
                      <span>{resolveLocalizedText(cat.title, uiLang)}</span>
                      {count > 0 && <Badge tone={active ? 'brand' : 'mute'}>{count}</Badge>}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {LEVEL_FILTERS.map((lv) => {
                  const active = levelFilter === lv;
                  return (
                    <button
                      key={lv}
                      type="button"
                      onClick={() => setLevelFilter(lv)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold border cursor-pointer transition-colors ${
                        active
                          ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--canvas)]'
                          : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:border-[var(--ink)]'
                      }`}
                    >
                      {lv === 'all' ? s.allLevels : lv}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scenarios Grid */}
            {filteredScenarios.length === 0 ? (
              <p className="text-sm text-[var(--ink-muted)] py-8 text-center">{s.noMatches}</p>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredScenarios.map((sc) => {
                  const record = conversationHistory[sc.id];
                  return (
                    <ScenarioCard
                      key={sc.id}
                      scenario={sc}
                      status={computeScenarioStatus(sc, record)}
                      score={record?.activityScore}
                      uiLang={uiLang}
                      onOpen={handleOpenScenario}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === 'functional' && (
          <FunctionalArabicExplorer
            items={FUNCTIONAL_ARABIC_ITEMS}
            uiLang={uiLang}
            onOpenScenario={handleOpenScenario}
          />
        )}

        {tab === 'classic' && <ClassicQuickChat />}
      </EducationalReveal>
    </div>
  );
};
