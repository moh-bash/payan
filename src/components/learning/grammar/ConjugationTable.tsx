import React, { useState } from 'react';
import { Badge, Card, Seg } from '@insiyab/react';
import {
  ARABIC_PRONOUNS,
  VERB_CONJUGATIONS,
  type PronounId,
  type VerbTense,
} from '../../../data/visual/grammarData';
import { resolveLocalizedText } from '../../../config/i18n';
import type { UILanguage } from '../../../types';
import { WordPronunciationButton } from '../audio/WordPronunciationButton';

interface ConjugationTableProps {
  uiLang: UILanguage;
  largeScreen?: boolean;
}

/**
 * Interactive verified MSA verb conjugation explorer supporting past, present, future, and imperative.
 */
export const ConjugationTable: React.FC<ConjugationTableProps> = ({
  uiLang,
  largeScreen = false,
}) => {
  const isAr = uiLang === 'ar';
  const [verbId, setVerbId] = useState(VERB_CONJUGATIONS[0].id);
  const [tense, setTense] = useState<VerbTense>('present');
  const [selectedPronoun, setSelectedPronoun] = useState<PronounId>('ana');

  const verb = VERB_CONJUGATIONS.find((v) => v.id === verbId) ?? VERB_CONJUGATIONS[0];
  const forms = verb.tenses[tense];
  const availablePronouns = ARABIC_PRONOUNS.filter((p) => Boolean(forms[p.id]));
  const activePronoun =
    availablePronouns.find((p) => p.id === selectedPronoun) ?? availablePronouns[0];
  const activeForm = activePronoun ? forms[activePronoun.id] : undefined;

  return (
    <Card className="p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {VERB_CONJUGATIONS.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setVerbId(v.id)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                v.id === verb.id
                  ? 'border-[var(--brand)] bg-[var(--brand)] text-[var(--brand-ink)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)]'
              }`}
            >
              <span dir="rtl" className="font-arabic text-sm me-1.5">{v.lemma}</span>
              <span className="opacity-80">({resolveLocalizedText(v.meaning, uiLang)})</span>
            </button>
          ))}
        </div>

        <Seg
          label={isAr ? 'الزمن' : 'Verb tense'}
          value={tense}
          onValueChange={(v) => setTense(v as VerbTense)}
          options={[
            { value: 'past', label: isAr ? 'الماضي' : 'Past' },
            { value: 'present', label: isAr ? 'المضارع' : 'Present' },
            { value: 'future', label: isAr ? 'المستقبل' : 'Future' },
            { value: 'imperative', label: isAr ? 'الأمر' : 'Imperative' },
          ]}
        />
      </div>

      {/* Highlighted Active Selection */}
      {activePronoun && activeForm && (
        <div className="rounded-2xl bg-[var(--surface-warm)] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Badge tone="brand">{isAr ? `الجذر: ${verb.root}` : `Root: ${verb.root}`}</Badge>
            <span dir="rtl" className={`font-arabic font-bold text-[var(--ink)] ${largeScreen ? 'text-4xl' : 'text-3xl'}`}>
              {activePronoun.arabic} {activeForm}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs sm:text-sm text-[var(--ink-secondary)]">
              {resolveLocalizedText(activePronoun.gloss, uiLang)} · {resolveLocalizedText(verb.meaning, uiLang)}
            </span>
            <WordPronunciationButton text={`${activePronoun.arabic} ${activeForm}`} uiLang={uiLang} />
          </div>
        </div>
      )}

      {/* Pronoun Grid */}
      <div dir="rtl" className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
        {availablePronouns.map((p) => {
          const isSelected = activePronoun?.id === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedPronoun(p.id)}
              aria-pressed={isSelected}
              className={`rounded-xl border p-3 text-center transition-colors cursor-pointer ${
                isSelected
                  ? 'border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--ink)]'
                  : 'border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--brand)]/50'
              }`}
            >
              <span className="text-xs text-[var(--ink-muted)] block font-arabic">{p.arabic}</span>
              <span className={`font-arabic font-bold text-[var(--ink)] block mt-0.5 ${largeScreen ? 'text-2xl' : 'text-xl'}`}>
                {forms[p.id]}
              </span>
              <span className="text-[10px] text-[var(--ink-muted)] block">
                {resolveLocalizedText(p.gloss, uiLang)}
              </span>
            </button>
          );
        })}
      </div>

      {tense === 'imperative' && (
        <p className="text-[11px] text-[var(--ink-muted)]">
          {isAr
            ? 'فعل الأمر يُصاغ لضمائر المخاطَب فقط (أنتَ، أنتِ، أنتما، أنتم، أنتن).'
            : 'The Arabic imperative exists only for 2nd-person pronouns (you).'}
        </p>
      )}
    </Card>
  );
};
