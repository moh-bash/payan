import React from 'react';
import { Card } from '@insiyab/react';
import { AGREEMENT_COMPARISONS } from '../../../data/visual/grammarData';
import { resolveLocalizedText } from '../../../config/i18n';
import type { UILanguage } from '../../../types';
import { WordPronunciationButton } from '../audio/WordPronunciationButton';

interface GrammarComparisonProps {
  uiLang: UILanguage;
  largeScreen?: boolean;
}

export const GrammarComparison: React.FC<GrammarComparisonProps> = ({
  uiLang,
  largeScreen = false,
}) => (
  <div className="grid md:grid-cols-2 gap-4">
    {AGREEMENT_COMPARISONS.map((cmp) => (
      <Card key={cmp.id} className="p-5 space-y-4">
        <h3 className="text-base font-bold text-[var(--ink)]">
          {resolveLocalizedText(cmp.title, uiLang)}
        </h3>
        <div className="space-y-2.5">
          {cmp.pairs.map((pair, i) => (
            <div key={i} className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3 space-y-1.5">
              <div dir="rtl" className="grid grid-cols-2 gap-2 text-center">
                <div className="rounded-lg bg-[var(--surface)] px-2 py-1.5">
                  <span className="text-[10px] text-[var(--ink-muted)] block">
                    {resolveLocalizedText(cmp.leftLabel, uiLang)}
                  </span>
                  <span className={`font-arabic font-bold text-[var(--ink)] ${largeScreen ? 'text-xl' : 'text-base'}`}>
                    {pair.left}
                  </span>
                </div>
                <div className="rounded-lg bg-[var(--surface)] px-2 py-1.5">
                  <span className="text-[10px] text-[var(--ink-muted)] block">
                    {resolveLocalizedText(cmp.rightLabel, uiLang)}
                  </span>
                  <span className={`font-arabic font-bold text-[var(--accent)] ${largeScreen ? 'text-xl' : 'text-base'}`}>
                    {pair.right}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 px-1">
                <span className="text-xs text-[var(--ink-secondary)]">
                  {resolveLocalizedText(pair.meaning, uiLang)}
                </span>
                <WordPronunciationButton text={pair.right} uiLang={uiLang} />
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
          {resolveLocalizedText(cmp.note, uiLang)}
        </p>
      </Card>
    ))}
  </div>
);
