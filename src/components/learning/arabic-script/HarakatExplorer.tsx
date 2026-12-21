import React, { useState } from 'react';
import { Badge, Card, Seg } from '@insiyab/react';
import { HARAKAT_CONTRASTS, HARAKAT_GUIDE } from '../../../data/visual/scriptData';
import { resolveLocalizedText } from '../../../config/i18n';
import type { UILanguage } from '../../../types';
import { EducationalReveal, LetterFormMorph } from '../animations/MotionPrimitives';
import { WordPronunciationButton } from '../audio/WordPronunciationButton';

interface HarakatExplorerProps {
  uiLang: UILanguage;
  largeScreen?: boolean;
}

type Carrier = 'ba' | 'kaf' | 'mim' | 'sin';

/**
 * Interactive explorer for Fatḥa, Kasra, Ḍamma, Sukūn, Shadda, Tanwīn, and Long Vowels
 * with live consonant carrier switching and real meaning-change minimal pairs.
 */
export const HarakatExplorer: React.FC<HarakatExplorerProps> = ({
  uiLang,
  largeScreen = false,
}) => {
  const isAr = uiLang === 'ar';
  const [carrier, setCarrier] = useState<Carrier>('ba');
  const [selectedId, setSelectedId] = useState(HARAKAT_GUIDE[0].id);

  const active = HARAKAT_GUIDE.find((h) => h.id === selectedId) ?? HARAKAT_GUIDE[0];
  const sampleFor = (entry: typeof active) =>
    carrier === 'ba'
      ? entry.sampleWithBa
      : carrier === 'kaf'
        ? entry.sampleWithKaf
        : carrier === 'mim'
          ? entry.sampleWithMim
          : entry.sampleWithSin;

  return (
    <div className="space-y-6">
      {/* Carrier Letter Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium text-[var(--ink-secondary)]">
          {isAr
            ? 'اختر حرفاً لتجربة جميع الحركات والمدود عليه:'
            : 'Choose a base letter to compare every vowel mark and long vowel:'}
        </p>
        <Seg
          label={isAr ? 'الحرف الأساسي' : 'Base letter'}
          value={carrier}
          onValueChange={(v) => setCarrier(v as Carrier)}
          options={[
            { value: 'ba', label: 'ب' },
            { value: 'kaf', label: 'ك' },
            { value: 'mim', label: 'م' },
            { value: 'sin', label: 'س' },
          ]}
        />
      </div>

      {/* Mark Grid */}
      <div dir="rtl" className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
        {HARAKAT_GUIDE.map((entry) => {
          const isSelected = entry.id === active.id;
          return (
            <button
              key={entry.id}
              type="button"
              onClick={() => setSelectedId(entry.id)}
              aria-pressed={isSelected}
              className={`rounded-2xl border p-3.5 text-center transition-colors cursor-pointer ${
                isSelected
                  ? 'border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--ink)]'
                  : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--brand)]/60'
              }`}
            >
              <span className={`font-arabic font-bold block leading-tight text-[var(--ink)] ${largeScreen ? 'text-4xl' : 'text-3xl'}`}>
                {sampleFor(entry)}
              </span>
              <span className="text-[11px] font-medium text-[var(--ink-muted)] mt-1 block">
                {resolveLocalizedText(entry.name, uiLang)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Mark Detail */}
      <LetterFormMorph formKey={`${active.id}-${carrier}`}>
        <Card className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div
              dir="rtl"
              className="w-20 h-20 rounded-2xl bg-[var(--surface-warm)] border border-[var(--border)] flex items-center justify-center font-arabic text-5xl font-bold text-[var(--accent)]"
            >
              {sampleFor(active)}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-bold text-[var(--ink)]">
                  {resolveLocalizedText(active.name, uiLang)}
                </h3>
                <Badge tone="brand">{active.category}</Badge>
              </div>
              <p className="text-sm text-[var(--ink-secondary)]">
                {resolveLocalizedText(active.soundHint, uiLang)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl bg-[var(--surface-subtle)] p-4">
            <div className="text-center">
              <p dir="rtl" className={`font-arabic font-bold text-[var(--ink)] ${largeScreen ? 'text-3xl' : 'text-2xl'}`}>
                {active.exampleWord}
              </p>
              <p className="text-xs text-[var(--sky)]">{resolveLocalizedText(active.exampleMeaning, uiLang)}</p>
              <p className="text-[11px] font-mono-data text-[var(--ink-muted)]">{active.exampleTranslit}</p>
            </div>
            <WordPronunciationButton text={active.exampleWord} uiLang={uiLang} />
          </div>
        </Card>
      </LetterFormMorph>

      {/* Meaning Change Minimal Pairs */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-[var(--ink)]">
          {isAr
            ? 'كيف تغيّر الحركات المعنى والوظيفة النحوية؟'
            : 'How ḥarakāt change pronunciation and meaning'}
        </h3>
        <div className="grid md:grid-cols-3 gap-4">
          {HARAKAT_CONTRASTS.map((group, idx) => (
            <EducationalReveal key={group.id} delay={idx * 0.05}>
              <Card className="p-4 sm:p-5 h-full space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                    {isAr ? 'نفس الحروف' : 'Same skeleton'}
                  </span>
                  <span dir="rtl" className="font-arabic text-base text-[var(--ink-muted)]">
                    {group.base}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {group.forms.map((f) => (
                    <div
                      key={f.word}
                      className="flex items-center justify-between gap-2 rounded-xl bg-[var(--surface-subtle)] px-3 py-2"
                    >
                      <div>
                        <span dir="rtl" className={`font-arabic font-bold text-[var(--ink)] block ${largeScreen ? 'text-2xl' : 'text-xl'}`}>
                          {f.word}
                        </span>
                        <span className="text-[11px] text-[var(--ink-secondary)]">
                          {resolveLocalizedText(f.meaning, uiLang)}
                        </span>
                      </div>
                      <WordPronunciationButton text={f.word} uiLang={uiLang} />
                    </div>
                  ))}
                </div>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                  {resolveLocalizedText(group.note, uiLang)}
                </p>
              </Card>
            </EducationalReveal>
          ))}
        </div>
      </div>
    </div>
  );
};
