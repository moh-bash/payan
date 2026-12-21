import React, { useMemo, useState } from 'react';
import { Alert, Button, Card } from '@insiyab/react';
import { CheckCircle2, RotateCw, XCircle } from 'lucide-react';
import { SENTENCE_STRUCTURES } from '../../../data/visual/grammarData';
import { resolveLocalizedText } from '../../../config/i18n';
import type { UILanguage } from '../../../types';
import { WordPronunciationButton } from '../audio/WordPronunciationButton';

interface SentenceBuilderProps {
  uiLang: UILanguage;
  onComplete?: (scorePct: number) => void;
}

/**
 * Interactive Arabic sentence builder where learners assemble nominal and verbal sentences in RTL order.
 */
export const SentenceBuilder: React.FC<SentenceBuilderProps> = ({ uiLang, onComplete }) => {
  const isAr = uiLang === 'ar';
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);

  const target = SENTENCE_STRUCTURES[idx % SENTENCE_STRUCTURES.length];
  const expectedWords = useMemo(() => target.segments.map((s) => s.text), [target]);
  const bankWords = useMemo(() => [...expectedWords].reverse(), [expectedWords]);

  const isCorrect = picked.join(' ') === expectedWords.join(' ');

  const handleCheck = () => {
    setChecked(true);
    onComplete?.(isCorrect ? 100 : 0);
  };

  const resetTo = (nextIdx: number) => {
    setIdx(nextIdx);
    setPicked([]);
    setChecked(false);
  };

  return (
    <Card className="p-5 sm:p-6 space-y-4">
      <div className="space-y-1 text-center">
        <p className="text-xs font-medium text-[var(--ink-muted)]">
          {resolveLocalizedText(target.formula, uiLang)}
        </p>
        <p className="text-base font-bold text-[var(--ink)]">
          {resolveLocalizedText(target.translation, uiLang)}
        </p>
      </div>

      <div
        dir="rtl"
        className="min-h-16 rounded-2xl border-2 border-dashed border-[var(--border)] bg-[var(--surface-subtle)] p-3 flex flex-wrap gap-2 justify-center items-center"
      >
        {picked.length === 0 ? (
          <span className="text-xs text-[var(--ink-muted)]">
            {isAr ? 'اختر أجزاء الجملة بالترتيب الصحيح' : 'Tap blocks below in natural RTL Arabic order'}
          </span>
        ) : (
          picked.map((word, i) => (
            <button
              key={`${word}-${i}`}
              type="button"
              disabled={checked}
              onClick={() => setPicked((prev) => prev.filter((_, j) => j !== i))}
              className="px-3.5 py-2 rounded-xl bg-[var(--brand)]/15 border border-[var(--brand)]/40 font-arabic text-xl font-bold text-[var(--ink)] cursor-pointer"
            >
              {word}
            </button>
          ))
        )}
      </div>

      <div dir="rtl" className="flex flex-wrap gap-2 justify-center">
        {bankWords.map((word, i) => {
          const used = picked.includes(word);
          return (
            <button
              key={`${word}-${i}`}
              type="button"
              disabled={used || checked}
              onClick={() => setPicked((prev) => [...prev, word])}
              className="px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] font-arabic text-xl font-semibold text-[var(--ink)] hover:border-[var(--brand)] disabled:opacity-35 cursor-pointer"
            >
              {word}
            </button>
          );
        })}
      </div>

      {!checked ? (
        <div className="flex justify-center gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={() => setPicked([])}>
            <RotateCw className="w-3.5 h-3.5" />
            <span>{isAr ? 'مسح' : 'Clear'}</span>
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={picked.length !== expectedWords.length}
            onClick={handleCheck}
          >
            {isAr ? 'تحقّق' : 'Check sentence'}
          </Button>
        </div>
      ) : (
        <Alert tone={isCorrect ? 'ok' : 'bad'}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm">
              {isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
              <span dir="rtl" className="font-arabic text-lg font-bold">{target.sentence}</span>
              <WordPronunciationButton text={target.sentence} uiLang={uiLang} />
            </div>
            <Button type="button" size="sm" variant="secondary" onClick={() => resetTo(idx + 1)}>
              {isAr ? 'جملة أخرى' : 'Next sentence'}
            </Button>
          </div>
        </Alert>
      )}
    </Card>
  );
};
