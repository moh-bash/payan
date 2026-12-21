import React, { useState } from 'react';
import { Badge, Button, Glass, Pill } from '@insiyab/react';
import {
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { UI_COPY } from '../../config/i18n';
import { getLocalizedValue } from '../../lib/curriculum/localize';
import { getRelatedVocabItems, getVocabTranslation } from '../../lib/vocabulary/service';
import type { EnrichedVocabItem, UILanguage } from '../../types';
import { AudioButton } from '../audio/AudioButton';

interface VocabPresentationCardProps {
  item: EnrichedVocabItem;
  uiLang: UILanguage;
  isSaved: boolean;
  onSave?: (item: EnrichedVocabItem) => void;
  onToggleFavorite?: (wordId: string) => void;
  onSelectWord?: (item: EnrichedVocabItem) => void;
  onPrev?: () => void;
  onNext?: () => void;
  onClose?: () => void;
  counterLabel?: string;
}

const STAGE_LABELS: Record<string, Record<UILanguage, string>> = {
  encountered: { en: 'Encountered', ar: 'تمت رؤيتها', fr: 'Rencontré', es: 'Encontrado' },
  saved: { en: 'Saved', ar: 'محفوظة', fr: 'Enregistré', es: 'Guardado' },
  learning: { en: 'Learning', ar: 'قيد التعلّم', fr: 'En cours', es: 'Aprendiendo' },
  'in-review': { en: 'In review', ar: 'قيد المراجعة', fr: 'En révision', es: 'En repaso' },
  familiar: { en: 'Familiar', ar: 'مألوفة', fr: 'Familier', es: 'Familiar' },
  'strongly-recalled': { en: 'Strongly recalled', ar: 'تذكّر قوي', fr: 'Bien mémorisé', es: 'Bien recordado' },
  'needs-review': { en: 'Needs practice', ar: 'تحتاج مراجعة', fr: 'À revoir', es: 'Necesita repaso' },
};

/**
 * Clean, high-contrast presentation card for studying solo or screen-sharing live.
 * No mode toggles — Reveal/Hide controls work naturally for self-testing and group discussion.
 */
export const VocabPresentationCard: React.FC<VocabPresentationCardProps> = ({
  item,
  uiLang,
  isSaved,
  onSave,
  onToggleFavorite,
  onSelectWord,
  onPrev,
  onNext,
  onClose,
  counterLabel,
}) => {
  const isAr = uiLang === 'ar';
  const copy = UI_COPY[uiLang];
  const [showTranslation, setShowTranslation] = useState(true);
  const [showTranslit, setShowTranslit] = useState(true);
  const [activeSenseIdx, setActiveSenseIdx] = useState(0);

  const senses = item.senses ?? [];
  const activeSense = senses[activeSenseIdx] ?? senses[0];
  const displayTranslation = activeSense
    ? getLocalizedValue(activeSense.gloss, uiLang)
    : getVocabTranslation(item, uiLang);
  const displayExample = activeSense?.exampleSentence || item.exampleSentence;
  const displayExampleTranslation = activeSense?.exampleTranslation
    ? getLocalizedValue(activeSense.exampleTranslation, uiLang)
    : item.exampleTranslationLocalized
      ? getLocalizedValue(item.exampleTranslationLocalized, uiLang)
      : item.exampleTranslation;

  const related = getRelatedVocabItems(item, 5);
  const stageText = STAGE_LABELS[item.knowledgeStage]?.[uiLang] ?? item.knowledgeStage;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 sm:p-6 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={item.word}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <Glass className="rounded-3xl p-6 sm:p-8 space-y-6 border border-[var(--border)] bg-[var(--surface)] shadow-xl">
          {/* Header Metadata & Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge tone="brand">{item.level}</Badge>
              <Badge tone="mute">{item.topic}</Badge>
              {item.source === 'ai' ? (
                <Badge tone="warn">
                  <Sparkles className="w-3 h-3 mr-1 inline" />
                  {isAr ? 'ذكاء اصطناعي · غير مُتحقق' : 'AI · Unverified'}
                </Badge>
              ) : item.source === 'user' ? (
                <Badge tone="mute">{isAr ? 'مضافة شخصياً' : 'Personal'}</Badge>
              ) : (
                <Badge tone="ok">{isAr ? 'منهج مُتحقق' : 'Verified'}</Badge>
              )}
              {isSaved && (
                <Pill tone={item.knowledgeStage === 'needs-review' ? 'warn' : item.knowledgeStage === 'strongly-recalled' ? 'ok' : 'info'}>
                  {stageText}
                </Pill>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {counterLabel && (
                <span className="text-xs font-mono-data text-[var(--ink-muted)] mr-1">{counterLabel}</span>
              )}
              {onClose && (
                <Button type="button" variant="ghost" size="sm" iconOnly onClick={onClose} aria-label={copy.common.close}>
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>

          {/* Primary Arabic Display (large & clear for solo & screen sharing) */}
          <div className="text-center py-4 space-y-3 border-b border-[var(--border)]">
            <p
              dir="rtl"
              className="text-4xl sm:text-6xl font-bold leading-relaxed text-[var(--ink)] font-arabic select-text"
            >
              {item.word}
            </p>

            {showTranslit && (item.pronunciation || item.ipa) && (
              <p className="text-sm sm:text-base font-mono-data text-[var(--ink-muted)]">
                {item.pronunciation}
                {item.ipa ? ` · ${item.ipa}` : ''}
              </p>
            )}

            {showTranslation ? (
              <p className="text-xl sm:text-2xl font-semibold text-[var(--sky)]">
                {displayTranslation}
              </p>
            ) : (
              <p className="text-sm italic text-[var(--ink-muted)]">
                {isAr ? 'المعنى مخفي للتدرّب على التذكّر' : 'Translation hidden for recall'}
              </p>
            )}

            {/* Audio + Visibility Toggles */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <AudioButton text={item.word} lang="ar-SA" label={copy.common.listen} />
              <AudioButton text={item.word} lang="ar-SA" slow label={copy.common.slow} />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setShowTranslation((v) => !v)}
              >
                {showTranslation ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showTranslation ? (isAr ? 'إخفاء المعنى' : 'Hide meaning') : (isAr ? 'إظهار المعنى' : 'Show meaning')}</span>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowTranslit((v) => !v)}
              >
                <span>{showTranslit ? (isAr ? 'إخفاء النطق' : 'Hide translit.') : (isAr ? 'إظهار النطق' : 'Show translit.')}</span>
              </Button>
            </div>
          </div>

          {/* Multi-sense Selector */}
          {senses.length > 1 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                {isAr ? 'معانٍ متعددة' : 'Multiple senses'}
              </p>
              <div className="flex flex-wrap gap-2">
                {senses.map((sense, idx) => (
                  <Button
                    key={sense.id}
                    type="button"
                    size="sm"
                    variant={idx === activeSenseIdx ? 'primary' : 'secondary'}
                    onClick={() => setActiveSenseIdx(idx)}
                  >
                    {idx + 1}. {getLocalizedValue(sense.gloss, uiLang)}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Example Sentence */}
          {displayExample && (
            <div className="rounded-2xl bg-[var(--surface-warm)] p-4 sm:p-5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--ink-muted)]">
                  {isAr ? 'في سياق جملة' : 'Example in context'}
                </span>
                <AudioButton text={displayExample} lang="ar-SA" />
              </div>
              <p dir="rtl" className="text-xl sm:text-2xl font-arabic text-[var(--ink)] leading-relaxed">
                {displayExample}
              </p>
              {showTranslation && displayExampleTranslation && (
                <p className="text-sm text-[var(--ink-secondary)]">{displayExampleTranslation}</p>
              )}
            </div>
          )}

          {/* Linguistic Details Grid */}
          {(item.root ||
            (item.pluralForms && item.pluralForms.length > 0) ||
            item.singular ||
            item.feminineForm ||
            item.masculineForm ||
            (item.synonyms && item.synonyms.length > 0) ||
            (item.antonyms && item.antonyms.length > 0) ||
            (item.collocations && item.collocations.length > 0)) && (
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              {item.root && (
                <div className="rounded-xl border border-[var(--border)] p-3">
                  <span className="text-[11px] text-[var(--ink-muted)] block">{isAr ? 'الجذر' : 'Root'}</span>
                  <span dir="rtl" className="font-arabic text-base font-semibold text-[var(--ink)]">{item.root}</span>
                </div>
              )}
              {item.pluralForms && item.pluralForms.length > 0 && (
                <div className="rounded-xl border border-[var(--border)] p-3">
                  <span className="text-[11px] text-[var(--ink-muted)] block">{isAr ? 'الجمع' : 'Plural'}</span>
                  <span dir="rtl" className="font-arabic text-base font-semibold text-[var(--ink)]">
                    {item.pluralForms.join(' · ')}
                  </span>
                </div>
              )}
              {item.singular && (
                <div className="rounded-xl border border-[var(--border)] p-3">
                  <span className="text-[11px] text-[var(--ink-muted)] block">{isAr ? 'المفرد' : 'Singular'}</span>
                  <span dir="rtl" className="font-arabic text-base font-semibold text-[var(--ink)]">{item.singular}</span>
                </div>
              )}
              {(item.feminineForm || item.masculineForm) && (
                <div className="rounded-xl border border-[var(--border)] p-3">
                  <span className="text-[11px] text-[var(--ink-muted)] block">
                    {item.feminineForm ? (isAr ? 'المؤنث' : 'Feminine') : (isAr ? 'المذكر' : 'Masculine')}
                  </span>
                  <span dir="rtl" className="font-arabic text-base font-semibold text-[var(--ink)]">
                    {item.feminineForm ?? item.masculineForm}
                  </span>
                </div>
              )}
              {item.synonyms && item.synonyms.length > 0 && (
                <div className="rounded-xl border border-[var(--border)] p-3">
                  <span className="text-[11px] text-[var(--ink-muted)] block">{isAr ? 'مرادفات' : 'Synonyms'}</span>
                  <span dir="rtl" className="font-arabic text-sm text-[var(--ink)]">{item.synonyms.join(' · ')}</span>
                </div>
              )}
              {item.antonyms && item.antonyms.length > 0 && (
                <div className="rounded-xl border border-[var(--border)] p-3">
                  <span className="text-[11px] text-[var(--ink-muted)] block">{isAr ? 'أضداد' : 'Antonyms'}</span>
                  <span dir="rtl" className="font-arabic text-sm text-[var(--ink)]">{item.antonyms.join(' · ')}</span>
                </div>
              )}
              {item.collocations && item.collocations.length > 0 && (
                <div className="sm:col-span-2 rounded-xl border border-[var(--border)] p-3">
                  <span className="text-[11px] text-[var(--ink-muted)] block mb-1">{isAr ? 'تعبيرات شائعة' : 'Common collocations'}</span>
                  <div className="flex flex-wrap gap-2">
                    {item.collocations.map((col) => (
                      <span
                        key={col}
                        dir="rtl"
                        className="font-arabic text-sm px-2.5 py-1 rounded-lg bg-[var(--surface-subtle)] text-[var(--ink)]"
                      >
                        {col}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Grammar Note */}
          {item.grammarNote && (
            <div className="flex items-start gap-2.5 rounded-xl bg-[var(--surface-subtle)] p-3.5 text-sm text-[var(--ink-secondary)]">
              <BookOpen className="w-4 h-4 shrink-0 mt-0.5 text-[var(--sky)]" />
              <p className="leading-relaxed">{getLocalizedValue(item.grammarNote, uiLang)}</p>
            </div>
          )}

          {/* Related Words */}
          {related.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[var(--ink-muted)]">
                {isAr ? 'كلمات مرتبطة' : 'Related words'}
              </p>
              <div className="flex flex-wrap gap-2">
                {related.map((rw) => (
                  <button
                    key={rw.id}
                    type="button"
                    onClick={() => onSelectWord?.(rw)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer text-xs"
                  >
                    <span dir="rtl" className="font-arabic text-sm font-semibold text-[var(--ink)]">{rw.word}</span>
                    {showTranslation && (
                      <span className="text-[var(--ink-muted)]">{getVocabTranslation(rw, uiLang)}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Actions */}
          <div className="pt-3 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {onPrev && (
                <Button type="button" variant="secondary" size="sm" onClick={onPrev}>
                  <ChevronLeft className="w-4 h-4" />
                  <span>{isAr ? 'السابق' : 'Previous'}</span>
                </Button>
              )}
              {onNext && (
                <Button type="button" variant="secondary" size="sm" onClick={onNext}>
                  <span>{isAr ? 'التالي' : 'Next'}</span>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {isSaved && onToggleFavorite && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => onToggleFavorite(item.id)}
                >
                  <Star className={`w-3.5 h-3.5 ${item.favorite ? 'fill-[var(--warning)] text-[var(--warning)]' : ''}`} />
                  <span>{item.favorite ? (isAr ? 'مفضلة' : 'Starred') : (isAr ? 'تفضيل' : 'Star')}</span>
                </Button>
              )}
              {!isSaved && onSave && (
                <Button type="button" variant="primary" size="sm" onClick={() => onSave(item)}>
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>{copy.common.save}</span>
                </Button>
              )}
            </div>
          </div>
        </Glass>
      </div>
    </div>
  );
};
