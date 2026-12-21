import React from 'react';
import { Badge } from '@insiyab/react';
import type { UILanguage } from '../../../types';
import { WordPronunciationButton } from '../audio/WordPronunciationButton';

interface ContextualExampleProps {
  sentence: string;
  translation?: string;
  senseLabel?: string;
  uiLang: UILanguage;
  largeScreen?: boolean;
}

export const ContextualExample: React.FC<ContextualExampleProps> = ({
  sentence,
  translation,
  senseLabel,
  uiLang,
  largeScreen = false,
}) => (
  <div className="rounded-xl bg-[var(--surface-subtle)] p-3.5 space-y-1.5">
    <div className="flex items-start justify-between gap-2">
      <div className="space-y-1 min-w-0">
        {senseLabel && <Badge tone="info">{senseLabel}</Badge>}
        <p dir="rtl" className={`font-arabic font-semibold text-[var(--ink)] leading-relaxed ${largeScreen ? 'text-2xl' : 'text-lg'}`}>
          {sentence}
        </p>
      </div>
      <WordPronunciationButton text={sentence} uiLang={uiLang} />
    </div>
    {translation && <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">{translation}</p>}
  </div>
);
