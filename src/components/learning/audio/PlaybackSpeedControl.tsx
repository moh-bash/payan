import React from 'react';
import type { UILanguage } from '../../../types';

export const PLAYBACK_SPEEDS = [0.6, 0.8, 1, 1.2] as const;
export type PlaybackSpeed = (typeof PLAYBACK_SPEEDS)[number];

interface PlaybackSpeedControlProps {
  value: number;
  onChange: (speed: PlaybackSpeed) => void;
  uiLang: UILanguage;
  className?: string;
}

export const PlaybackSpeedControl: React.FC<PlaybackSpeedControlProps> = ({
  value,
  onChange,
  uiLang,
  className = '',
}) => {
  const label =
    uiLang === 'ar' ? 'سرعة الصوت' : uiLang === 'fr' ? 'Vitesse' : uiLang === 'es' ? 'Velocidad' : 'Speed';

  return (
    <div
      className={`inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-0.5 ${className}`}
      role="group"
      aria-label={label}
    >
      {PLAYBACK_SPEEDS.map((speed) => {
        const active = Math.abs(value - speed) < 0.05;
        return (
          <button
            key={speed}
            type="button"
            onClick={() => onChange(speed)}
            aria-pressed={active}
            className={`px-2 py-1 rounded-lg text-[11px] font-mono-data font-medium transition-colors cursor-pointer ${
              active
                ? 'bg-[var(--brand)] text-[var(--brand-ink)]'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-subtle)]'
            }`}
          >
            {speed}×
          </button>
        );
      })}
    </div>
  );
};
