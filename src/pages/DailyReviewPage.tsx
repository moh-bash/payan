import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Badge, Button, Card, Empty, Glass, Input, PageHead, Pill, Progress, Seg } from '@insiyab/react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Pause,
  Play,
  RotateCw,
  Volume2,
} from 'lucide-react';
import { UI_COPY } from '../config/i18n';
import { CURRICULUM_VOCAB } from '../data';
import {
  formatIntervalLabel,
  previewReviewIntervals,
  type ReviewQuality,
} from '../lib/spaced-repetition/sm2';
import { evaluateVocabSpelling } from '../lib/vocabulary/practice';
import { buildDailyReviewQueue, getVocabTranslation } from '../lib/vocabulary/service';
import { useAppStore } from '../stores/useAppStore';
import type { EnrichedVocabItem, VocabPracticeActivityType } from '../types';
import { AudioButton } from '../components/audio/AudioButton';

type ReviewMode = 'flashcard' | 'listening' | 'spelling';

interface SessionStats {
  reviewed: number;
  again: number;
  hard: number;
  good: number;
  easy: number;
  words: { word: string; quality: ReviewQuality }[];
}

const EMPTY_STATS: SessionStats = { reviewed: 0, again: 0, hard: 0, good: 0, easy: 0, words: [] };

export const DailyReviewPage: React.FC = () => {
  const profile = useAppStore((s) => s.profile);
  const vocabulary = useAppStore((s) => s.vocabulary);
  const navigate = useAppStore((s) => s.navigate);
  const reviewVocabularyWord = useAppStore((s) => s.reviewVocabularyWord);
  const saveVocabularyWord = useAppStore((s) => s.saveVocabularyWord);

  const uiLang = profile?.nativeLanguage ?? 'en';
  const isAr = uiLang === 'ar';
  const copy = UI_COPY[uiLang];
  const ttsLang = 'ar-SA' as const;

  const overview = useMemo(
    () => buildDailyReviewQueue(vocabulary, { maxDue: 15, maxNew: 5 }),
    [vocabulary]
  );

  // Snapshot session queue so ratings don't abruptly yank items around mid-session.
  const [sessionQueueIds, setSessionQueueIds] = useState<string[] | null>(null);
  const [sessionIndex, setSessionIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [showTranslit, setShowTranslit] = useState(true);
  const [mode, setMode] = useState<ReviewMode>('flashcard');
  const [spellingInput, setSpellingInput] = useState('');
  const [spellingFeedback, setSpellingFeedback] = useState<{
    checked: boolean;
    isCorrect: boolean;
    diacriticWarning: boolean;
  } | null>(null);
  const [stats, setStats] = useState<SessionStats>(EMPTY_STATS);
  const [sessionFinished, setSessionFinished] = useState(false);

  const vocabById = useMemo(() => {
    const map = new Map<string, EnrichedVocabItem>();
    for (const item of overview.queue) map.set(item.id, item);
    return map;
  }, [overview.queue]);

  const activeQueue = useMemo(() => {
    if (!sessionQueueIds) return [];
    return sessionQueueIds
      .map((id) => vocabById.get(id))
      .filter((x): x is EnrichedVocabItem => Boolean(x));
  }, [sessionQueueIds, vocabById]);

  const current: EnrichedVocabItem | undefined =
    sessionQueueIds !== null ? activeQueue[sessionIndex] : undefined;

  const intervals = useMemo(
    () => (current ? previewReviewIntervals(current, uiLang) : null),
    [current, uiLang]
  );

  const startSession = () => {
    const ids = overview.queue.map((v) => v.id);
    if (ids.length === 0) return;
    setSessionQueueIds(ids);
    setSessionIndex(0);
    setPaused(false);
    setRevealed(false);
    setSpellingInput('');
    setSpellingFeedback(null);
    setStats(EMPTY_STATS);
    setSessionFinished(false);
  };

  const handleGrade = useCallback(
    async (quality: ReviewQuality) => {
      if (!current) return;
      const recordedMode: VocabPracticeActivityType | 'flashcard' = mode;
      await reviewVocabularyWord(current.id, quality, recordedMode);

      setStats((prev) => ({
        reviewed: prev.reviewed + 1,
        again: prev.again + (quality === 1 ? 1 : 0),
        hard: prev.hard + (quality === 2 ? 1 : 0),
        good: prev.good + (quality === 3 ? 1 : 0),
        easy: prev.easy + (quality === 4 ? 1 : 0),
        words: [...prev.words, { word: current.word, quality }],
      }));

      setRevealed(false);
      setSpellingInput('');
      setSpellingFeedback(null);

      if (sessionIndex + 1 >= (sessionQueueIds?.length ?? 0)) {
        setSessionFinished(true);
      } else {
        setSessionIndex((i) => i + 1);
      }
    },
    [current, mode, reviewVocabularyWord, sessionIndex, sessionQueueIds?.length]
  );

  // Keyboard shortcuts: Space to reveal, 1-4 to grade when revealed (inactive while typing spelling)
  useEffect(() => {
    if (!current || paused || sessionFinished) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA';
      if (isTyping) return;

      if (!revealed && (e.code === 'Space' || e.key === 'Enter')) {
        e.preventDefault();
        setRevealed(true);
      } else if (revealed && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        void handleGrade(Number(e.key) as ReviewQuality);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [current, paused, sessionFinished, revealed, handleGrade]);

  const handleSpellingCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!current) return;
    const res = evaluateVocabSpelling(spellingInput, current.word, [current.normalizedWord]);
    setSpellingFeedback({
      checked: true,
      isCorrect: res.isCorrect,
      diacriticWarning: res.diacriticWarning,
    });
    setRevealed(true);
  };

  const seedStarterPack = async () => {
    const starter = CURRICULUM_VOCAB.slice(0, 6);
    for (const w of starter) {
      await saveVocabularyWord(w);
    }
  };

  const hasAnyWords = vocabulary.length > 0;
  const totalInSession = sessionQueueIds?.length ?? 0;
  const progressPct = totalInSession > 0 ? Math.round((sessionIndex / totalInSession) * 100) : 0;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <PageHead
        eyebrow={isAr ? 'مراجعة يومية ذكية (SM-2)' : 'Smart daily review · SM-2'}
        title={copy.nav.review}
        actions={
          <Pill tone={overview.queue.length > 0 ? 'warn' : 'ok'}>
            {overview.queue.length} {isAr ? 'جاهزة' : 'ready'} · {stats.reviewed} {isAr ? 'مُراجَعة' : 'done'}
          </Pill>
        }
      />

      {/* Session Finished Summary */}
      {sessionFinished && (
        <Glass className="rounded-3xl p-8 sm:p-10 text-center space-y-6">
          <CheckCircle2 className="w-10 h-10 mx-auto text-[var(--sage)]" />
          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-[var(--ink)]">
              {isAr ? 'أحسنت! اكتملت جلسة المراجعة' : 'Review session complete'}
            </h2>
            <p className="text-sm text-[var(--ink-secondary)]">
              {isAr
                ? `راجعت ${stats.reviewed} كلمة وجرى تحديث مواعيدها تلقائياً.`
                : `You reviewed ${stats.reviewed} Arabic word${stats.reviewed === 1 ? '' : 's'} and updated their schedules.`}
            </p>
          </div>
          <div className="grid grid-cols-4 gap-2 text-center">
            <Card className="p-3">
              <p className="text-lg font-bold text-[var(--danger)]">{stats.again}</p>
              <p className="text-[11px] text-[var(--ink-muted)]">{isAr ? 'مرة أخرى' : 'Again'}</p>
            </Card>
            <Card className="p-3">
              <p className="text-lg font-bold text-[var(--warning)]">{stats.hard}</p>
              <p className="text-[11px] text-[var(--ink-muted)]">{isAr ? 'صعب' : 'Hard'}</p>
            </Card>
            <Card className="p-3">
              <p className="text-lg font-bold text-[var(--sky)]">{stats.good}</p>
              <p className="text-[11px] text-[var(--ink-muted)]">{isAr ? 'جيد' : 'Good'}</p>
            </Card>
            <Card className="p-3">
              <p className="text-lg font-bold text-[var(--sage)]">{stats.easy}</p>
              <p className="text-[11px] text-[var(--ink-muted)]">{isAr ? 'سهل' : 'Easy'}</p>
            </Card>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setSessionQueueIds(null);
                setSessionFinished(false);
              }}
            >
              {isAr ? 'العودة للملخص' : 'Back to deck overview'}
            </Button>
            <Button type="button" variant="primary" onClick={() => navigate('vocabulary')}>
              {isAr ? 'فتح المفردات' : 'Explore vocabulary'}
            </Button>
          </div>
        </Glass>
      )}

      {/* Pre-Session Overview */}
      {!sessionFinished && sessionQueueIds === null && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <Card className="p-3.5 text-center">
              <p className="text-xl font-bold text-[var(--ink)]">{overview.totalDue}</p>
              <p className="text-[11px] text-[var(--ink-muted)]">{isAr ? 'مستحقة' : 'Due'}</p>
            </Card>
            <Card className="p-3.5 text-center">
              <p className="text-xl font-bold text-[var(--sky)]">{overview.totalNewInDeck}</p>
              <p className="text-[11px] text-[var(--ink-muted)]">{isAr ? 'جديدة' : 'New'}</p>
            </Card>
            <Card className="p-3.5 text-center">
              <p className="text-xl font-bold text-[var(--ink)]">{overview.learningCount}</p>
              <p className="text-[11px] text-[var(--ink-muted)]">{isAr ? 'قيد التعلّم' : 'Learning'}</p>
            </Card>
            <Card className="p-3.5 text-center">
              <p className="text-xl font-bold text-[var(--warning)]">{overview.difficultCount}</p>
              <p className="text-[11px] text-[var(--ink-muted)]">{isAr ? 'تحتاج تركيزاً' : 'Difficult'}</p>
            </Card>
            <Card className="p-3.5 text-center col-span-2 sm:col-span-1">
              <p className="text-xl font-bold text-[var(--sage)]">{overview.recentlyLearnedCount}</p>
              <p className="text-[11px] text-[var(--ink-muted)]">{isAr ? 'تعلّمتها حديثاً' : 'Recent'}</p>
            </Card>
          </div>

          <Glass className="rounded-3xl p-8 sm:p-10 text-center space-y-5">
            {overview.queue.length === 0 ? (
              <Empty
                icon={<CheckCircle2 className="w-7 h-7 text-[var(--sage)]" />}
                title={
                  !hasAnyWords
                    ? isAr ? 'قائمة المراجعة فارغة حالياً' : 'Your review deck is empty'
                    : isAr ? 'أكملت جميع مراجعات اليوم!' : 'You are all caught up for today'
                }
                hint={
                  !hasAnyWords
                    ? isAr
                      ? 'يمكنك إضافة 6 كلمات عربية أساسية من المنهج للبدء بجلسة مراجعة ذكية.'
                      : 'Load 6 essential Arabic starter words from the curriculum to start spaced repetition.'
                    : isAr
                      ? 'ستعود كلماتك تلقائياً في الموعد الأمثل لترسيخها في الذاكرة طويلة المدى.'
                      : 'Your saved Arabic words will return automatically right when recall needs reinforcement.'
                }
              >
                {!hasAnyWords ? (
                  <Button type="button" variant="primary" size="lg" onClick={seedStarterPack}>
                    <RotateCw className="w-4 h-4" />
                    <span>{isAr ? 'إضافة 6 كلمات أساسية' : 'Load 6 starter words'}</span>
                  </Button>
                ) : (
                  <Button type="button" variant="secondary" onClick={() => navigate('vocabulary')}>
                    {isAr ? 'تصفح المجموعات' : 'Browse collections'}
                  </Button>
                )}
              </Empty>
            ) : (
              <div className="space-y-5">
                <div className="space-y-1.5">
                  <h2 className="text-xl font-bold text-[var(--ink)]">
                    {isAr
                      ? `جلسة مركّزة: ${overview.queue.length} كلمة`
                      : `Focused session: ${overview.queue.length} word${overview.queue.length === 1 ? '' : 's'}`}
                  </h2>
                  <p className="text-sm text-[var(--ink-secondary)]">
                    {isAr
                      ? 'تجمع هذه الجلسة الكلمات الصعبة والمستحقة أولاً مع حد أقصى يومي خفيف.'
                      : 'Prioritizes difficult and due words first, capped gently at 15 due + 5 new.'}
                  </p>
                </div>

                <div className="flex justify-center">
                  <Seg
                    label={isAr ? 'أسلوب المراجعة' : 'Review prompt'}
                    value={mode}
                    onValueChange={(val) => setMode(val as ReviewMode)}
                    options={[
                      { value: 'flashcard', label: isAr ? 'بطاقات' : 'Flashcards' },
                      { value: 'listening', label: isAr ? 'استماع' : 'Listening' },
                      { value: 'spelling', label: isAr ? 'إملاء' : 'Spelling' },
                    ]}
                  />
                </div>

                <Button type="button" variant="primary" size="lg" onClick={startSession} className="w-full max-w-xs mx-auto">
                  <Play className="w-4 h-4" />
                  <span>{isAr ? 'ابدأ الجلسة' : 'Start session'}</span>
                </Button>
                <p className="text-[11px] text-[var(--ink-muted)] font-mono-data">
                  {isAr ? 'اختصارات: مسافة لإظهار الجواب · 1–4 للتقييم' : 'Shortcuts: Space to reveal · 1–4 to rate'}
                </p>
              </div>
            )}
          </Glass>
        </div>
      )}

      {/* Active Review Card */}
      {!sessionFinished && sessionQueueIds !== null && current && (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
              <span className="font-mono-data">
                {sessionIndex + 1} / {totalInSession}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowTranslit((v) => !v)}
                >
                  {showTranslit ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{isAr ? 'النطق' : 'Translit.'}</span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setPaused((p) => !p)}
                >
                  {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  <span>{paused ? (isAr ? 'متابعة' : 'Resume') : (isAr ? 'إيقاف مؤقت' : 'Pause')}</span>
                </Button>
              </div>
            </div>
            <Progress value={progressPct} />
          </div>

          {paused ? (
            <Glass className="rounded-3xl p-10 text-center space-y-4">
              <Pause className="w-8 h-8 mx-auto text-[var(--ink-muted)]" />
              <p className="text-base font-semibold text-[var(--ink)]">
                {isAr ? 'الجلسة متوقفة مؤقتاً' : 'Session paused'}
              </p>
              <Button type="button" variant="primary" onClick={() => setPaused(false)}>
                <Play className="w-4 h-4" />
                <span>{isAr ? 'متابعة المراجعة' : 'Resume review'}</span>
              </Button>
            </Glass>
          ) : (
            <Glass className="rounded-3xl p-7 sm:p-10 text-center space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge tone="brand">{current.level}</Badge>
                  <Badge tone="mute">{current.topic}</Badge>
                  {current.isDifficult && (
                    <Badge tone="warn">{isAr ? 'تحتاج تركيزاً' : 'Needs focus'}</Badge>
                  )}
                </div>
                <Pill tone="info">
                  {current.knowledgeStage} · {formatIntervalLabel(current.interval, uiLang)}
                </Pill>
              </div>

              {/* Stimulus Prompt */}
              <div className="py-5 space-y-3">
                {mode === 'listening' && !revealed ? (
                  <div className="space-y-3 py-4">
                    <Volume2 className="w-10 h-10 mx-auto text-[var(--sky)]" />
                    <p className="text-sm text-[var(--ink-secondary)]">
                      {isAr ? 'استمع وحاول تذكّر الكلمة ومعناها' : 'Listen and recall the word and meaning'}
                    </p>
                  </div>
                ) : mode === 'spelling' && !revealed ? (
                  <div className="space-y-3">
                    <p className="text-2xl sm:text-3xl font-bold text-[var(--sky)]">
                      {getVocabTranslation(current, uiLang)}
                    </p>
                    <p className="text-xs text-[var(--ink-muted)]">
                      {isAr ? 'اكتب الكلمة العربية (التشكيل اختياري)' : 'Type the Arabic word (vowel marks optional)'}
                    </p>
                  </div>
                ) : (
                  <p dir="rtl" className="text-4xl sm:text-6xl font-bold text-[var(--ink)] font-arabic leading-relaxed">
                    {current.word}
                  </p>
                )}

                <div className="flex justify-center gap-2 pt-2">
                  <AudioButton text={current.word} lang={ttsLang} label={copy.common.listen} />
                  <AudioButton text={current.word} lang={ttsLang} slow label={copy.common.slow} />
                </div>
              </div>

              {/* Action Area */}
              {!revealed ? (
                mode === 'spelling' ? (
                  <form onSubmit={handleSpellingCheck} className="space-y-3 max-w-sm mx-auto">
                    <Input
                      dir="rtl"
                      value={spellingInput}
                      onChange={(e) => setSpellingInput(e.target.value)}
                      placeholder={isAr ? 'اكتب الكلمة…' : 'Type Arabic word…'}
                      className="font-arabic text-2xl text-center"
                      autoFocus
                    />
                    <div className="flex gap-2 justify-center">
                      <Button type="submit" variant="primary" disabled={!spellingInput.trim()}>
                        {isAr ? 'تحقّق' : 'Check'}
                      </Button>
                      <Button type="button" variant="ghost" onClick={() => setRevealed(true)}>
                        {isAr ? 'إظهار' : 'Reveal'}
                      </Button>
                    </div>
                  </form>
                ) : (
                  <Button
                    type="button"
                    variant="primary"
                    size="lg"
                    onClick={() => setRevealed(true)}
                    className="w-full max-w-xs mx-auto"
                  >
                    {isAr ? 'إظهار المعنى' : 'Show Answer'}
                  </Button>
                )
              ) : (
                <div className="space-y-6 pt-5 border-t border-[var(--border)]">
                  {spellingFeedback?.checked && (
                    <Badge tone={spellingFeedback.isCorrect ? 'ok' : 'warn'}>
                      {spellingFeedback.isCorrect
                        ? spellingFeedback.diacriticWarning
                          ? isAr ? 'صحيحة (راجع التشكيل أعلاه)' : 'Correct (check vowel marks above)'
                          : isAr ? 'إملاء صحيح!' : 'Spelling matched!'
                        : isAr ? 'قارن إجابتك بالشكل الصحيح أعلاه' : 'Compare your spelling with the word above'}
                    </Badge>
                  )}

                  <div className="space-y-1.5">
                    <p className="text-2xl sm:text-3xl font-semibold text-[var(--sky)]">
                      {getVocabTranslation(current, uiLang)}
                    </p>
                    {showTranslit && current.pronunciation && (
                      <p className="text-xs font-mono-data text-[var(--ink-muted)]">
                        {current.pronunciation} {current.ipa ? `· ${current.ipa}` : ''}
                      </p>
                    )}
                    {(current.root || current.pluralForms?.length) && (
                      <p className="text-xs text-[var(--ink-secondary)] pt-1">
                        {current.root && (
                          <span className="mx-1.5">
                            {isAr ? 'الجذر:' : 'Root:'}{' '}
                            <span dir="rtl" className="font-arabic font-semibold">{current.root}</span>
                          </span>
                        )}
                        {current.pluralForms && current.pluralForms.length > 0 && (
                          <span className="mx-1.5">
                            {isAr ? 'الجمع:' : 'Pl:'}{' '}
                            <span dir="rtl" className="font-arabic font-semibold">{current.pluralForms.join(' · ')}</span>
                          </span>
                        )}
                      </p>
                    )}
                    {current.exampleSentence && (
                      <p className="mt-3 text-sm text-[var(--ink-secondary)]">
                        <span dir="rtl" className="font-arabic text-lg block text-[var(--ink)]">{current.exampleSentence}</span>
                        {current.exampleTranslation && (
                          <span className="block text-xs text-[var(--ink-muted)] mt-0.5">{current.exampleTranslation}</span>
                        )}
                      </p>
                    )}
                  </div>

                  {/* Dynamic Interval Previews */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {([
                      { q: 1 as ReviewQuality, keyNum: '1', variant: 'ghost-danger' as const, label: isAr ? 'مرة أخرى' : uiLang === 'fr' ? 'À revoir' : uiLang === 'es' ? 'Otra vez' : 'Again' },
                      { q: 2 as ReviewQuality, keyNum: '2', variant: 'ghost-warning' as const, label: isAr ? 'صعب' : uiLang === 'fr' ? 'Difficile' : uiLang === 'es' ? 'Difícil' : 'Hard' },
                      { q: 3 as ReviewQuality, keyNum: '3', variant: 'ghost-info' as const, label: isAr ? 'جيد' : uiLang === 'fr' ? 'Bien' : uiLang === 'es' ? 'Bien' : 'Good' },
                      { q: 4 as ReviewQuality, keyNum: '4', variant: 'ghost-success' as const, label: isAr ? 'سهل' : uiLang === 'fr' ? 'Facile' : uiLang === 'es' ? 'Fácil' : 'Easy' },
                    ]).map((btn) => (
                      <Button
                        key={btn.q}
                        type="button"
                        variant={btn.variant}
                        onClick={() => handleGrade(btn.q)}
                        className="flex-col h-auto py-3 gap-0.5 border border-[var(--border)]"
                      >
                        <span className="text-xs font-semibold">
                          {btn.label} <span className="opacity-50 font-mono-data">[{btn.keyNum}]</span>
                        </span>
                        <span className="text-[10px] opacity-80 font-mono-data">
                          {intervals?.[btn.q] ?? ''}
                        </span>
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </Glass>
          )}
        </div>
      )}
    </div>
  );
};
