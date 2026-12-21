import React, { useState } from 'react';
import { Badge, Button, Card, Pill } from '@insiyab/react';
import { ArrowLeft, Info, Link2Off, RotateCw } from 'lucide-react';
import { ARABIC_ALPHABET } from '../../../data/curricula/arabic/alphabet';
import { getLetterFormationSteps, NON_CONNECTING_LETTERS } from '../../../data/visual/scriptData';
import { resolveLocalizedText } from '../../../config/i18n';
import type { LetterCard, UILanguage } from '../../../types';
import { LetterFormMorph } from '../animations/MotionPrimitives';
import { WordPronunciationButton } from '../audio/WordPronunciationButton';

interface LetterExplorerProps {
  letters?: LetterCard[];
  uiLang: UILanguage;
  largeScreen?: boolean;
}

/**
 * Interactive Arabic alphabet explorer showing all 4 positional shapes, proper RTL joining,
 * non-connecting letters, short-vowel syllable forms, audio playback, and honest step-by-step formation notes.
 */
export const LetterExplorer: React.FC<LetterExplorerProps> = ({
  letters = ARABIC_ALPHABET,
  uiLang,
  largeScreen = false,
}) => {
  const isAr = uiLang === 'ar';
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const active = letters[selectedIdx] ?? letters[0];

  if (!active) return null;

  const formation = getLetterFormationSteps(active.letter);
  const vowelForms = [
    { label: isAr ? 'فتحة' : 'Fatḥa', text: `${active.letter}\u064E`, sound: 'a' },
    { label: isAr ? 'كسرة' : 'Kasra', text: `${active.letter}\u0650`, sound: 'i' },
    { label: isAr ? 'ضمة' : 'Ḍamma', text: `${active.letter}\u064F`, sound: 'u' },
    { label: isAr ? 'سكون' : 'Sukūn', text: `${active.letter}\u0652`, sound: '—' },
  ];

  const handleSelect = (idx: number) => {
    setSelectedIdx(idx);
    setActiveStep(0);
  };

  const replayFormation = () => {
    setActiveStep(0);
    let step = 0;
    const timer = window.setInterval(() => {
      step += 1;
      if (step >= formation.steps.length) {
        window.clearInterval(timer);
      } else {
        setActiveStep(step);
      }
    }, 650);
  };

  return (
    <div className="space-y-5">
      {/* Alphabet Grid (RTL order) */}
      <div
        dir="rtl"
        className="grid grid-cols-7 sm:grid-cols-9 md:grid-cols-14 gap-1.5"
        role="listbox"
        aria-label={isAr ? 'الأبجدية العربية' : 'Arabic alphabet'}
      >
        {letters.map((item, idx) => {
          const isSelected = idx === selectedIdx;
          const isNonConn = (NON_CONNECTING_LETTERS as readonly string[]).includes(item.letter);
          return (
            <button
              key={item.letter}
              type="button"
              role="option"
              aria-selected={isSelected}
              onClick={() => handleSelect(idx)}
              className={`relative aspect-square rounded-xl border flex flex-col items-center justify-center transition-colors cursor-pointer ${
                isSelected
                  ? 'border-[var(--brand)] bg-[var(--brand)] text-[var(--brand-ink)] font-bold shadow-sm'
                  : isNonConn
                    ? 'border-[var(--warning)]/40 bg-[var(--warning-soft)]/50 text-[var(--ink)] hover:border-[var(--brand)]'
                    : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--brand)]'
              }`}
              title={`${item.name} (${item.sound})`}
            >
              <span className={`font-arabic leading-none ${largeScreen ? 'text-2xl' : 'text-xl'}`}>
                {item.letter}
              </span>
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--ink-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-[var(--warning-soft)] border border-[var(--warning)]/40 inline-block" />
          {isAr
            ? `حروف لا تتصل بما بعدها: ${NON_CONNECTING_LETTERS.join(' · ')}`
            : `Non-connecting letters (left): ${NON_CONNECTING_LETTERS.join(' · ')}`}
        </span>
      </div>

      {/* Active Letter Showcase */}
      <LetterFormMorph formKey={active.letter}>
        <Card className="p-5 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                dir="rtl"
                className={`rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border)] flex items-center justify-center font-arabic font-bold text-[var(--brand)] ${
                  largeScreen ? 'w-24 h-24 text-6xl' : 'w-20 h-20 text-5xl'
                }`}
              >
                {active.letter}
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className={`font-bold text-[var(--ink)] ${largeScreen ? 'text-2xl' : 'text-xl'}`}>
                    {active.name}
                    {active.nameAr ? <span className="font-arabic ms-2 text-[var(--ink-secondary)]">({active.nameAr})</span> : null}
                  </h3>
                  {!active.connectsLeft && (
                    <Badge tone="warn">
                      <Link2Off className="w-3 h-3 inline me-1" />
                      {isAr ? 'لا يتصل باليسار' : 'Non-connector'}
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-[var(--ink-secondary)]">
                  {active.sound} · <span className="font-mono-data text-xs text-[var(--ink-muted)]">{active.ipa}</span>
                </p>
                <div className="pt-1 flex flex-wrap gap-2">
                  <WordPronunciationButton
                    text={active.exampleWord}
                    uiLang={uiLang}
                    label={isAr ? `استمع: ${active.exampleWord}` : `Hear example`}
                  />
                  <WordPronunciationButton
                    text={active.nameAr || active.letter}
                    uiLang={uiLang}
                    label={isAr ? 'اسم الحرف' : 'Letter name'}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[var(--surface-warm)] px-4 py-3 text-center min-w-[140px]">
              <span className="text-[11px] text-[var(--ink-muted)] block">{isAr ? 'كلمة مثال' : 'Example word'}</span>
              <p dir="rtl" className={`font-arabic font-bold text-[var(--ink)] ${largeScreen ? 'text-3xl' : 'text-2xl'}`}>
                {active.exampleWord}
              </p>
              <p className="text-xs text-[var(--sky)] font-medium">{active.exampleMeaning}</p>
              <p className="text-[11px] font-mono-data text-[var(--ink-muted)]">{active.exampleTranslit}</p>
            </div>
          </div>

          {/* 4 Positional Forms (RTL reading order) */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[var(--ink-muted)]">
              {isAr ? 'أشكال الحرف حسب موقعه (من اليمين إلى اليسار)' : 'Positional forms (Arabic flows right-to-left ←)'}
            </p>
            <div dir="rtl" className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: isAr ? 'منفصل' : 'Isolated', glyph: active.isolated },
                { label: isAr ? 'أول الكلمة' : 'Initial', glyph: active.initial },
                { label: isAr ? 'وسط الكلمة' : 'Medial', glyph: active.medial },
                { label: isAr ? 'آخر الكلمة' : 'Final', glyph: active.final },
              ].map((pos) => (
                <div
                  key={pos.label}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 text-center space-y-1"
                >
                  <p className={`font-arabic font-bold text-[var(--ink)] ${largeScreen ? 'text-5xl' : 'text-4xl'}`}>
                    {pos.glyph}
                  </p>
                  <p className="text-[11px] font-medium text-[var(--ink-muted)]">{pos.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Short Vowel Matrix */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[var(--ink-muted)]">
              {isAr ? 'الحرف مع الحركات القصيرة' : 'With short vowel marks (ḥarakāt)'}
            </p>
            <div dir="rtl" className="grid grid-cols-4 gap-2.5">
              {vowelForms.map((vf) => (
                <button
                  key={vf.label}
                  type="button"
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--brand)] p-3 text-center transition-colors cursor-pointer"
                  onClick={() => undefined}
                >
                  <span className={`font-arabic font-bold text-[var(--ink)] block ${largeScreen ? 'text-4xl' : 'text-3xl'}`}>
                    {vf.text}
                  </span>
                  <span className="text-[11px] text-[var(--ink-muted)] block">{vf.label}</span>
                  <span className="text-[10px] font-mono-data text-[var(--sky)]">{vf.sound}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Step-by-step Formation Guide (Honest, no fake handwriting canvas) */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--canvas)]/60 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ArrowLeft className="w-4 h-4 text-[var(--brand)]" />
                <span className="text-xs font-semibold text-[var(--ink)]">
                  {isAr ? 'خطوات كتابة الحرف (من اليمين إلى اليسار)' : 'How to form this letter (step-by-step, RTL ←)'}
                </span>
              </div>
              <Button type="button" variant="ghost" size="sm" onClick={replayFormation}>
                <RotateCw className="w-3.5 h-3.5" />
                <span>{isAr ? 'إعادة العرض' : 'Replay steps'}</span>
              </Button>
            </div>
            <ol className="space-y-2">
              {formation.steps.map((step, idx) => {
                const isCurrent = idx <= activeStep;
                return (
                  <li
                    key={idx}
                    onClick={() => setActiveStep(idx)}
                    className={`flex items-start gap-2.5 text-xs sm:text-sm rounded-xl p-2.5 transition-colors cursor-pointer ${
                      isCurrent ? 'bg-[var(--brand)]/10 text-[var(--ink)]' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    <Pill tone={isCurrent ? 'ok' : 'mute'}>{idx + 1}</Pill>
                    <span className="leading-relaxed">{resolveLocalizedText(step, uiLang)}</span>
                  </li>
                );
              })}
            </ol>
            <p className="flex items-start gap-1.5 text-[11px] text-[var(--ink-muted)] pt-1">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{active.articulationTip}</span>
            </p>
          </div>
        </Card>
      </LetterFormMorph>
    </div>
  );
};
