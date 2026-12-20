import type { TranslationProviderConfig, VocabItem, WordAnnotation } from '../../types';
import { normalizeForMatch } from '../utilities/tokenize';

/**
 * Local-first word lookup against verified curriculum vocabulary and user saved words,
 * with optional user-configured remote fallback (MyMemory / LibreTranslate).
 */
export function lookupLocalWord(
  rawWord: string,
  lang: 'ar' | 'en',
  dictionary: VocabItem[],
  quickLexicon: Record<string, { translation: string; pronunciation: string; pos: string; ipa?: string }>
): WordAnnotation | null {
  const norm = normalizeForMatch(rawWord);
  if (!norm) return null;

  // 1. Check quick inline lexicon first (covers high-frequency function words in passages)
  const quick = quickLexicon[norm] || quickLexicon[rawWord];
  if (quick) {
    return {
      word: rawWord,
      cleanWord: rawWord,
      translation: quick.translation,
      pronunciation: quick.pronunciation,
      ipa: quick.ipa,
      partOfSpeech: quick.pos,
      lang,
      source: 'dictionary',
    };
  }

  // 2. Check curriculum + user vocabulary
  const found = dictionary.find((v) => {
    const vNorm = normalizeForMatch(v.word);
    return vNorm === norm;
  });

  if (found) {
    return {
      word: found.word,
      cleanWord: rawWord,
      translation: found.translation,
      pronunciation: found.pronunciation,
      ipa: found.ipa,
      partOfSpeech: found.partOfSpeech,
      lang,
      exampleSentence: found.exampleSentence,
      exampleTranslation: found.exampleTranslation,
      source: 'dictionary',
    };
  }

  return null;
}

export async function translateWithRemoteProvider(
  text: string,
  from: 'ar' | 'en',
  to: 'ar' | 'en',
  config: TranslationProviderConfig
): Promise<{ text: string; provider: string } | { error: string }> {
  if (config.provider === 'local-only') {
    return { error: 'Remote translation is disabled in Settings.' };
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { error: 'Offline: remote translation requires internet access.' };
  }

  try {
    if (config.provider === 'mymemory') {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${from}|${to}`;
      const res = await fetch(url);
      if (!res.ok) return { error: `MyMemory returned HTTP ${res.status}.` };
      const data = await res.json();
      const translated = data?.responseData?.translatedText;
      if (!translated || typeof translated !== 'string') {
        return { error: 'No translation returned by MyMemory.' };
      }
      return { text: translated, provider: 'MyMemory' };
    }

    if (config.provider === 'libretranslate') {
      const endpoint = config.libreTranslateEndpoint.trim();
      if (!endpoint) return { error: 'LibreTranslate endpoint is empty.' };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q: text, source: from, target: to, format: 'text' }),
      });
      if (!res.ok) return { error: `LibreTranslate returned HTTP ${res.status}.` };
      const data = await res.json();
      if (!data?.translatedText) return { error: 'Invalid response from LibreTranslate.' };
      return { text: data.translatedText, provider: 'LibreTranslate' };
    }

    return { error: 'Unsupported translation provider.' };
  } catch {
    return { error: 'Network or CORS error contacting translation service.' };
  }
}
