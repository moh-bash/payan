import React, { useState } from 'react';
import { Card } from '@insiyab/react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { resolveLocalizedText } from '../../../config/i18n';
import type { GrammarPoint, UILanguage } from '../../../types';
import { WordPronunciationButton } from '../audio/WordPronunciationButton';

interface InteractiveRuleCardProps {
  point: GrammarPoint;
  uiLang: UILanguage;
  defaultOpen?: boolean;
}

export const InteractiveRuleCard: React.FC<InteractiveRuleCardProps> = ({
  point,
  uiLang,
  defaultOpen = true,
}) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <Card className="p-5 space-y-3">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-3 text-start cursor-pointer"
      >
        <div>
          <h3 className="text-base font-bold text-[var(--ink)]">
            {resolveLocalizedText(point.title, uiLang)}
          </h3>
          <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
            {resolveLocalizedText(point.summary, uiLang)}
          </p>
        </div>
        {open ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
      </button>

      {open && (
        <div className="space-y-3 pt-2 border-t border-[var(--border)]">
          <div className="rounded-xl bg-[var(--surface-warm)] px-3.5 py-2.5 text-sm font-medium text-[var(--ink)]">
            {point.rule}
          </div>
          <div className="space-y-2">
            {point.examples.map((ex, i) => (
              <div key={i} className="flex items-center justify-between gap-3 rounded-xl bg-[var(--surface-subtle)] p-3">
                <div>
                  <p dir="rtl" className="font-arabic text-lg font-semibold text-[var(--ink)]">{ex.target}</p>
                  <p className="text-xs text-[var(--ink-secondary)]">{ex.native}</p>
                </div>
                <WordPronunciationButton text={ex.target} uiLang={uiLang} />
              </div>
            ))}
          </div>
          {point.commonMistake && (
            <p className="text-xs text-[var(--warning)] leading-relaxed">
              {resolveLocalizedText(point.commonMistake, uiLang)}
            </p>
          )}
        </div>
      )}
    </Card>
  );
};
