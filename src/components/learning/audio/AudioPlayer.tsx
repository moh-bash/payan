import React, { useEffect, useState } from 'react';
import { AlertCircle, Pause, Play, RotateCcw, Square, Volume2 } from 'lucide-react';
import {
  getAudioSupportStatus,
  isTTSSupported,
  pauseSpeaking,
  resumeSpeaking,
  speakText,
  stopSpeaking,
} from '../../../lib/audio/tts';
import { useAppStore } from '../../../stores/useAppStore';
import type { UILanguage } from '../../../types';
import { PlaybackSpeedControl, type PlaybackSpeed } from './PlaybackSpeedControl';

type PlayerState = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

interface AudioPlayerProps {
  text: string;
  uiLang: UILanguage;
  title?: string;
  showSpeed?: boolean;
  defaultSpeed?: PlaybackSpeed;
  className?: string;
}

/**
 * Reusable Arabic audio player with play, pause, resume, stop, replay, speed controls,
 * and honest browser voice availability messaging. Never auto-plays on mount.
 */
export const AudioPlayer: React.FC<AudioPlayerProps> = ({
  text,
  uiLang,
  title,
  showSpeed = true,
  defaultSpeed = 1,
  className = '',
}) => {
  const profile = useAppStore((s) => s.profile);
  const [state, setState] = useState<PlayerState>('idle');
  const [speed, setSpeed] = useState<PlaybackSpeed>(defaultSpeed);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, [text]);

  const startPlayback = (overrideSpeed?: PlaybackSpeed) => {
    setStatusNote(null);
    if (!isTTSSupported()) {
      setState('error');
      setStatusNote(
        uiLang === 'ar'
          ? 'النطق الصوتي غير مدعوم في هذا المتصفح.'
          : uiLang === 'fr'
            ? 'La synthèse vocale n’est pas prise en charge.'
            : uiLang === 'es'
              ? 'La síntesis de voz no está disponible.'
              : 'Text-to-speech is not supported in this browser.'
      );
      return;
    }

    const support = getAudioSupportStatus();
    if (!support.hasArabicVoice) {
      setStatusNote(
        uiLang === 'ar'
          ? 'لم يتم العثور على صوت عربي مثبّت محلياً — قد يستخدم المتصفح الصوت الافتراضي.'
          : uiLang === 'fr'
            ? 'Aucune voix arabe locale détectée — lecture de secours tentée.'
            : uiLang === 'es'
              ? 'No se detectó voz árabe local — usando reproducción alternativa.'
              : 'No local Arabic voice detected — attempting default browser voice.'
      );
    }

    setState('loading');
    const rate = Math.max(0.5, Math.min(1.5, (profile?.ttsRate ?? 0.95) * (overrideSpeed ?? speed)));
    const ok = speakText({
      text,
      lang: 'ar-SA',
      rate,
      voiceName: profile?.preferredTtsVoiceAr,
      onStart: () => setState('playing'),
      onEnd: () => setState('idle'),
      onError: () => {
        setState('error');
        setStatusNote(
          uiLang === 'ar'
            ? 'تعذّر تشغيل الصوت العربي على هذا الجهاز.'
            : 'Unable to play Arabic audio on this device.'
        );
      },
    });
    if (!ok) setState('error');
  };

  const handlePlayPause = () => {
    if (state === 'playing') {
      pauseSpeaking();
      setState('paused');
    } else if (state === 'paused') {
      resumeSpeaking();
      setState('playing');
    } else {
      startPlayback();
    }
  };

  const handleStop = () => {
    stopSpeaking();
    setState('idle');
  };

  const labels = {
    play: uiLang === 'ar' ? 'تشغيل' : uiLang === 'fr' ? 'Lire' : uiLang === 'es' ? 'Reproducir' : 'Play',
    pause: uiLang === 'ar' ? 'إيقاف مؤقت' : uiLang === 'fr' ? 'Pause' : uiLang === 'es' ? 'Pausa' : 'Pause',
    stop: uiLang === 'ar' ? 'إيقاف' : uiLang === 'fr' ? 'Arrêter' : uiLang === 'es' ? 'Detener' : 'Stop',
    replay: uiLang === 'ar' ? 'إعادة' : uiLang === 'fr' ? 'Rejouer' : uiLang === 'es' ? 'Repetir' : 'Replay',
    playing: uiLang === 'ar' ? 'جارٍ التشغيل' : uiLang === 'fr' ? 'Lecture' : uiLang === 'es' ? 'Reproduciendo' : 'Playing',
    paused: uiLang === 'ar' ? 'متوقف مؤقتاً' : uiLang === 'fr' ? 'En pause' : uiLang === 'es' ? 'En pausa' : 'Paused',
    ready: uiLang === 'ar' ? 'جاهز للتشغيل' : uiLang === 'fr' ? 'Prêt' : uiLang === 'es' ? 'Listo' : 'Ready',
  };

  const statusText =
    state === 'playing'
      ? labels.playing
      : state === 'paused'
        ? labels.paused
        : state === 'loading'
          ? '…'
          : state === 'error'
            ? uiLang === 'ar' ? 'تعذّر التشغيل' : 'Unavailable'
            : labels.ready;

  return (
    <div
      className={`rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 sm:p-4 space-y-2.5 ${className}`}
      role="region"
      aria-label={title || (uiLang === 'ar' ? 'مشغّل الصوت العربي' : 'Arabic audio player')}
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <Volume2 className={`w-4 h-4 shrink-0 ${state === 'playing' ? 'text-[var(--brand)]' : 'text-[var(--ink-muted)]'}`} />
          <div className="min-w-0">
            {title && <p className="text-xs font-semibold text-[var(--ink)] truncate">{title}</p>}
            <p className="text-[11px] font-mono-data text-[var(--ink-muted)]" aria-live="polite">
              {statusText} · ar-SA
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handlePlayPause}
            aria-label={state === 'playing' ? labels.pause : labels.play}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--brand)] text-[var(--brand-ink)] text-xs font-semibold cursor-pointer hover:opacity-95"
          >
            {state === 'playing' ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{state === 'playing' ? labels.pause : labels.play}</span>
          </button>

          <button
            type="button"
            onClick={() => startPlayback()}
            aria-label={labels.replay}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{labels.replay}</span>
          </button>

          {(state === 'playing' || state === 'paused') && (
            <button
              type="button"
              onClick={handleStop}
              aria-label={labels.stop}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
            >
              <Square className="w-3 h-3 fill-current" />
            </button>
          )}

          {showSpeed && (
            <PlaybackSpeedControl
              value={speed}
              onChange={(next) => {
                setSpeed(next);
                if (state === 'playing') startPlayback(next);
              }}
              uiLang={uiLang}
            />
          )}
        </div>
      </div>

      {statusNote && (
        <p className="flex items-start gap-1.5 text-[11px] text-[var(--warning)] leading-snug" role="status">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{statusNote}</span>
        </p>
      )}
    </div>
  );
};
