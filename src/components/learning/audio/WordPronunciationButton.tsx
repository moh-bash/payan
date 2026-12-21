import React, { useState } from 'react';
import { AlertCircle, Loader2, Square, Volume2 } from 'lucide-react';
import { getAudioSupportStatus, isTTSSupported, speakText, stopSpeaking } from '../../../lib/audio/tts';
import { useAppStore } from '../../../stores/useAppStore';
import type { UILanguage } from '../../../types';

type PlaybackState = 'idle' | 'loading' | 'playing' | 'error';

interface WordPronunciationButtonProps {
  text: string;
  uiLang?: UILanguage;
  speed?: number;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Explicit-state Arabic pronunciation button with graceful fallback when browser Arabic voices are absent.
 */
export const WordPronunciationButton: React.FC<WordPronunciationButtonProps> = ({
  text,
  uiLang = 'en',
  speed,
  label,
  size = 'sm',
  className = '',
}) => {
  const [state, setState] = useState<PlaybackState>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const profile = useAppStore((s) => s.profile);

  const sizeClass =
    size === 'lg'
      ? 'px-4 py-2.5 text-sm font-semibold'
      : size === 'md'
        ? 'px-3.5 py-2 text-sm font-medium'
        : 'px-2.5 py-1.5 text-xs font-medium';

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setErrorMsg(null);

    if (state === 'playing' || state === 'loading') {
      stopSpeaking();
      setState('idle');
      return;
    }

    if (!isTTSSupported()) {
      setState('error');
      setErrorMsg(
        uiLang === 'ar'
          ? 'النطق الصوتي غير مدعوم في هذا المتصفح.'
          : uiLang === 'fr'
            ? 'Synthèse vocale indisponible.'
            : uiLang === 'es'
              ? 'Audio no disponible en este navegador.'
              : 'Speech synthesis is not available in this browser.'
      );
      return;
    }

    const support = getAudioSupportStatus();
    if (support.supported && !support.hasArabicVoice) {
      // Attempt anyway because some browsers load voices lazily, while surfacing a gentle note if it fails.
    }

    setState('loading');
    const started = speakText({
      text,
      lang: 'ar-SA',
      rate: speed ?? profile?.ttsRate ?? 0.92,
      voiceName: profile?.preferredTtsVoiceAr,
      onStart: () => setState('playing'),
      onEnd: () => setState('idle'),
      onError: () => {
        setState('error');
        setErrorMsg(
          uiLang === 'ar'
            ? 'تعذّر تشغيل الصوت العربي على هذا الجهاز.'
            : uiLang === 'fr'
              ? 'Voix arabe indisponible sur cet appareil.'
              : uiLang === 'es'
                ? 'Voz árabe no disponible en este dispositivo.'
                : 'Arabic voice playback failed on this device.'
        );
      },
    });

    if (!started) {
      setState('error');
    }
  };

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleToggle}
        aria-label={label || (state === 'playing' ? 'Stop audio' : `Pronounce ${text}`)}
        aria-pressed={state === 'playing'}
        className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border transition-colors cursor-pointer ${sizeClass} ${
          state === 'playing'
            ? 'border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)]'
            : state === 'error'
              ? 'border-[var(--warning)] bg-[var(--warning-soft)] text-[var(--warning)]'
              : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:border-[var(--border-strong)]'
        } ${className}`}
      >
        {state === 'loading' ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : state === 'playing' ? (
          <Square className="w-3.5 h-3.5 fill-current" />
        ) : state === 'error' ? (
          <AlertCircle className="w-3.5 h-3.5" />
        ) : (
          <Volume2 className="w-3.5 h-3.5" />
        )}
        {label && <span>{label}</span>}
      </button>
      {errorMsg && (
        <span className="text-[11px] text-[var(--warning)] leading-tight max-w-[200px]" role="status">
          {errorMsg}
        </span>
      )}
    </span>
  );
};
