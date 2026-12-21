import React from 'react';
import type { UILanguage } from '../../../types';
import { AudioPlayer } from './AudioPlayer';

interface SentenceAudioPlayerProps {
  sentence: string;
  translation?: string;
  uiLang: UILanguage;
  showText?: boolean;
  className?: string;
}

export const SentenceAudioPlayer: React.FC<SentenceAudioPlayerProps> = ({
  sentence,
  translation,
  uiLang,
  showText = true,
  className = '',
}) => (
  <div className={`rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 space-y-3 ${className}`}>
    {showText && (
      <div className="space-y-1">
        <p dir="rtl" className="font-arabic text-xl sm:text-2xl font-semibold text-[var(--ink)] leading-relaxed">
          {sentence}
        </p>
        {translation && <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">{translation}</p>}
      </div>
    )}
    <AudioPlayer text={sentence} uiLang={uiLang} showSpeed defaultSpeed={1} />
  </div>
);
