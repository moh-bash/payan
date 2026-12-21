import React, { useMemo, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  Empty,
  Input,
  PageHead,
  Panel,
  Pill,
  Progress,
  Search as InsSearch,
  Seg,
} from '@insiyab/react';
import {
  BarChart3,
  Bookmark,
  BookOpen,
  Layers,
  Play,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import { UI_COPY } from '../config/i18n';
import { getLocalizedValue } from '../lib/curriculum/localize';
import { computeVocabAnalytics } from '../lib/vocabulary/analytics';
import { getVocabRecommendations } from '../lib/vocabulary/recommendations';
import {
  enrichVocabItem,
  getEnrichedCurriculumVocab,
  getTopicCollections,
  getVocabTranslation,
  getWordsForCollection,
} from '../lib/vocabulary/service';
import { useAppStore } from '../stores/useAppStore';
import type { EnrichedVocabItem, VocabKnowledgeStage, VocabPracticeActivityType } from '../types';
import { AudioButton } from '../components/audio/AudioButton';
import { VocabPresentationCard } from '../components/vocabulary/VocabPresentationCard';
import { VocabPracticePanel } from '../components/vocabulary/VocabPracticePanel';

const STAGE_TONE: Record<VocabKnowledgeStage, 'ok' | 'info' | 'warn' | 'mute'> = {
  encountered: 'mute',
  saved: 'mute',
  learning: 'info',
  'in-review': 'info',
  familiar: 'ok',
  'strongly-recalled': 'ok',
  'needs-review': 'warn',
};

const STAGE_LABEL: Record<VocabKnowledgeStage, Record<'en' | 'fr' | 'es' | 'ar', string>> = {
  encountered: { en: 'Encountered', ar: 'تمت رؤيتها', fr: 'Rencontré', es: 'Encontrado' },
  saved: { en: 'Saved', ar: 'محفوظة', fr: 'Enregistré', es: 'Guardado' },
  learning: { en: 'Learning', ar: 'قيد التعلّم', fr: 'En cours', es: 'Aprendiendo' },
  'in-review': { en: 'In review', ar: 'قيد المراجعة', fr: 'En révision', es: 'En repaso' },
  familiar: { en: 'Familiar', ar: 'مألوفة', fr: 'Familier', es: 'Familiar' },
  'strongly-recalled': { en: 'Strongly recalled', ar: 'تذكّر قوي', fr: 'Bien mémorisé', es: 'Bien recordado' },
  'needs-review': { en: 'Needs practice', ar: 'تحتاج مراجعة', fr: 'À revoir', es: 'Necesita repaso' },
};

export const VocabularyPage: React.FC = () => {
  const profile = useAppStore((s) => s.profile);
  const savedVocab = useAppStore((s) => s.vocabulary);
  const navigate = useAppStore((s) => s.navigate);
  const saveVocabularyWord = useAppStore((s) => s.saveVocabularyWord);
  const toggleFavoriteWord = useAppStore((s) => s.toggleFavoriteWord);
  const deleteVocabularyWord = useAppStore((s) => s.deleteVocabularyWord);
  const reviewVocabularyWord = useAppStore((s) => s.reviewVocabularyWord);

  const uiLang = profile?.nativeLanguage ?? 'en';
  const isAr = uiLang === 'ar';
  const copy = UI_COPY[uiLang];
  const ttsLang = 'ar-SA' as const;

  const [tab, setTab] = useState<'saved' | 'collections' | 'curriculum' | 'analytics'>('saved');
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('ALL');
  const [selectedCollectionId, setSelectedCollectionId] = useState<string | null>(null);
  const [presentedList, setPresentedList] = useState<EnrichedVocabItem[] | null>(null);
  const [presentedIdx, setPresentedIdx] = useState(0);
  const [practiceState, setPracticeState] = useState<{
    title: string;
    items: EnrichedVocabItem[];
    mode: VocabPracticeActivityType;
  } | null>(null);

  const [showAdd, setShowAdd] = useState(false);
  const [newWord, setNewWord] = useState('');
  const [newTranslation, setNewTranslation] = useState('');
  const [newPron, setNewPron] = useState('');
  const [newExample, setNewExample] = useState('');

  const enrichedSaved = useMemo(
    () => savedVocab.map((v) => enrichVocabItem(v)),
    [savedVocab]
  );

  const enrichedCurriculum = useMemo(() => getEnrichedCurriculumVocab(), []);
  const collections = useMemo(() => getTopicCollections(), []);
  const analytics = useMemo(() => computeVocabAnalytics(savedVocab), [savedVocab]);
  const recommendations = useMemo(
    () => getVocabRecommendations(savedVocab, profile?.currentLevel ?? 'A0'),
    [savedVocab, profile?.currentLevel]
  );

  const savedIdSet = useMemo(() => new Set(savedVocab.map((v) => v.id)), [savedVocab]);
  const topRec = recommendations[0];

  const myWords = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enrichedSaved.filter(
      (v) =>
        (levelFilter === 'ALL' || v.level === levelFilter) &&
        (!q ||
          v.word.toLowerCase().includes(q) ||
          v.normalizedWord.includes(q) ||
          getVocabTranslation(v, uiLang).toLowerCase().includes(q) ||
          v.topic.toLowerCase().includes(q))
    );
  }, [enrichedSaved, query, levelFilter, uiLang]);

  const curriculumWords = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = selectedCollectionId
      ? getWordsForCollection(selectedCollectionId)
      : enrichedCurriculum;
    return base.filter(
      (v) =>
        (levelFilter === 'ALL' || v.level === levelFilter) &&
        (!q ||
          v.word.toLowerCase().includes(q) ||
          v.normalizedWord.includes(q) ||
          getVocabTranslation(v, uiLang).toLowerCase().includes(q) ||
          v.topic.toLowerCase().includes(q))
    );
  }, [enrichedCurriculum, selectedCollectionId, query, levelFilter, uiLang]);

  const openPresentation = (list: EnrichedVocabItem[], index: number) => {
    setPresentedList(list);
    setPresentedIdx(index);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim() || !newTranslation.trim()) return;
    await saveVocabularyWord({
      id: `custom-ar-${Date.now()}`,
      word: newWord.trim(),
      translation: newTranslation.trim(),
      targetLanguage: 'ar',
      pronunciation: newPron.trim(),
      partOfSpeech: 'custom',
      exampleSentence: newExample.trim(),
      exampleTranslation: '',
      level: profile?.currentLevel ?? 'A1',
      topic: 'Personal',
      source: 'user',
      verified: false,
    });
    setNewWord('');
    setNewTranslation('');
    setNewPron('');
    setNewExample('');
    setShowAdd(false);
    setTab('saved');
  };

  const handlePracticeRecord = (
    vocabId: string,
    correct: boolean,
    mode: VocabPracticeActivityType
  ) => {
    if (savedIdSet.has(vocabId)) {
      void reviewVocabularyWord(vocabId, correct ? 3 : 1, mode);
    }
  };

  const activePresented = presentedList ? presentedList[presentedIdx] : null;
  const selectedCollection = selectedCollectionId
    ? collections.find((c) => c.id === selectedCollectionId)
    : null;

  return (
    <div className="space-y-6">
      <PageHead
        eyebrow={
          isAr
            ? `${analytics.totalSaved} محفوظة · ${analytics.dueCount} جاهزة للمراجعة · ${analytics.totalCurriculum} في المنهج`
            : `${analytics.totalSaved} saved · ${analytics.dueCount} due · ${analytics.totalCurriculum} in curriculum`
        }
        title={copy.nav.vocabulary}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {enrichedSaved.length > 0 && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() =>
                  setPracticeState({
                    title: isAr ? 'تدريب على مفرداتك' : 'Practice my deck',
                    items: enrichedSaved.slice(0, 12),
                    mode: 'recognition',
                  })
                }
              >
                <Play className="w-3.5 h-3.5" />
                <span>{isAr ? 'تدرّب' : 'Practice'}</span>
              </Button>
            )}
            <Button type="button" variant="primary" size="sm" onClick={() => setShowAdd((v) => !v)}>
              <Plus className="w-4 h-4" />
              <span>{isAr ? 'إضافة كلمة' : 'Add Word'}</span>
            </Button>
          </div>
        }
      />

      {/* Smart Deterministic Recommendation Banner */}
      {topRec && tab !== 'analytics' && (
        <Card className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[var(--border)] bg-[var(--surface-warm)]">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--sky)]" />
              <span className="text-sm font-semibold text-[var(--ink)]">
                {getLocalizedValue(topRec.title, uiLang)}
              </span>
            </div>
            <p className="text-xs text-[var(--ink-secondary)]">
              {getLocalizedValue(topRec.reason, uiLang)}
            </p>
          </div>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => {
              if (topRec.actionRoute === 'review') {
                navigate('review');
              } else if (topRec.collectionId) {
                setSelectedCollectionId(topRec.collectionId);
                setTab('curriculum');
              } else {
                const subset = enrichedSaved.filter((w) => topRec.vocabIds.includes(w.id));
                if (subset.length > 0) {
                  setPracticeState({
                    title: getLocalizedValue(topRec.title, uiLang),
                    items: subset,
                    mode: topRec.kind === 'sentence-ready' ? 'sentence-construction' : 'recognition',
                  });
                }
              }
            }}
            className="shrink-0"
          >
            {topRec.actionRoute === 'review'
              ? isAr ? 'ابدأ المراجعة' : 'Start review'
              : topRec.collectionId
                ? isAr ? 'عرض المجموعة' : 'Open collection'
                : isAr ? 'بدء التدريب' : 'Practice now'}
          </Button>
        </Card>
      )}

      {/* Custom Add Form */}
      {showAdd && (
        <Panel title={isAr ? 'إضافة كلمة عربية جديدة' : 'Add a custom Arabic word'}>
          <form onSubmit={handleAdd} className="grid sm:grid-cols-2 gap-3.5">
            <Input
              type="text"
              required
              dir="rtl"
              value={newWord}
              onChange={(e) => setNewWord(e.target.value)}
              placeholder={isAr ? 'الكلمة العربية' : 'Arabic word (e.g. مَكْتَبَةٌ)'}
              className="font-arabic"
            />
            <Input
              type="text"
              required
              value={newTranslation}
              onChange={(e) => setNewTranslation(e.target.value)}
              placeholder={isAr ? 'المعنى' : 'Meaning'}
            />
            <Input
              type="text"
              value={newPron}
              onChange={(e) => setNewPron(e.target.value)}
              placeholder={isAr ? 'النطق (اختياري)' : 'Transliteration (optional)'}
            />
            <Input
              type="text"
              dir="rtl"
              value={newExample}
              onChange={(e) => setNewExample(e.target.value)}
              placeholder={isAr ? 'جملة مثال (اختياري)' : 'Arabic example sentence (optional)'}
              className="font-arabic"
            />
            <div className="sm:col-span-2 flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowAdd(false)}>
                {copy.common.cancel}
              </Button>
              <Button type="submit" variant="primary" size="sm">
                {copy.common.save}
              </Button>
            </div>
          </form>
        </Panel>
      )}

      {/* Tabs & Search/Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="overflow-x-auto pb-0.5">
          <Seg
            label={isAr ? 'تصفية المفردات' : 'Vocabulary view'}
            value={tab}
            onValueChange={(val) => {
              const next = val as 'saved' | 'collections' | 'curriculum' | 'analytics';
              setTab(next);
              if (next !== 'curriculum') setSelectedCollectionId(null);
            }}
            options={[
              { value: 'saved', label: isAr ? `مفرداتي (${enrichedSaved.length})` : `My Deck (${enrichedSaved.length})` },
              { value: 'collections', label: isAr ? `المجموعات (${collections.length})` : `Collections (${collections.length})` },
              { value: 'curriculum', label: isAr ? `المعجم (${enrichedCurriculum.length})` : `Lexicon (${enrichedCurriculum.length})` },
              { value: 'analytics', label: isAr ? 'التقدّم' : 'Analytics' },
            ]}
          />
        </div>

        {(tab === 'saved' || tab === 'curriculum') && (
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <select
              aria-label={isAr ? 'المستوى' : 'Level filter'}
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="h-9 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-xs text-[var(--ink)]"
            >
              <option value="ALL">{isAr ? 'كل المستويات' : 'All levels'}</option>
              <option value="A0">A0</option>
              <option value="A1">A1</option>
              <option value="A2">A2</option>
              <option value="B1">B1</option>
            </select>
            <div className="flex-1 sm:w-56">
              <InsSearch
                icon={<Search className="w-4 h-4" />}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={isAr ? 'ابحث في الكلمات…' : 'Search Arabic words…'}
              />
            </div>
          </div>
        )}
      </div>

      {/* SAVED DECK TAB */}
      {tab === 'saved' && (
        myWords.length === 0 ? (
          <Panel>
            <Empty
              icon={<BookOpen className="w-6 h-6" />}
              title={isAr ? 'لم تحفظ كلمات بعد' : 'No saved words match yet'}
              hint={
                isAr
                  ? 'يمكنك حفظ كلمات من المجموعات أو معجم المنهج أو الضغط على الكلمات داخل الدروس.'
                  : 'Explore curated Collections or the Curriculum Lexicon to build your personal Arabic deck.'
              }
            >
              <Button type="button" variant="primary" size="sm" onClick={() => setTab('collections')}>
                {isAr ? 'تصفح المجموعات' : 'Browse collections'}
              </Button>
            </Empty>
          </Panel>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {myWords.map((v, idx) => (
              <Card key={v.id} hoverable className="p-5 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openPresentation(myWords, idx)}
                      className="text-start cursor-pointer group"
                    >
                      <span dir="rtl" className="text-2xl font-bold text-[var(--ink)] font-arabic group-hover:text-[var(--sky)] transition-colors">
                        {v.word}
                      </span>
                    </button>
                    <div className="flex items-center gap-1">
                      <AudioButton text={v.word} lang={ttsLang} />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        iconOnly
                        onClick={() => toggleFavoriteWord(v.id)}
                        aria-label="Favorite word"
                      >
                        <Star className={`w-3.5 h-3.5 ${v.favorite ? 'fill-[var(--warning)] text-[var(--warning)]' : ''}`} />
                      </Button>
                    </div>
                  </div>
                  <p className="mt-1 text-sm font-medium text-[var(--sky)]">
                    {getVocabTranslation(v, uiLang)}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <Badge tone={STAGE_TONE[v.knowledgeStage]}>
                      {STAGE_LABEL[v.knowledgeStage][uiLang]}
                    </Badge>
                    <Badge tone="mute">{v.topic}</Badge>
                    {v.source === 'ai' && (
                      <Badge tone="warn">{isAr ? 'ذكاء اصطناعي' : 'AI'}</Badge>
                    )}
                    {v.root && (
                      <span dir="rtl" className="text-[11px] font-arabic text-[var(--ink-muted)]">
                        {v.root}
                      </span>
                    )}
                  </div>
                  {v.exampleSentence && (
                    <p dir="rtl" className="mt-2.5 text-sm font-arabic text-[var(--ink-secondary)]">
                      {v.exampleSentence}
                    </p>
                  )}
                </div>
                <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between gap-2">
                  <Button type="button" variant="ghost" size="sm" onClick={() => openPresentation(myWords, idx)}>
                    {isAr ? 'عرض البطاقة' : 'Details'}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost-danger"
                    size="sm"
                    onClick={() => deleteVocabularyWord(v.id)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{copy.common.delete}</span>
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )
      )}

      {/* COLLECTIONS TAB */}
      {tab === 'collections' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {collections.map((col) => {
            const words = getWordsForCollection(col.id);
            const savedCount = words.filter((w) => savedIdSet.has(w.id)).length;
            const pct = words.length > 0 ? Math.round((savedCount / words.length) * 100) : 0;
            return (
              <Card key={col.id} hoverable className="p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[var(--sky)] shrink-0" />
                      <Badge tone="brand">
                        {col.levelRange.min === col.levelRange.max
                          ? col.levelRange.min
                          : `${col.levelRange.min}–${col.levelRange.max}`}
                      </Badge>
                    </div>
                    <Pill tone="info">{words.length} {isAr ? 'كلمة' : 'words'}</Pill>
                  </div>
                  <h3 className="text-base font-bold text-[var(--ink)]">
                    {getLocalizedValue(col.title, uiLang)}
                  </h3>
                  <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                    {getLocalizedValue(col.description, uiLang)}
                  </p>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    {isAr ? 'السياق:' : 'Scenario:'} {getLocalizedValue(col.scenario, uiLang)}
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-[var(--ink-muted)]">
                      <span>{isAr ? 'المحفوظة في مفرداتك' : 'Saved to deck'}</span>
                      <span>{savedCount} / {words.length}</span>
                    </div>
                    <Progress value={pct} />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      full
                      onClick={() => {
                        setSelectedCollectionId(col.id);
                        setTab('curriculum');
                      }}
                    >
                      {isAr ? 'تصفح' : 'Browse'}
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      full
                      onClick={() =>
                        setPracticeState({
                          title: getLocalizedValue(col.title, uiLang),
                          items: words,
                          mode: 'recognition',
                        })
                      }
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{isAr ? 'تدرّب' : 'Practice'}</span>
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* CURRICULUM LEXICON TAB */}
      {tab === 'curriculum' && (
        <div className="space-y-4">
          {selectedCollection && (
            <Card className="p-4 flex flex-wrap items-center justify-between gap-3 bg-[var(--surface-subtle)]">
              <div>
                <p className="text-xs text-[var(--ink-muted)]">{isAr ? 'مجموعة مختارة' : 'Filtered collection'}</p>
                <h3 className="text-sm font-bold text-[var(--ink)]">
                  {getLocalizedValue(selectedCollection.title, uiLang)}
                </h3>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    setPracticeState({
                      title: getLocalizedValue(selectedCollection.title, uiLang),
                      items: curriculumWords,
                      mode: 'recognition',
                    })
                  }
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{isAr ? 'تدرّب على المجموعة' : 'Practice set'}</span>
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => setSelectedCollectionId(null)}>
                  {isAr ? 'إظهار الكل' : 'Show all'}
                </Button>
              </div>
            </Card>
          )}

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {curriculumWords.map((v, idx) => {
              const isSaved = savedIdSet.has(v.id);
              return (
                <Card key={v.id} hoverable className="p-5 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => openPresentation(curriculumWords, idx)}
                        className="text-start cursor-pointer group"
                      >
                        <span dir="rtl" className="text-2xl font-bold text-[var(--ink)] font-arabic group-hover:text-[var(--sky)] transition-colors">
                          {v.word}
                        </span>
                      </button>
                      <AudioButton text={v.word} lang={ttsLang} />
                    </div>
                    <p className="mt-1 text-sm font-medium text-[var(--sky)]">
                      {getVocabTranslation(v, uiLang)}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <Badge tone="brand">{v.level}</Badge>
                      <Badge tone="mute">{v.topic}</Badge>
                      {v.senses.length > 1 && (
                        <Badge tone="info">{v.senses.length} {isAr ? 'معانٍ' : 'senses'}</Badge>
                      )}
                      {v.pronunciation && (
                        <span className="text-[11px] text-[var(--ink-muted)] font-mono-data">{v.pronunciation}</span>
                      )}
                    </div>
                    {v.exampleSentence && (
                      <p dir="rtl" className="mt-2.5 text-sm font-arabic text-[var(--ink-secondary)]">
                        {v.exampleSentence}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => openPresentation(curriculumWords, idx)}
                    >
                      {isAr ? 'التفاصيل' : 'Card'}
                    </Button>
                    <Button
                      type="button"
                      variant={isSaved ? 'ghost-success' : 'secondary'}
                      size="sm"
                      full
                      disabled={isSaved}
                      onClick={() => saveVocabularyWord(v)}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>{isSaved ? copy.common.saved : copy.common.save}</span>
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ANALYTICS TAB */}
      {tab === 'analytics' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Card className="p-4">
              <p className="text-xs text-[var(--ink-muted)]">{isAr ? 'محفوظة' : 'Saved in deck'}</p>
              <p className="text-2xl font-bold text-[var(--ink)] mt-1">{analytics.totalSaved}</p>
              <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                {analytics.verifiedSavedCount} {isAr ? 'من المنهج' : 'curriculum'} · {analytics.aiSavedCount} AI
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-[var(--ink-muted)]">{isAr ? 'تذكّر قوي' : 'Strongly recalled'}</p>
              <p className="text-2xl font-bold text-[var(--sage)] mt-1">
                {analytics.stageCounts['strongly-recalled']}
              </p>
              <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                {analytics.stageCounts.familiar} {isAr ? 'مألوفة' : 'familiar'}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-[var(--ink-muted)]">{isAr ? 'تحتاج مراجعة' : 'Needs practice'}</p>
              <p className="text-2xl font-bold text-[var(--warning)] mt-1">{analytics.difficultCount}</p>
              <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                {analytics.dueCount} {isAr ? 'مستحقة الآن' : 'due now'}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-[var(--ink-muted)]">{isAr ? 'دقة المراجعة' : 'Review accuracy'}</p>
              <p className="text-2xl font-bold text-[var(--ink)] mt-1">
                {analytics.accuracyPct !== null ? `${analytics.accuracyPct}%` : '—'}
              </p>
              <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                {analytics.recentReviewsLast7Days} {isAr ? 'مراجعة خلال 7 أيام' : 'reviews (7d)'}
              </p>
            </Card>
          </div>

          <Panel
            title={isAr ? 'توزيع مراحل المعرفة الحقيقية' : 'Honest knowledge stages'}
            note={
              isAr
                ? 'حفظ الكلمة لا يعني إتقانها؛ المرحلة تعتمد على التذكّر المتكرر وفترات المراجعة.'
                : 'Saving a word never counts as mastery; stages reflect repeated recall and overdue decay.'
            }
          >
            <div className="space-y-3">
              {(['saved', 'learning', 'in-review', 'familiar', 'strongly-recalled', 'needs-review'] as VocabKnowledgeStage[]).map((stage) => {
                const count = analytics.stageCounts[stage];
                const pct = analytics.totalSaved > 0 ? Math.round((count / analytics.totalSaved) * 100) : 0;
                return (
                  <div key={stage} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-[var(--ink)]">{STAGE_LABEL[stage][uiLang]}</span>
                      <span className="font-mono-data text-[var(--ink-muted)]">{count} ({pct}%)</span>
                    </div>
                    <Progress value={pct} />
                  </div>
                );
              })}
            </div>
          </Panel>

          {analytics.byLevel.length > 0 && (
            <Panel title={isAr ? 'التغطية حسب المستوى (CEFR)' : 'Coverage by CEFR level'}>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {analytics.byLevel.map((row) => {
                  const pct = row.totalCurriculum > 0
                    ? Math.round((row.totalSaved / row.totalCurriculum) * 100)
                    : 0;
                  return (
                    <Card key={row.level} className="p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge tone="brand">{row.level}</Badge>
                        <span className="text-xs font-mono-data text-[var(--ink-muted)]">
                          {row.totalSaved}/{row.totalCurriculum}
                        </span>
                      </div>
                      <Progress value={pct} />
                      <p className="text-[11px] text-[var(--ink-muted)]">
                        {row.stronglyRecalled} {isAr ? 'تذكّر قوي' : 'strongly recalled'}
                      </p>
                    </Card>
                  );
                })}
              </div>
            </Panel>
          )}

          {analytics.byTopic.length > 0 && (
            <Panel title={isAr ? 'أداء المفردات حسب الموضوع' : 'Progress by topic'}>
              <div className="space-y-2.5">
                {analytics.byTopic.map((row) => (
                  <div key={row.topic} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] px-3.5 py-2.5 text-sm">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="w-3.5 h-3.5 text-[var(--sky)]" />
                      <span className="font-medium text-[var(--ink)]">{row.topic}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)] font-mono-data">
                      <span>{row.totalSaved} {isAr ? 'محفوظة' : 'saved'}</span>
                      {row.due > 0 && <Badge tone="info">{row.due} {isAr ? 'مستحقة' : 'due'}</Badge>}
                      {row.needsReview > 0 && <Badge tone="warn">{row.needsReview} {isAr ? 'تحتاج مراجعة' : 'needs review'}</Badge>}
                      {row.accuracyPct !== null && <Badge tone="ok">{row.accuracyPct}%</Badge>}
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          )}
        </div>
      )}

      {/* Presentation Card Overlay */}
      {activePresented && presentedList && (
        <VocabPresentationCard
          item={activePresented}
          uiLang={uiLang}
          isSaved={savedIdSet.has(activePresented.id)}
          onSave={(w) => void saveVocabularyWord(w)}
          onToggleFavorite={(id) => void toggleFavoriteWord(id)}
          onSelectWord={(rw) => {
            const idxInList = presentedList.findIndex((p) => p.id === rw.id);
            if (idxInList >= 0) {
              setPresentedIdx(idxInList);
            } else {
              setPresentedList([rw, ...presentedList]);
              setPresentedIdx(0);
            }
          }}
          counterLabel={`${presentedIdx + 1} / ${presentedList.length}`}
          onPrev={
            presentedList.length > 1
              ? () => setPresentedIdx((i) => (i - 1 + presentedList.length) % presentedList.length)
              : undefined
          }
          onNext={
            presentedList.length > 1
              ? () => setPresentedIdx((i) => (i + 1) % presentedList.length)
              : undefined
          }
          onClose={() => setPresentedList(null)}
        />
      )}

      {/* Multi-activity Practice Overlay */}
      {practiceState && (
        <VocabPracticePanel
          title={practiceState.title}
          items={practiceState.items}
          uiLang={uiLang}
          initialMode={practiceState.mode}
          onRecordResult={handlePracticeRecord}
          onClose={() => setPracticeState(null)}
        />
      )}
    </div>
  );
};
