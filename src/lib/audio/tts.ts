export interface TTSVoiceOption {
  name: string;
  lang: string;
  localService: boolean;
}

export function isTTSSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function listVoicesForLang(langPrefix: 'ar' | 'en'): TTSVoiceOption[] {
  if (!isTTSSupported()) return [];
  return window.speechSynthesis
    .getVoices()
    .filter((v) => v.lang.toLowerCase().startsWith(langPrefix))
    .map((v) => ({ name: v.name, lang: v.lang, localService: v.localService }));
}

export interface AudioSupportStatus {
  supported: boolean;
  arabicVoiceCount: number;
  hasArabicVoice: boolean;
  speechRecognitionNote: 'unavailable-in-phase-5';
}

/**
 * Reports actual browser TTS capability without assuming identical Arabic voices across devices.
 * Does not claim speech recognition or pronunciation grading.
 */
export function getAudioSupportStatus(): AudioSupportStatus {
  const supported = isTTSSupported();
  const arVoices = supported ? listVoicesForLang('ar') : [];
  return {
    supported,
    arabicVoiceCount: arVoices.length,
    hasArabicVoice: arVoices.length > 0,
    speechRecognitionNote: 'unavailable-in-phase-5',
  };
}

export function hasArabicVoice(): boolean {
  return getAudioSupportStatus().hasArabicVoice;
}

export function stopSpeaking(): void {
  if (!isTTSSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

export function pauseSpeaking(): void {
  if (!isTTSSupported()) return;
  try {
    window.speechSynthesis.pause();
  } catch {
    // ignore
  }
}

export function resumeSpeaking(): void {
  if (!isTTSSupported()) return;
  try {
    window.speechSynthesis.resume();
  } catch {
    // ignore
  }
}

export interface SpeakOptions {
  text: string;
  lang: 'ar-SA' | 'en-US';
  rate?: number;
  voiceName?: string;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

export function speakText(opts: SpeakOptions): boolean {
  if (!isTTSSupported() || !opts.text.trim()) {
    opts.onError?.();
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(opts.text);
    utterance.lang = opts.lang;
    utterance.rate = opts.rate ?? 0.95;

    const voices = window.speechSynthesis.getVoices();
    const langPrefix = opts.lang.slice(0, 2).toLowerCase();
    const selected = opts.voiceName
      ? voices.find((v) => v.name === opts.voiceName)
      : voices.find((v) => v.lang.toLowerCase() === opts.lang.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));

    if (selected) utterance.voice = selected;
    utterance.onstart = () => opts.onStart?.();
    utterance.onend = () => opts.onEnd?.();
    utterance.onerror = () => opts.onError?.();

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    opts.onError?.();
    return false;
  }
}
