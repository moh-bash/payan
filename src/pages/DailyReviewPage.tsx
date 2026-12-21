import React, { useMemo, useState } from 'react';
import { Badge, Button, Empty, Glass, PageHead, Pill } from '@insiyab/react';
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
  const hasAnyWords = vocabulary.filter((v) => v.direction === direction).length > 0;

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
      <PageHead
        eyebrow={isAr ? 'نظام التكرار المتباعد (SM-2)' : 'SM-2 spaced repetition'}
        title={isAr ? 'المراجعة اليومية' : 'Daily Review'}
        actions={
          <Pill tone={dueQueue.length > 0 ? 'warn' : 'ok'}>
            {dueQueue.length} {isAr ? 'متبقية' : 'due'} · {reviewedToday} {isAr ? 'مُراجَعة' : 'done'}
          </Pill>
        }
      />

      {!current ? (
        <Glass className="rounded-3xl p-10">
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
                  ? 'يمكنك إضافة 6 كلمات أساسية من المنهج فوراً للبدء بجلسة مراجعة ذكية.'
                  : 'Load 6 essential starter words from the curriculum to try spaced repetition right away.'
                : isAr
                  ? 'ستعود كلماتك تلقائياً في الموعد الأمثل لترسيخها في الذاكرة طويلة المدى.'
                  : 'Your saved words are scheduled automatically and will return when optimal for long-term recall.'
            }
          >
            {!hasAnyWords && (
              <Button type="button" variant="primary" size="lg" onClick={seedStarterPack}>
                <RotateCw className="w-4 h-4" />
                <span>{isAr ? 'إضافة 6 كلمات أساسية' : 'Load 6 starter words'}</span>
              </Button>
            )}
          </Empty>
        </Glass>
      ) : (
        <Glass className="rounded-3xl p-7 sm:p-10 text-center space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
            <div className="flex items-center gap-1.5">
              <Badge tone="brand">{current.level}</Badge>
              <Badge tone="mute">{current.topic}</Badge>
            </div>
            <Pill tone="info">
              {current.status ?? 'new'} · {formatIntervalLabel(current.interval, uiLang)}
            </Pill>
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
            <Button
              type="button"
              variant="primary"
              size="lg"
              onClick={() => setRevealed(true)}
              className="w-full max-w-xs mx-auto"
            >
              {isAr ? 'إظهار المعنى' : 'Show Answer'}
            </Button>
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

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {([
                  { q: 1 as ReviewQuality, variant: 'ghost-danger' as const, label: isAr ? 'مرة أخرى' : 'Again', sub: isAr ? 'الآن' : 'Soon' },
                  { q: 2 as ReviewQuality, variant: 'ghost-warning' as const, label: isAr ? 'صعب' : 'Hard', sub: isAr ? 'قريباً' : '12h+' },
                  { q: 3 as ReviewQuality, variant: 'ghost-info' as const, label: isAr ? 'جيد' : 'Good', sub: isAr ? '1–4 ي' : '1–4d' },
                  { q: 4 as ReviewQuality, variant: 'ghost-success' as const, label: isAr ? 'سهل' : 'Easy', sub: isAr ? '4+ ي' : '4+d' },
                ]).map((btn) => (
                  <Button
                    key={btn.q}
                    type="button"
                    variant={btn.variant}
                    onClick={() => handleGrade(btn.q)}
                    className="flex-col h-auto py-3 gap-0.5 border border-[var(--border)]"
                  >
                    <span className="text-xs font-semibold">{btn.label}</span>
                    <span className="text-[10px] opacity-80 font-mono-data">{btn.sub}</span>
                  </Button>
                ))}
              </div>
            </div>
          )}
        </Glass>
      )}
    </div>
  );
};
