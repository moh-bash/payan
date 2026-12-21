import React, { useEffect, useMemo, useState } from 'react';
import { Button, PageHead, Panel } from '@insiyab/react';
import { ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, CheckCircle2, Eye, EyeOff, Minus, Plus } from 'lucide-react';
import { getReadingsForDirection, getVocabById } from '../data';
import { useAppStore } from '../stores/useAppStore';
import { AudioButton } from '../components/audio/AudioButton';
import { EditorialImage } from '../components/illustrations/EditorialImage';
import { InteractiveText } from '../components/vocabulary/InteractiveText';

export const ReadingCenterPage: React.FC = () => {
  const profile = useAppStore((s) => s.profile);
  const readingHistory = useAppStore((s) => s.readingHistory);
  const bookmarks = useAppStore((s) => s.bookmarks);
  const toggleBookmark = useAppStore((s) => s.toggleBookmark);
  const saveVocabularyWord = useAppStore((s) => s.saveVocabularyWord);
  const recordReadingCompletion = useAppStore((s) => s.recordReadingCompletion);
  const pushToast = useAppStore((s) => s.pushToast);

  const uiLang = profile?.nativeLanguage ?? 'en';
  const direction = profile?.learningDirection ?? 'en-to-ar';
  const isAr = uiLang === 'ar';
  const targetLang: 'ar' | 'en' = direction === 'en-to-ar' ? 'ar' : 'en';
  const ttsLang = targetLang === 'ar' ? 'ar-SA' : 'en-US';

  const activeReadingId = useAppStore((s) => s.activeReadingId);
  const passages = useMemo(() => getReadingsForDirection(direction), [direction]);

  const [selectedId, setSelectedId] = useState<string | null>(activeReadingId);
  const [topicFilter, setTopicFilter] = useState<string>('All');
  const [fontScale, setFontScale] = useState<0 | 1 | 2>(1);
  const [showTranslations, setShowTranslations] = useState(true);
  const [showTashkeel, setShowTashkeel] = useState(true);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (activeReadingId && passages.some((p) => p.id === activeReadingId)) {
      setSelectedId(activeReadingId);
      setAnswers({});
      setSubmitted(false);
    }
  }, [activeReadingId, passages]);

  const topics = useMemo(() => {
    const unique = Array.from(new Set(passages.map((p) => p.topic)));
    return ['All', ...unique];
  }, [passages]);

  const filteredPassages = useMemo(
    () => (topicFilter === 'All' ? passages : passages.filter((p) => p.topic === topicFilter)),
    [passages, topicFilter]
  );

  const completedCount = useMemo(
    () => passages.filter((p) => readingHistory[p.id]?.completed).length,
    [passages, readingHistory]
  );

  const passage = passages.find((p) => p.id === selectedId) ?? null;

  const submitQuiz = async () => {
    if (!passage) return;
    const correct = passage.questions.filter((q) => answers[q.id] === q.correctOptionId).length;
    const score = passage.questions.length ? Math.round((correct / passage.questions.length) * 100) : 100;
    await recordReadingCompletion(passage.id, passage.title, score);
    setSubmitted(true);
  };

  const openPassage = (id: string) => {
    setSelectedId(id);
    setAnswers({});
    setSubmitted(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const saveAllKeyWords = async (ids: string[]) => {
    let added = 0;
    for (const id of ids) {
      const v = getVocabById(id);
      if (v) {
        await saveVocabularyWord(v);
        added += 1;
      }
    }
    if (added > 0) {
      pushToast(
        isAr ? `تم حفظ ${added} كلمات في مفرداتك.` : `Saved ${added} key words to your review deck.`,
        'success'
      );
    }
  };

  if (passage) {
    const fullText = passage.paragraphs.map((p) => p.target).join(' ');
    const bookmarked = bookmarks.some((b) => b.id === `reading:${passage.id}`);
    const currentIdx = passages.findIndex((p) => p.id === passage.id);
    const nextPassage = passages[(currentIdx + 1) % passages.length];

    const bodyTextClass =
      targetLang === 'ar'
        ? fontScale === 0
          ? 'text-lg leading-loose text-[var(--ink)]'
          : fontScale === 1
            ? 'text-xl sm:text-2xl leading-[2.1] text-[var(--ink)]'
            : 'text-2xl sm:text-3xl leading-[2.15] text-[var(--ink)]'
        : fontScale === 0
          ? 'text-base leading-relaxed text-[var(--ink)]'
          : fontScale === 1
            ? 'text-lg sm:text-xl leading-relaxed text-[var(--ink)]'
            : 'text-xl sm:text-2xl leading-relaxed text-[var(--ink)]';

    return (
      <div className="max-w-3xl mx-auto space-y-5">
        {/* Top reading toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => { setSelectedId(null); setAnswers({}); setSubmitted(false); }}
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            <span>{isAr ? 'جميع النصوص' : 'All readings'}</span>
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            {/* Font size control */}
            <div className="inline-flex items-center rounded-lg border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
              <button
                type="button"
                aria-label={isAr ? 'تصغير الخط' : 'Decrease text size'}
                disabled={fontScale === 0}
                onClick={() => setFontScale((s) => Math.max(0, s - 1) as 0 | 1 | 2)}
                className="px-2.5 py-1.5 text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] disabled:opacity-35 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 text-[11px] font-medium text-[var(--ink-muted)] select-none">Aa</span>
              <button
                type="button"
                aria-label={isAr ? 'تكبير الخط' : 'Increase text size'}
                disabled={fontScale === 2}
                onClick={() => setFontScale((s) => Math.min(2, s + 1) as 0 | 1 | 2)}
                className="px-2.5 py-1.5 text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] disabled:opacity-35 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {targetLang === 'ar' && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setShowTashkeel((v) => !v)}
              >
                {showTashkeel ? (isAr ? 'إخفاء التشكيل' : 'Hide marks') : (isAr ? 'إظهار التشكيل' : 'Diacritics')}
              </Button>
            )}
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setShowTranslations((v) => !v)}
            >
              {showTranslations ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{isAr ? 'الترجمة' : 'Translation'}</span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              iconOnly
              onClick={() => toggleBookmark('reading', passage.id, passage.title)}
              aria-label="Bookmark reading"
            >
              {bookmarked ? <BookmarkCheck className="w-4 h-4 text-[var(--sage)]" /> : <Bookmark className="w-4 h-4" />}
            </Button>
          </div>
        </div>

        <Panel as="article" bare>
          {/* Editorial Header Photo */}
          <div className="relative aspect-[16/9] max-h-[340px] w-full overflow-hidden rounded-t-[var(--ins-r-xl)]">
            <EditorialImage
              src={passage.imageUrl}
              alt={passage.titleTranslation}
              fallbackScene={passage.illustrationKey}
              fallbackLabel={passage.topic}
              loading="eager"
              className="w-full h-full"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-6 sm:p-8 text-white">
              <p className="text-xs text-white/85 tabular-nums">
                {passage.level} · {passage.topic} · {passage.readingTimeMin} {isAr ? 'دقائق للقراءة' : 'min read'}
              </p>
              <h1
                dir={targetLang === 'ar' ? 'rtl' : 'ltr'}
                className={`mt-1.5 text-2xl sm:text-3xl font-bold leading-snug ${targetLang === 'ar' ? 'font-arabic-display' : 'font-display'}`}
              >
                {passage.title}
              </h1>
              <p className="mt-1 text-sm text-white/90">{passage.titleTranslation}</p>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Audio bar + reading hint */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
              <p className="text-xs text-[var(--ink-muted)]">
                {isAr
                  ? 'اضغط على أي كلمة لعرض معناها ونطقها وحفظها في مفرداتك.'
                  : 'Click any word to inspect its meaning, pronunciation, and save it to your deck.'}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <AudioButton text={fullText} lang={ttsLang} label={isAr ? 'قراءة النص' : 'Read aloud'} />
                <AudioButton text={fullText} lang={ttsLang} slow label={isAr ? 'بطيء' : 'Slow'} />
              </div>
            </div>

            {/* Interactive Paragraphs */}
            <div className="space-y-6">
              {passage.paragraphs.map((para, idx) => (
                <div key={idx} className="space-y-2">
                  <InteractiveText
                    text={para.target}
                    lang={targetLang}
                    showDiacritics={showTashkeel}
                    className={bodyTextClass}
                  />
                  {showTranslations && (
                    <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">{para.translation}</p>
                  )}
                </div>
              ))}
            </div>

            {/* Key Vocabulary */}
            {passage.keyVocabIds.length > 0 && (
              <div className="pt-6 border-t border-[var(--border)]">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h2 className="text-sm font-semibold text-[var(--ink)]">
                    {isAr ? 'مفردات أساسية من النص' : 'Key vocabulary'}
                  </h2>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => saveAllKeyWords(passage.keyVocabIds)}
                  >
                    {isAr ? 'حفظ الكل' : 'Save all'}
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {passage.keyVocabIds.map((id) => {
                    const v = getVocabById(id);
                    if (!v) return null;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => saveVocabularyWord(v)}
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--canvas)] hover:border-[var(--border-strong)] text-xs cursor-pointer transition-colors"
                      >
                        <span className={targetLang === 'ar' ? 'font-arabic text-sm font-semibold text-[var(--ink)]' : 'font-semibold text-[var(--ink)]'}>
                          {v.word}
                        </span>
                        <span aria-hidden="true" className="text-[var(--ink-muted)]">·</span>
                        <span className="text-[var(--ink-secondary)]">{v.translation}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Comprehension Questions */}
            {passage.questions.length > 0 && (
              <div className="pt-6 border-t border-[var(--border)] space-y-5">
                <h2 className="font-display text-lg font-bold text-[var(--ink)]">
                  {isAr ? 'أسئلة الفهم' : 'Comprehension check'}
                </h2>
                {passage.questions.map((q) => (
                  <div key={q.id} className="space-y-2.5">
                    <p className="text-sm font-semibold text-[var(--ink)]">
                      {isAr ? q.question.ar : q.question.en}
                    </p>
                    <div className="grid gap-2">
                      {q.options.map((opt) => {
                        const picked = answers[q.id] === opt.id;
                        const isRight = submitted && opt.id === q.correctOptionId;
                        const isWrong = submitted && picked && !isRight;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={submitted}
                            onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))}
                            className={`text-start px-4 py-2.5 rounded-xl border text-sm cursor-pointer disabled:cursor-default transition-colors ${
                              isRight
                                ? 'border-[var(--sage)] bg-[var(--sage-soft)] text-[var(--ink)]'
                                : isWrong
                                  ? 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--ink)]'
                                  : picked
                                    ? 'border-[var(--sky)] bg-[var(--sky-soft)] text-[var(--ink)]'
                                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-subtle)]'
                            }`}
                          >
                            {opt.text}
                          </button>
                        );
                      })}
                    </div>
                    {submitted && (
                      <p className="text-xs text-[var(--ink-secondary)]">
                        {isAr ? q.explanation.ar : q.explanation.en}
                      </p>
                    )}
                  </div>
                ))}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  {!submitted ? (
                    <Button
                      type="button"
                      variant="primary"
                      disabled={Object.keys(answers).length < passage.questions.length}
                      onClick={submitQuiz}
                    >
                      {isAr ? 'تحقق من الإجابات' : 'Submit Answers'}
                    </Button>
                  ) : (
                    <>
                      <p className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--sage)]">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{isAr ? 'تم تسجيل تقدمك (+25 نقطة)' : 'Reading completed (+25 XP)'}</span>
                      </p>
                      {nextPassage && nextPassage.id !== passage.id && (
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={() => openPassage(nextPassage.id)}
                        >
                          <span>{isAr ? 'النص التالي' : 'Read next story'}</span>
                          <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                        </Button>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </Panel>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHead
        eyebrow={
          isAr
            ? `${completedCount} من ${passages.length} نصوص مكتملة · ترجمة فورية لكل كلمة`
            : `${completedCount} of ${passages.length} stories completed · Click any word for meaning`
        }
        title={isAr ? 'مركز القراءة' : 'Reading Center'}
      />

      {/* Interactive Topic Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] w-fit">
        {topics.map((t) => {
          const active = topicFilter === t;
          const label = t === 'All' ? (isAr ? 'الكل' : 'All') : t;
          return (
            <button
              key={t}
              type="button"
              onClick={() => setTopicFilter(t)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Illustrated Reading Cards Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPassages.map((p) => {
          const hist = readingHistory[p.id];
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => openPassage(p.id)}
              className="group text-start flex flex-col rounded-2xl overflow-hidden border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              <div className="aspect-[4/3] w-full overflow-hidden">
                <EditorialImage
                  src={p.imageUrl}
                  alt={p.titleTranslation}
                  fallbackScene={p.illustrationKey}
                  fallbackLabel={p.topic}
                  className="w-full h-full"
                  imgClassName="transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)] tabular-nums">
                  <span>{p.level}</span>
                  <span aria-hidden="true">·</span>
                  <span>{p.topic}</span>
                  <span aria-hidden="true">·</span>
                  <span>{p.readingTimeMin} {isAr ? 'د' : 'min'}</span>
                  {hist?.completed && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-[var(--sage)] font-medium">
                        <CheckCircle2 className="w-3 h-3" />
                        {isAr ? 'مكتمل' : 'Done'}
                      </span>
                    </>
                  )}
                </div>
                <h2
                  dir={targetLang === 'ar' ? 'rtl' : 'ltr'}
                  className={`mt-2.5 text-lg font-bold text-[var(--ink)] leading-snug ${
                    targetLang === 'ar' ? 'font-arabic text-xl' : 'font-display'
                  }`}
                >
                  {p.title}
                </h2>
                <p className="mt-1 text-sm text-[var(--ink-secondary)] line-clamp-2">
                  {p.titleTranslation}
                </p>
                <span className="mt-4 pt-3 border-t border-[var(--border)] inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] group-hover:underline">
                  <span>{hist?.completed ? (isAr ? 'إعادة القراءة' : 'Read again') : (isAr ? 'ابدأ القراءة' : 'Start reading')}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
