import React from 'react';
import { Card } from '@insiyab/react';
import { resolveLocalizedText } from '../../../config/i18n';
import { getVocabTranslation } from '../../../lib/vocabulary/service';
import type { EnrichedVocabItem, UILanguage } from '../../../types';
import { ContextualExample } from './ContextualExample';

interface VocabularyComparisonProps {
  items: EnrichedVocabItem[];
  title?: string;
  uiLang: UILanguage;
}

/**
 * Side-by-side comparison for related Arabic words (same root) or multiple senses of a single polysemous word.
 */
export const VocabularyComparison: React.FC<VocabularyComparisonProps> = ({
  items,
  title,
  uiLang,
}) => {
  if (items.length === 0) return null;

  return (
    <Card className="p-5 space-y-4">
      {title && <h3 className="text-base font-bold text-[var(--ink)]">{title}</h3>}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {items.map((item) => (
          <div key={item.id} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-2.5">
            <div>
              <p dir="rtl" className="font-arabic text-2xl font-bold text-[var(--ink)]">{item.word}</p>
              <p className="text-sm font-semibold text-[var(--sky)]">{getVocabTranslation(item, uiLang)}</p>
              {item.root && (
                <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                  {uiLang === 'ar' ? 'الجذر:' : 'Root:'} <span dir="rtl" className="font-arabic font-semibold">{item.root}</span>
                </p>
              )}
            </div>
            {item.senses.length > 1 ? (
              <div className="space-y-1.5">
                {item.senses.map((s) => (
                  <ContextualExample
                    key={s.id}
                    senseLabel={resolveLocalizedText(s.gloss, uiLang)}
                    sentence={s.exampleSentence || item.word}
                    translation={s.exampleTranslation ? resolveLocalizedText(s.exampleTranslation, uiLang) : undefined}
                    uiLang={uiLang}
                  />
                ))}
              </div>
            ) : item.exampleSentence ? (
              <ContextualExample
                sentence={item.exampleSentence}
                translation={item.exampleTranslation}
                uiLang={uiLang}
              />
            ) : null}
          </div>
        ))}
      </div>
    </Card>
  );
};
