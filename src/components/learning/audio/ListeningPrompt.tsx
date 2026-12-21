import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import type { UILanguage } from '../../../types';
import { AudioPlayer } from './AudioPlayer';

interface ListeningPromptProps {
  audioText: string;
  translation?: string;
  uiLang: UILanguage;
  instruction?: string;
  className?: string;
}

/**
 * Reusable listening exercise prompt that hides written Arabic until the learner chooses to reveal it.
 */
export const ListeningPrompt: React.FC<ListeningPromptProps> = ({
  audioText,
  translation,
  uiLang,
  instruction,
  className = '',
}) => {
  const [revealed, setRevealed] = useState(false);
  const isAr = uiLang === 'ar';

  return (
    <div className={`rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 space-y-3 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-medium text-[var(--ink-secondary)]">
          {instruction ||
            (isAr
              ? 'استمع جيداً قبل إظهار النص المكتوب'
              : uiLang === 'fr'
                ? 'Écoutez attentivement avant d’afficher le texte'
                : uiLang === 'es'
                  ? 'Escucha con atención antes de mostrar el texto'
                  : 'Listen carefully before revealing the written Arabic')}
        </p>
        <button
          type="button"
          onClick={() => setRevealed((r) => !r)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--brand)] hover:underline cursor-pointer"
        >
          {revealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          <span>{revealed ? (isAr ? 'إخفاء النص' : 'Hide text') : (isAr ? 'إظهار النص' : 'Reveal text')}</span>
        </button>
      </div>

      <AudioPlayer text={audioText} uiLang={uiLang} showSpeed />

      {revealed && (
        <div className="rounded-xl bg-[var(--surface-subtle)] p-3.5 space-y-1">
          <p dir="rtl" className="font-arabic text-xl sm:text-2xl font-semibold text-[var(--ink)]">
            {audioText}
          </p>
          {translation && <p className="text-xs text-[var(--ink-secondary)]">{translation}</p>}
        </div>
      )}
    </div>
  );
};
