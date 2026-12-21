import React, { useState } from 'react';
import { Badge, Card } from '@insiyab/react';
import { ARABIC_PRONOUNS, type PronounId } from '../../../data/visual/grammarData';
import { resolveLocalizedText } from '../../../config/i18n';
import type { UILanguage } from '../../../types';
import { LetterFormMorph } from '../animations/MotionPrimitives';
import { WordPronunciationButton } from '../audio/WordPronunciationButton';

interface PronounExplorerProps {
  uiLang: UILanguage;
  largeScreen?: boolean;
}

/**
 * Structured visual explorer covering all 12 standard independent Arabic pronouns.
 */
export const PronounExplorer: React.FC<PronounExplorerProps> = ({
  uiLang,
  largeScreen = false,
}) => {
  const isAr = uiLang === 'ar';
  const [selectedId, setSelectedId] = useState<PronounId>('ana');
  const active = ARABIC_PRONOUNS.find((p) => p.id === selectedId) ?? ARABIC_PRONOUNS[0];

  const groups: { title: string; person: '1st' | '2nd' | '3rd' }[] = [
    { title: isAr ? 'المتكلّم (1st)' : '1st Person (Speaker)', person: '1st' },
    { title: isAr ? 'المخاطَب (2nd)' : '2nd Person (Addressed)', person: '2nd' },
    { title: isAr ? 'الغائب (3rd)' : '3rd Person (Other)', person: '3rd' },
  ];

  return (
    <div className="space-y-5">
      <div className="grid md:grid-cols-3 gap-4">
        {groups.map((grp) => (
          <Card key={grp.person} className="p-4 space-y-2.5">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
              {grp.title}
            </h4>
            <div dir="rtl" className="grid grid-cols-2 gap-2">
              {ARABIC_PRONOUNS.filter((p) => p.person === grp.person).map((p) => {
                const selected = p.id === active.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSelectedId(p.id)}
                    className={`rounded-xl border p-2.5 text-center transition-colors cursor-pointer ${
                      selected
                        ? 'border-[var(--brand)] bg-[var(--brand)] text-[var(--brand-ink)]'
                        : 'border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--brand)]/60 text-[var(--ink)]'
                    }`}
                  >
                    <span className={`font-arabic font-bold block ${largeScreen ? 'text-2xl' : 'text-xl'}`}>
                      {p.arabic}
                    </span>
                    <span className={`text-[11px] block ${selected ? 'opacity-90' : 'text-[var(--ink-muted)]'}`}>
                      {resolveLocalizedText(p.gloss, uiLang)}
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>
        ))}
      </div>

      <LetterFormMorph formKey={active.id}>
        <Card className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              dir="rtl"
              className="w-20 h-20 rounded-2xl bg-[var(--surface-warm)] border border-[var(--border)] flex items-center justify-center font-arabic text-4xl font-bold text-[var(--brand)]"
            >
              {active.arabic}
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-[var(--ink)]">
                {resolveLocalizedText(active.gloss, uiLang)} ·{' '}
                <span className="font-mono-data text-sm text-[var(--ink-muted)]">{active.translit}</span>
              </h3>
              <div className="flex flex-wrap gap-1.5">
                <Badge tone="brand">{active.person}</Badge>
                <Badge tone="info">{active.number}</Badge>
                <Badge tone="mute">{active.gender}</Badge>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl bg-[var(--surface-subtle)] px-4 py-3">
            <div>
              <p dir="rtl" className={`font-arabic font-bold text-[var(--ink)] ${largeScreen ? 'text-2xl' : 'text-xl'}`}>
                {active.exampleSentence}
              </p>
              <p className="text-xs text-[var(--sky)]">
                {resolveLocalizedText(active.exampleTranslation, uiLang)}
              </p>
            </div>
            <WordPronunciationButton text={active.exampleSentence} uiLang={uiLang} />
          </div>
        </Card>
      </LetterFormMorph>
    </div>
  );
};
