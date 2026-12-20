import React, { useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { isTTSSupported, speakText, stopSpeaking } from '../../lib/audio/tts';
import { useAppStore } from '../../stores/useAppStore';

interface AudioButtonProps {
  text: string;
  lang: 'ar-SA' | 'en-US';
  slow?: boolean;
  label?: string;
  size?: 'sm' | 'md';
  className?: string;
}

export const AudioButton: React.FC<AudioButtonProps> = ({
  text,
  lang,
  slow = false,
  label,
  size = 'sm',
  className = '',
}) => {
  const [playing, setPlaying] = useState(false);
  const profile = useAppStore((s) => s.profile);
  const pushToast = useAppStore((s) => s.pushToast);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isTTSSupported()) {
      pushToast('Speech synthesis is not supported in this browser.', 'warning');
      return;
    }
    if (playing) {
      stopSpeaking();
      setPlaying(false);
      return;
    }
    const voiceName = lang.startsWith('ar') ? profile?.preferredTtsVoiceAr : profile?.preferredTtsVoiceEn;
    const baseRate = profile?.ttsRate ?? 0.95;
    speakText({
      text,
      lang,
      rate: slow ? Math.max(0.55, baseRate * 0.65) : baseRate,
      voiceName,
      onStart: () => setPlaying(true),
      onEnd: () => setPlaying(false),
      onError: () => setPlaying(false),
    });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label || (slow ? 'Play slowly' : 'Listen')}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:border-[var(--border-strong)] transition-colors cursor-pointer ${
        size === 'sm' ? 'px-2.5 py-1.5 text-xs font-medium' : 'px-3.5 py-2 text-sm font-medium'
      } ${playing ? 'border-[var(--sky)] text-[var(--sky)] bg-[var(--sky-soft)]' : ''} ${className}`}
    >
      {playing ? <Square className="w-3.5 h-3.5 fill-current" /> : <Volume2 className="w-3.5 h-3.5" />}
      {label ? <span>{label}</span> : null}
    </button>
  );
};
