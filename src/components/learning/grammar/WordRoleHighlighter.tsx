import React from 'react';
import type { GrammarRole, RoleSegment } from '../../../data/visual/grammarData';
import { resolveLocalizedText } from '../../../config/i18n';
import type { UILanguage } from '../../../types';

const ROLE_STYLES: Record<GrammarRole, string> = {
  subject: 'bg-[#0f6a73]/12 border-[#0f6a73]/40 text-[var(--ink)]',
  predicate: 'bg-[#1e6c93]/12 border-[#1e6c93]/40 text-[var(--ink)]',
  verb: 'bg-[#c85a38]/12 border-[#c85a38]/40 text-[var(--ink)]',
  object: 'bg-[#1e7c69]/12 border-[#1e7c69]/40 text-[var(--ink)]',
  prep: 'bg-[#a16207]/12 border-[#a16207]/40 text-[var(--ink)]',
  adjective: 'bg-[#6b4ea0]/12 border-[#6b4ea0]/40 text-[var(--ink)]',
};

interface WordRoleHighlighterProps {
  segments: RoleSegment[];
  uiLang: UILanguage;
  largeScreen?: boolean;
}

/**
 * Displays Arabic sentence segments grouped in natural RTL order with color-coded AND text-labeled grammar roles.
 */
export const WordRoleHighlighter: React.FC<WordRoleHighlighterProps> = ({
  segments,
  uiLang,
  largeScreen = false,
}) => (
  <div dir="rtl" className="flex flex-wrap gap-3 justify-center py-2">
    {segments.map((seg, i) => (
      <div
        key={`${seg.text}-${i}`}
        className={`rounded-2xl border px-4 py-3 text-center min-w-[100px] ${ROLE_STYLES[seg.role]}`}
      >
        <span className={`font-arabic font-bold block leading-relaxed ${largeScreen ? 'text-4xl' : 'text-2xl sm:text-3xl'}`}>
          {seg.text}
        </span>
        <span className="text-[11px] font-semibold text-[var(--ink-secondary)] mt-1 block">
          {resolveLocalizedText(seg.label, uiLang)}
        </span>
      </div>
    ))}
  </div>
);
