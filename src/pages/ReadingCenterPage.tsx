import React, { useState } from 'react';
import { ArrowLeft, Bookmark, BookmarkCheck, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { getReadingsForDirection, getVocabById } from '../data';
import { useAppStore } from '../stores/useAppStore';
import { AudioButton } from '../components/audio/AudioButton';
import { SceneIllustration } from '../components/illustrations/Illustrations';
import { InteractiveText } from '../components/vocabulary/InteractiveText';

export const ReadingCenterPage: React.FC = () => {
  const profile = useAppStore((s) => s.profile);
  const readingHistory = useAppStore((s) => s.readingHistory);
  const bookmarks = useAppStore((s) => s.bookmarks);
  const toggleBookmark = useAppStore((s) => s.toggleBookmark);
  const saveVocabularyWord = useAppStore((s) => s.saveVocabularyWord);
  const recordReadingCompletion = useAppStore((s) => s.recordReadingCompletion);

  const uiLang = profile?.nativeLanguage ?? 'en';
  const direction = profile?.learningDirection ?? 'en-to-ar';
  const isAr = uiLang === 'ar';
  const targetLang: 'ar' | 'en' = direction === 'en-to-ar' ? 'ar' : 'en';
  const ttsLang = targetLang === 'ar' ? 'ar-SA' : 'en-US';

  const passages = getReadingsForDirection(direction);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showTranslations, setShowTranslations] = useState(true);
  const [showTashkeel, setShowTashkeel] = useState(true);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const passage = passages.find((p) => p.id === selectedId) ?? null;

  const submitQuiz = async () => {
    if (!passage) return;
    const correct = passage.questions.filter((q) => answers[q.id] === q.correctOptionId).length;
    const score = passage.questions.length ? Math.round((correct / passage.questions.length) * 100) : 100;
    await recordReadingCompletion(passage.id, passage.title, score);
    setSubmitted(true);
  };

  if (passage) {
    const fullText = passage.paragraphs.map((p) => p.target).join(' ');
    const bookmarked = bookmarks.some((b) => b.id === `reading:${passage.id}`);
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => { setSelectedId(null); setAnswers({}); setSubmitted(false); }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            <span>{isAr ? 'جميع النصوص' : 'All readings'}</span>
          </button>

          <div className="flex items-center gap-2">
            {targetLang === 'ar' && (
              <button
                type="button"
                onClick={() => setShowTashkeel((v) => !v)}
                className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] text-xs font-medium text-[var(--ink-secondary)] cursor-pointer"
              >
                {showTashkeel ? (isAr ? 'إخفاء التشكيل' : 'Hide marks') : (isAr ? 'إظهار التشكيل' : 'Diacritics')}
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowTranslations((v) => !v)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border)] text-xs font-medium text-[var(--ink-secondary)] cursor-pointer"
            >
              {showTranslations ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{isAr ? 'الترجمة' : 'Translation'}</span>
            </button>
            <button
              type="button"
              onClick={() => toggleBookmark('reading', passage.id, passage.title)}
              aria-label="Bookmark reading"
              className="p-1.5 rounded-lg border border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
            >
              {bookmarked ? <BookmarkCheck className="w-4 h-4 text-[var(--sage)]" /> : <Bookmark className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <article className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 space-y-6">
          <div className="pb-5 border-b border-[var(--border)] flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs text-[var(--ink-muted)]">
                {passage.level} · {passage.topic} · {passage.readingTimeMin} {isAr ? 'دقائق' : 'min read'}
              </p>
              <h1
                dir={targetLang === 'ar' ? 'rtl' : 'ltr'}
                className={`mt-1.5 text-2xl sm:text-3xl font-bold text-[var(--ink)] ${targetLang === 'ar' ? 'font-arabic-display' : 'font-display'}`}
              >
                {passage.title}
              </h1>
              <p className="mt-1 text-sm text-[var(--ink-secondary)]">{passage.titleTranslation}</p>
            </div>
            <div className="flex items-center gap-2">
              <AudioButton text={fullText} lang={ttsLang} label={isAr ? 'قراءة النص' : 'Read aloud'} />
              <AudioButton text={fullText} lang={ttsLang} slow label={isAr ? 'بطيء' : 'Slow'} />
            </div>
          </div>

          <p className="text-xs text-[var(--ink-muted)]">
            {isAr ? 'اضغط على أي كلمة لعرض معناها ونطقها وحفظها في مفرداتك.' : 'Click any word below to see its meaning, pronunciation, and save it to your review deck.'}
          </p>

          <div className="space-y-5">
            {passage.paragraphs.map((para, idx) => (
              <div key={idx} className="space-y-1.5">
                <InteractiveText
                  text={para.target}
                  lang={targetLang}
                  showDiacritics={showTashkeel}
                  className={targetLang === 'ar' ? 'text-xl leading-loose text-[var(--ink)]' : 'text-lg leading-relaxed text-[var(--ink)]'}
                />
                {showTranslations && (
                  <p className="text-sm text-[var(--ink-secondary)]">{para.translation}</p>
                )}
              </div>
            ))}
          </div>

          {/* Key Vocabulary */}
          {passage.keyVocabIds.length > 0 && (
            <div className="pt-5 border-t border-[var(--border)]">
              <h2 className="text-sm font-semibold text-[var(--ink)] mb-3">
                {isAr ? 'مفردات أساسية من النص' : 'Key vocabulary'}
              </h2>
              <div className="flex flex-wrap gap-2">
                {passage.keyVocabIds.map((id) => {
                  const v = getVocabById(id);
                  if (!v) return null;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => saveVocabularyWord(v)}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--canvas)] hover:bg-[var(--surface-subtle)] text-xs cursor-pointer"
                    >
                      <span className={targetLang === 'ar' ? 'font-arabic text-sm font-medium' : 'font-medium'}>{v.word}</span>
                      <span className="text-[var(--ink-muted)]">{v.translation}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Comprehension Questions */}
          {passage.questions.length > 0 && (
            <div className="pt-5 border-t border-[var(--border)] space-y-5">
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
                          className={`text-start px-4 py-2.5 rounded-lg border text-sm cursor-pointer disabled:cursor-default ${
                            isRight
                              ? 'border-[var(--sage)] bg-[var(--sage-soft)]'
                              : isWrong
                                ? 'border-[var(--danger)] bg-[var(--danger-soft)]'
                                : picked
                                  ? 'border-[var(--sky)] bg-[var(--sky-soft)]'
                                  : 'border-[var(--border)] hover:bg-[var(--surface-subtle)]'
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
              {!submitted ? (
                <button
                  type="button"
                  disabled={Object.keys(answers).length < passage.questions.length}
                  onClick={submitQuiz}
                  className="px-5 py-2.5 rounded-lg bg-[var(--accent)] text-white text-sm font-semibold disabled:opacity-40 cursor-pointer"
                >
                  {isAr ? 'تحقق من الإجابات' : 'Submit Answers'}
                </button>
              ) : (
                <p className="text-sm font-medium text-[var(--sage)] inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  {isAr ? 'تم تسجيل تقدمك (+25 نقطة)' : 'Reading completed (+25 XP)'}
                </p>
              )}
            </div>
          )}
        </article>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-[var(--ink-muted)]">
          {isAr ? 'نصوص مصنّفة حسب المستوى مع ترجمة تفاعلية لكل كلمة' : 'Levelled passages with click-to-translate words'}
        </p>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink)]">
          {isAr ? 'مركز القراءة' : 'Reading Center'}
        </h1>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {passages.map((p) => {
          const hist = readingHistory[p.id];
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedId(p.id)}
              className="text-start rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 hover:border-[var(--border-strong)] transition-colors cursor-pointer flex items-start gap-4"
            >
              <SceneIllustration scene={p.illustrationKey} className="w-14 h-14 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-xs text-[var(--ink-muted)]">
                  {p.level} · {p.topic} · {p.readingTimeMin} {isAr ? 'د' : 'min'}
                  {hist?.completed ? ` · ${isAr ? 'مكتمل' : 'Completed'}` : ''}
                </p>
                <h2
                  dir={targetLang === 'ar' ? 'rtl' : 'ltr'}
                  className={`mt-1 text-lg font-bold text-[var(--ink)] ${targetLang === 'ar' ? 'font-arabic' : 'font-display'}`}
                >
                  {p.title}
                </h2>
                <p className="mt-1 text-sm text-[var(--ink-secondary)]">{p.titleTranslation}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
