import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCw } from 'lucide-react';
import { getAllVocabForDirection } from '../data';
import { formatIntervalLabel, isWordDueForReview, type ReviewQuality } from '../lib/spaced-repetition/sm2';
import { useAppStore } from '../stores/useAppStore';
import { AudioButton } from '../components/audio/AudioButton';

export const DailyReviewPage: React.FC = () => {
  const profile = useAppStore((s) => s.profile);
  const vocabulary = useAppStore((s) => s.vocabulary);
  const reviewVocabularyWord = useAppStore((s) => s.reviewVocabularyWord);
  const saveVocabularyWord = useAppStore((s) => s.saveVocabularyWord);

  const uiLang = profile?.nativeLanguage ?? 'en';
  const direction = profile?.learningDirection ?? 'en-to-ar';
  const isAr = uiLang === 'ar';
  const ttsLang = direction === 'en-to-ar' ? 'ar-SA' : 'en-US';

  const dueQueue = useMemo(
    () => vocabulary.filter((v) => v.direction === direction && isWordDueForReview(v)),
    [vocabulary, direction]
  );

  const [revealed, setRevealed] = useState(false);
  const [reviewedToday, setReviewedToday] = useState(0);

  const current = dueQueue[0];

  const handleGrade = async (quality: ReviewQuality) => {
    if (!current) return;
    await reviewVocabularyWord(current.id, quality);
    setRevealed(false);
    setReviewedToday((c) => c + 1);
  };

  const seedStarterPack = async () => {
    const starter = getAllVocabForDirection(direction).slice(0, 6);
    for (const w of starter) {
      await saveVocabularyWord(w);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--ink-muted)]">
            {isAr ? 'نظام التكرار المتباعد (SM-2)' : 'SM-2 spaced repetition'}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink)]">
            {isAr ? 'المراجعة اليومية' : 'Daily Review'}
          </h1>
        </div>
        <span className="font-mono-data text-xs text-[var(--ink-muted)]">
          {dueQueue.length} {isAr ? 'متبقية' : 'due'} · {reviewedToday} {isAr ? 'مُراجَعة' : 'done'}
        </span>
      </div>

      {!current ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center space-y-4">
          <CheckCircle2 className="w-10 h-10 text-[var(--sage)] mx-auto" />
          <h2 className="font-display text-xl font-bold text-[var(--ink)]">
            {vocabulary.filter((v) => v.direction === direction).length === 0
              ? isAr ? 'قائمة المراجعة فارغة حالياً' : 'Your review deck is empty'
              : isAr ? 'أكملت جميع مراجعات اليوم!' : 'You are all caught up for today'}
          </h2>
          <p className="text-sm text-[var(--ink-secondary)] max-w-md mx-auto">
            {vocabulary.filter((v) => v.direction === direction).length === 0
              ? isAr
                ? 'يمكنك إضافة 6 كلمات أساسية من المنهج فوراً للبدء بجلسة مراجعة ذكية.'
                : 'Load 6 essential starter words from the curriculum to try spaced repetition right away.'
              : isAr
                ? 'ستعود كلماتك تلقائياً في الموعد الأمثل لترسيخها في الذاكرة طويلة المدى.'
                : 'Your saved words are scheduled automatically and will return when optimal for long-term recall.'}
          </p>
          {vocabulary.filter((v) => v.direction === direction).length === 0 && (
            <button
              type="button"
              onClick={seedStarterPack}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--accent)] text-white text-sm font-semibold hover:bg-[var(--accent-hover)] cursor-pointer"
            >
              <RotateCw className="w-4 h-4" />
              <span>{isAr ? 'إضافة 6 كلمات أساسية' : 'Load 6 starter words'}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-10 text-center space-y-6">
          <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
            <span>{current.topic} · {current.level}</span>
            <span className="font-mono-data">{current.status ?? 'new'} · {formatIntervalLabel(current.interval, uiLang)}</span>
          </div>

          <div className="py-6 space-y-3">
            <p
              dir={direction === 'en-to-ar' ? 'rtl' : 'ltr'}
              className={`text-4xl sm:text-5xl font-bold text-[var(--ink)] ${direction === 'en-to-ar' ? 'font-arabic' : 'font-display'}`}
            >
              {current.word}
            </p>
            <div className="flex justify-center gap-2 pt-2">
              <AudioButton text={current.word} lang={ttsLang} label={isAr ? 'استماع' : 'Listen'} />
              <AudioButton text={current.word} lang={ttsLang} slow label={isAr ? 'بطيء' : 'Slow'} />
            </div>
          </div>

          {!revealed ? (
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="w-full max-w-xs py-3 rounded-lg bg-[var(--brand)] text-[var(--brand-ink)] text-sm font-semibold hover:bg-[var(--brand-hover)] cursor-pointer"
            >
              {isAr ? 'إظهار المعنى' : 'Show Answer'}
            </button>
          ) : (
            <div className="space-y-6 pt-5 border-t border-[var(--border)]">
              <div className="space-y-1.5">
                <p className="text-2xl font-semibold text-[var(--sky)]">{current.translation}</p>
                {current.pronunciation && (
                  <p className="text-xs font-mono-data text-[var(--ink-muted)]">
                    {current.pronunciation} {current.ipa ? `· ${current.ipa}` : ''}
                  </p>
                )}
                {current.exampleSentence && (
                  <p className="mt-3 text-sm text-[var(--ink-secondary)]">
                    <span className={direction === 'en-to-ar' ? 'font-arabic text-base' : ''}>{current.exampleSentence}</span>
                    {current.exampleTranslation && (
                      <span className="block text-xs text-[var(--ink-muted)] mt-0.5">{current.exampleTranslation}</span>
                    )}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-4 gap-2.5">
                {([
                  { q: 1 as ReviewQuality, label: isAr ? 'مرة أخرى' : 'Again', sub: isAr ? 'الآن' : 'Soon', cls: 'border-[var(--danger)]/40 hover:bg-[var(--danger-soft)] text-[var(--danger)]' },
                  { q: 2 as ReviewQuality, label: isAr ? 'صعب' : 'Hard', sub: isAr ? 'قريباً' : '12h+', cls: 'border-[var(--warning)]/40 hover:bg-[var(--warning-soft)] text-[var(--warning)]' },
                  { q: 3 as ReviewQuality, label: isAr ? 'جيد' : 'Good', sub: isAr ? '1–4 ي' : '1–4d', cls: 'border-[var(--sky)]/40 hover:bg-[var(--sky-soft)] text-[var(--sky)]' },
                  { q: 4 as ReviewQuality, label: isAr ? 'سهل' : 'Easy', sub: isAr ? '4+ ي' : '4+d', cls: 'border-[var(--sage)]/40 hover:bg-[var(--sage-soft)] text-[var(--sage)]' },
                ]).map((btn) => (
                  <button
                    key={btn.q}
                    type="button"
                    onClick={() => handleGrade(btn.q)}
                    className={`py-2.5 px-2 rounded-lg border text-center cursor-pointer transition-colors ${btn.cls}`}
                  >
                    <span className="block text-xs font-semibold">{btn.label}</span>
                    <span className="block text-[10px] opacity-80 font-mono-data">{btn.sub}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
