import React, { useMemo, useState } from 'react';
import { Alert, Badge, Button, Card, Seg } from '@insiyab/react';
import { CheckCircle2, RotateCw, XCircle } from 'lucide-react';
import { ARABIC_ALPHABET } from '../../../data/curricula/arabic/alphabet';
import {
  joinArabicLetters,
  SIMILAR_LETTER_GROUPS,
  WORD_BUILD_CHALLENGES,
} from '../../../data/visual/scriptData';
import { resolveLocalizedText } from '../../../config/i18n';
import type { UILanguage } from '../../../types';
import { WordPronunciationButton } from '../audio/WordPronunciationButton';

interface LetterActivitiesProps {
  uiLang: UILanguage;
  onActivityComplete?: (scorePct: number) => void;
}

type ActivityMode = 'match-shape' | 'spot-letter' | 'build-word';

/**
 * Reusable interactive Arabic letter activities:
 * 1) Match letters with positional shapes
 * 2) Distinguish similar dotted letters inside words
 * 3) Join letters in RTL order to build real Arabic words
 */
export const LetterActivities: React.FC<LetterActivitiesProps> = ({
  uiLang,
  onActivityComplete,
}) => {
  const isAr = uiLang === 'ar';
  const [mode, setMode] = useState<ActivityMode>('match-shape');
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [builtLetters, setBuiltLetters] = useState<string[]>([]);
  const [checkedBuild, setCheckedBuild] = useState(false);

  const shapeTarget = ARABIC_ALPHABET[(round * 3 + 1) % ARABIC_ALPHABET.length];
  const shapeOptions = useMemo(() => {
    const distractors = [
      ARABIC_ALPHABET[(round * 3 + 4) % ARABIC_ALPHABET.length],
      ARABIC_ALPHABET[(round * 3 + 7) % ARABIC_ALPHABET.length],
      ARABIC_ALPHABET[(round * 3 + 11) % ARABIC_ALPHABET.length],
    ];
    return [shapeTarget, ...distractors].sort((a, b) => a.name.localeCompare(b.name));
  }, [round, shapeTarget]);

  const similarGroup = SIMILAR_LETTER_GROUPS[round % SIMILAR_LETTER_GROUPS.length];
  const targetSimilar = similarGroup.letters[round % similarGroup.letters.length];
  const similarCard = ARABIC_ALPHABET.find((l) => l.letter === targetSimilar) ?? ARABIC_ALPHABET[1];

  const wordChallenge = WORD_BUILD_CHALLENGES[round % WORD_BUILD_CHALLENGES.length];
  const scrambledLetters = useMemo(
    () => [...wordChallenge.letters].reverse(),
    [wordChallenge]
  );

  const resetRound = (nextRound: number) => {
    setRound(nextRound);
    setPicked(null);
    setBuiltLetters([]);
    setCheckedBuild(false);
  };

  const handleBuildCheck = () => {
    setCheckedBuild(true);
    const ok = builtLetters.join('') === wordChallenge.letters.join('');
    onActivityComplete?.(ok ? 100 : 0);
  };

  const isBuildCorrect = builtLetters.join('') === wordChallenge.letters.join('');

  return (
    <Card className="p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-[var(--ink-muted)]">
            {isAr ? 'تدريبات بصرية على الحروف' : 'Interactive script practice'}
          </p>
          <h3 className="text-base font-bold text-[var(--ink)]">
            {isAr ? 'أنشطة الحروف والوصل' : 'Letter & Joining Activities'}
          </h3>
        </div>
        <Seg
          label={isAr ? 'نوع النشاط' : 'Script activity'}
          value={mode}
          onValueChange={(val) => {
            setMode(val as ActivityMode);
            resetRound(0);
          }}
          options={[
            { value: 'match-shape', label: isAr ? 'مطابقة الشكل' : 'Match Shape' },
            { value: 'spot-letter', label: isAr ? 'الحروف المتشابهة' : 'Similar Letters' },
            { value: 'build-word', label: isAr ? 'بناء كلمة' : 'Build Word' },
          ]}
        />
      </div>

      {/* Match Positional Shape */}
      {mode === 'match-shape' && (
        <div className="space-y-4 text-center">
          <p className="text-sm text-[var(--ink-secondary)]">
            {isAr
              ? `أي شكل يُمثّل حرف «${shapeTarget.nameAr ?? shapeTarget.letter}» في وسط الكلمة؟`
              : `Which positional form belongs to ${shapeTarget.name} (${shapeTarget.letter}) in the middle of a word?`}
          </p>
          <div dir="rtl" className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {shapeOptions.map((opt) => {
              const isSelected = picked === opt.letter;
              const isRight = opt.letter === shapeTarget.letter;
              let cls = 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--brand)]';
              if (picked && isRight) cls = 'border-[var(--sage)] bg-[var(--sage-soft)]';
              else if (picked && isSelected && !isRight) cls = 'border-[var(--danger)] bg-[var(--danger-soft)]';
              return (
                <button
                  key={opt.letter}
                  type="button"
                  disabled={Boolean(picked)}
                  onClick={() => {
                    setPicked(opt.letter);
                    onActivityComplete?.(opt.letter === shapeTarget.letter ? 100 : 0);
                  }}
                  className={`rounded-2xl border p-5 font-arabic text-4xl font-bold text-[var(--ink)] cursor-pointer transition-colors ${cls}`}
                >
                  {opt.medial}
                </button>
              );
            })}
          </div>
          {picked && (
            <Alert tone={picked === shapeTarget.letter ? 'ok' : 'bad'}>
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs sm:text-sm">
                  {shapeTarget.name} ({shapeTarget.letter}) →{' '}
                  <strong dir="rtl" className="font-arabic text-lg">{shapeTarget.medial}</strong>
                  {' '}· {shapeTarget.connectsLeft ? (isAr ? 'يتصل باليسار' : 'connects left') : (isAr ? 'لا يتصل باليسار' : 'non-connector')}
                </span>
                <Button type="button" size="sm" variant="secondary" onClick={() => resetRound(round + 1)}>
                  {isAr ? 'التالي' : 'Next'}
                </Button>
              </div>
            </Alert>
          )}
        </div>
      )}

      {/* Distinguish Similar Letters */}
      {mode === 'spot-letter' && (
        <div className="space-y-4 text-center">
          <div className="space-y-1">
            <Badge tone="brand">{similarGroup.letters.join(' · ')}</Badge>
            <p className="text-sm text-[var(--ink-secondary)]">
              {isAr
                ? `استمع أو اقرأ الوصف واختر الحرف: «${similarCard.sound}»`
                : `Identify the letter pronounced "${similarCard.sound}" (${similarCard.ipa})`}
            </p>
            <div className="flex justify-center pt-1">
              <WordPronunciationButton text={similarCard.exampleWord} uiLang={uiLang} label={isAr ? 'استمع للمثال' : 'Hear example'} />
            </div>
          </div>
          <div dir="rtl" className="flex justify-center gap-3">
            {similarGroup.letters.map((ch) => {
              const isSelected = picked === ch;
              const isRight = ch === targetSimilar;
              let cls = 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--brand)]';
              if (picked && isRight) cls = 'border-[var(--sage)] bg-[var(--sage-soft)]';
              else if (picked && isSelected && !isRight) cls = 'border-[var(--danger)] bg-[var(--danger-soft)]';
              return (
                <button
                  key={ch}
                  type="button"
                  disabled={Boolean(picked)}
                  onClick={() => {
                    setPicked(ch);
                    onActivityComplete?.(ch === targetSimilar ? 100 : 0);
                  }}
                  className={`w-20 h-20 rounded-2xl border font-arabic text-5xl font-bold text-[var(--ink)] cursor-pointer transition-colors ${cls}`}
                >
                  {ch}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-[var(--ink-muted)]">{resolveLocalizedText(similarGroup.tip, uiLang)}</p>
          {picked && (
            <Button type="button" size="sm" variant="primary" onClick={() => resetRound(round + 1)}>
              {isAr ? 'مجموعة أخرى' : 'Next pair'}
            </Button>
          )}
        </div>
      )}

      {/* Build & Join a Real Arabic Word */}
      {mode === 'build-word' && (
        <div className="space-y-4 text-center">
          <div className="space-y-1">
            <p className="text-sm text-[var(--ink-secondary)]">
              {isAr
                ? `رتّب الحروف لتكوين كلمة بمعنى «${resolveLocalizedText(wordChallenge.meaning, uiLang)}»`
                : `Arrange the letters (RTL) to form the Arabic word for "${resolveLocalizedText(wordChallenge.meaning, uiLang)}"`}
            </p>
            <div className="flex justify-center">
              <WordPronunciationButton text={wordChallenge.joined} uiLang={uiLang} label={isAr ? 'استمع' : 'Listen'} />
            </div>
          </div>

          <div
            dir="rtl"
            className="min-h-20 rounded-2xl border-2 border-dashed border-[var(--border)] bg-[var(--surface-subtle)] flex items-center justify-center px-4"
          >
            {builtLetters.length === 0 ? (
              <span className="text-xs text-[var(--ink-muted)]">
                {isAr ? 'اضغط على الحروف أدناه لترتيبها متصلة' : 'Tap letters below — watch them join naturally'}
              </span>
            ) : (
              <span className="font-arabic text-4xl font-bold text-[var(--ink)]">
                {joinArabicLetters(builtLetters)}
              </span>
            )}
          </div>

          <div dir="rtl" className="flex justify-center gap-2.5 flex-wrap">
            {scrambledLetters.map((letter, idx) => {
              const used = builtLetters.filter((l) => l === letter).length >=
                wordChallenge.letters.filter((l) => l === letter).length;
              return (
                <button
                  key={`${letter}-${idx}`}
                  type="button"
                  disabled={used || checkedBuild}
                  onClick={() => setBuiltLetters((prev) => [...prev, letter])}
                  className="w-14 h-14 rounded-xl border border-[var(--border)] bg-[var(--surface)] font-arabic text-3xl font-bold text-[var(--ink)] hover:border-[var(--brand)] disabled:opacity-35 cursor-pointer"
                >
                  {letter}
                </button>
              );
            })}
          </div>

          {!checkedBuild ? (
            <div className="flex justify-center gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setBuiltLetters([])}>
                <RotateCw className="w-3.5 h-3.5" />
                <span>{isAr ? 'مسح' : 'Clear'}</span>
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={builtLetters.length !== wordChallenge.letters.length}
                onClick={handleBuildCheck}
              >
                {isAr ? 'تحقّق من الكلمة' : 'Check word'}
              </Button>
            </div>
          ) : (
            <Alert tone={isBuildCorrect ? 'ok' : 'bad'}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm">
                  {isBuildCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  <span>
                    {wordChallenge.joined} ({wordChallenge.translit}) — {resolveLocalizedText(wordChallenge.meaning, uiLang)}
                  </span>
                </div>
                <Button type="button" size="sm" variant="secondary" onClick={() => resetRound(round + 1)}>
                  {isAr ? 'كلمة أخرى' : 'Next word'}
                </Button>
              </div>
            </Alert>
          )}
        </div>
      )}
    </Card>
  );
};
