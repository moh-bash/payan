import React, { useState } from 'react';
import { Badge, Card, Seg } from '@insiyab/react';
import { SENTENCE_STRUCTURES } from '../../../data/visual/grammarData';
import { resolveLocalizedText } from '../../../config/i18n';
import type { UILanguage } from '../../../types';
import { LetterFormMorph } from '../animations/MotionPrimitives';
import { WordPronunciationButton } from '../audio/WordPronunciationButton';
import { WordRoleHighlighter } from './WordRoleHighlighter';

interface GrammarDiagramProps {
  uiLang: UILanguage;
  largeScreen?: boolean;
}

export const GrammarDiagram: React.FC<GrammarDiagramProps> = ({
  uiLang,
  largeScreen = false,
}) => {
  const isAr = uiLang === 'ar';
  const [filter, setFilter] = useState<'all' | 'nominal' | 'verbal'>('all');
  const list = SENTENCE_STRUCTURES.filter((s) => filter === 'all' || s.kind === filter);
  const [selectedId, setSelectedId] = useState(SENTENCE_STRUCTURES[0].id);

  const active = list.find((s) => s.id === selectedId) ?? list[0];
  if (!active) return null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Seg
          label={isAr ? 'نوع الجملة' : 'Sentence type'}
          value={filter}
          onValueChange={(v) => setFilter(v as 'all' | 'nominal' | 'verbal')}
          options={[
            { value: 'all', label: isAr ? 'الكل' : 'All' },
            { value: 'nominal', label: isAr ? 'جملة اسمية' : 'Nominal' },
            { value: 'verbal', label: isAr ? 'جملة فعلية' : 'Verbal' },
          ]}
        />
        <div className="flex flex-wrap gap-1.5">
          {list.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer transition-colors ${
                item.id === active.id
                  ? 'border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--ink)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              {resolveLocalizedText(item.title, uiLang)}
            </button>
          ))}
        </div>
      </div>

      <LetterFormMorph formKey={active.id}>
        <Card className="p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <Badge tone={active.kind === 'nominal' ? 'info' : 'brand'}>
                {resolveLocalizedText(active.formula, uiLang)}
              </Badge>
              <h3 className="text-lg font-bold text-[var(--ink)] mt-2">
                {resolveLocalizedText(active.title, uiLang)}
              </h3>
            </div>
            <WordPronunciationButton text={active.sentence} uiLang={uiLang} label={isAr ? 'استمع' : 'Listen'} />
          </div>

          <WordRoleHighlighter segments={active.segments} uiLang={uiLang} largeScreen={largeScreen} />

          <div className="rounded-2xl bg-[var(--surface-subtle)] p-4 text-center space-y-1">
            <p className="text-sm sm:text-base font-medium text-[var(--sky)]">
              {resolveLocalizedText(active.translation, uiLang)}
            </p>
            <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
              {resolveLocalizedText(active.explanation, uiLang)}
            </p>
          </div>
        </Card>
      </LetterFormMorph>
    </div>
  );
};
