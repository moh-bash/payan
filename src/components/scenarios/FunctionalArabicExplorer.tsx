import React, { useState } from 'react';
import { Badge, Button, Card, Pill } from '@insiyab/react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { resolveLocalizedText } from '../../config/i18n';
import { SCENARIO_UI } from '../../config/scenarioI18n';
import type { UILanguage } from '../../types';
import type { FunctionalLanguageItem } from '../../types/scenarios';
import { WordPronunciationButton } from '../learning/audio/WordPronunciationButton';

interface FunctionalArabicExplorerProps {
  items: FunctionalLanguageItem[];
  uiLang: UILanguage;
  onOpenScenario: (scenarioId: string) => void;
}

const REGISTER_TONE: Record<string, 'brand' | 'info' | 'mute' | 'warn'> = {
  formal: 'info',
  polite: 'brand',
  neutral: 'mute',
  informal: 'warn',
};

export const FunctionalArabicExplorer: React.FC<FunctionalArabicExplorerProps> = ({
  items,
  uiLang,
  onOpenScenario,
}) => {
  const s = SCENARIO_UI[uiLang];
  const isAr = uiLang === 'ar';
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? '');
  const [pickedOption, setPickedOption] = useState<string>('');
  const [checked, setChecked] = useState(false);

  const active = items.find((i) => i.id === activeId) ?? items[0];
  if (!active) return null;

  const selectIntent = (id: string) => {
    setActiveId(id);
    setPickedOption('');
    setChecked(false);
  };

  const correct = pickedOption === active.quickCheck.correctOptionId;

  return (
    <div className="space-y-5">
      <p className="text-sm text-[var(--ink-secondary)] max-w-2xl">{s.functionalIntro}</p>

      <div className="grid lg:grid-cols-12 gap-5">
        {/* Intent selector */}
        <div className="lg:col-span-4 space-y-2">
          {items.map((item) => {
            const isActive = item.id === active.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectIntent(item.id)}
                className={`w-full text-start rounded-2xl border px-4 py-3 transition-colors cursor-pointer ${
                  isActive
                    ? 'border-[var(--brand)] bg-[var(--brand)]/10'
                    : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--brand)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[var(--ink)]">
                    {resolveLocalizedText(item.title, uiLang)}
                  </span>
                  <Badge tone={isActive ? 'brand' : 'mute'}>{item.level}</Badge>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active functional intent detail */}
        <div className="lg:col-span-8 space-y-4">
          <Card className="p-5 sm:p-6 space-y-5">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="brand">{active.level}</Badge>
              </div>
              <h3 className="text-lg font-bold text-[var(--ink)]">
                {resolveLocalizedText(active.title, uiLang)}
              </h3>
              <p className="text-sm text-[var(--ink-secondary)]">
                {resolveLocalizedText(active.description, uiLang)}
              </p>
              <p className="text-xs rounded-xl bg-[var(--surface-warm)] px-3.5 py-2.5 text-[var(--ink-secondary)] leading-relaxed">
                {resolveLocalizedText(active.registerNote, uiLang)}
              </p>
            </div>

            {/* Expressions & registers */}
            <div className="space-y-2.5">
              {active.expressions.map((ex) => (
                <div
                  key={ex.id}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge tone={REGISTER_TONE[ex.register] ?? 'mute'}>{ex.register}</Badge>
                    <WordPronunciationButton text={ex.arabic} uiLang={uiLang} />
                  </div>
                  <p dir="rtl" className="font-arabic text-xl font-bold text-[var(--ink)]">
                    {ex.arabic}
                  </p>
                  {ex.transliteration && (
                    <p className="text-xs font-mono-data text-[var(--ink-muted)]">{ex.transliteration}</p>
                  )}
                  <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
                    {resolveLocalizedText(ex.translation, uiLang)}
                  </p>
                  {ex.contextNote && (
                    <p className="text-xs text-[var(--ink-muted)]">
                      {resolveLocalizedText(ex.contextNote, uiLang)}
                    </p>
                  )}
                  {ex.spokenAlternative && (
                    <div className="mt-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs space-y-0.5">
                      <Badge tone="warn">
                        {s.spokenNoteBadge} · {ex.spokenAlternative.dialect}
                      </Badge>
                      <p dir="rtl" className="font-arabic font-semibold text-sm text-[var(--ink)] pt-0.5">
                        {ex.spokenAlternative.text}
                      </p>
                      <p className="text-[var(--ink-muted)]">
                        {s.msaEquivalent}:{' '}
                        <span dir="rtl" className="font-arabic text-[var(--ink)]">
                          {ex.spokenAlternative.msaEquivalent}
                        </span>
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Example exchange */}
            <div className="rounded-2xl bg-[var(--canvas)]/70 border border-[var(--border)] p-4 space-y-2">
              <p className="text-xs font-semibold text-[var(--ink-muted)]">
                {isAr ? 'مثال تطبيقي' : 'Mini exchange'}
              </p>
              <p dir="rtl" className="font-arabic text-base font-semibold text-[var(--ink)]">
                — {active.exampleExchange.speakerA}
              </p>
              <p dir="rtl" className="font-arabic text-base font-semibold text-[var(--brand)]">
                — {active.exampleExchange.speakerB}
              </p>
              <p className="text-xs text-[var(--ink-secondary)]">
                {resolveLocalizedText(active.exampleExchange.translation, uiLang)}
              </p>
            </div>

            {/* Quick Check */}
            <div className="space-y-2.5 pt-2 border-t border-[var(--border)]">
              <p className="text-xs font-bold text-[var(--ink)]">{s.quickCheck}</p>
              <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
                {resolveLocalizedText(active.quickCheck.prompt, uiLang)}
              </p>
              <div className="space-y-2">
                {active.quickCheck.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => { setPickedOption(opt.id); setChecked(false); }}
                    className={`w-full text-start rounded-xl border px-4 py-2.5 cursor-pointer transition-colors ${
                      pickedOption === opt.id
                        ? 'border-[var(--brand)] bg-[var(--brand)]/10'
                        : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--brand)]'
                    }`}
                  >
                    <p dir="rtl" className="font-arabic font-semibold text-base text-[var(--ink)]">
                      {opt.text}
                    </p>
                  </button>
                ))}
              </div>
              <Button
                type="button"
                size="sm"
                variant="primary"
                disabled={!pickedOption}
                onClick={() => setChecked(true)}
              >
                {s.checkAnswer}
              </Button>

              {checked && (
                <div
                  className={`rounded-xl p-3 text-xs flex items-start gap-2 ${
                    correct ? 'bg-[var(--sage-soft)]' : 'bg-[var(--warning-soft)]'
                  }`}
                >
                  {correct ? (
                    <CheckCircle2 className="w-4 h-4 text-[var(--sage)] shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-[var(--warning)] shrink-0 mt-0.5" />
                  )}
                  <p className="text-[var(--ink)]">
                    {resolveLocalizedText(active.quickCheck.explanation, uiLang)}
                  </p>
                </div>
              )}
            </div>

            {/* Linked scenarios */}
            {active.relatedScenarioIds.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border)]">
                <span className="text-xs text-[var(--ink-muted)]">
                  {isAr ? 'تدرّب عليها في:' : 'Practice in:'}
                </span>
                {active.relatedScenarioIds.map((id) => (
                  <Button key={id} type="button" size="sm" variant="secondary" onClick={() => onOpenScenario(id)}>
                    {id.replace(/^sc-/, '').replace(/-/g, ' ')}
                  </Button>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
