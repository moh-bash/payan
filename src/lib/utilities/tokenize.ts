// Unicode Arabic diacritics (tashkeel): Fathatan..Sukun + Superscript Alef + Tatweel
const ARABIC_DIACRITICS_REGEX = /[\u064B-\u065F\u0670\u0640]/g;
const ARABIC_CHAR_REGEX = /[\u0600-\u06FF]/;
const PUNCTUATION_STRIP_REGEX = /^[\s.,!?;:()"'«»„“”؛،؟—–\-…]+|[\s.,!?;:()"'«»„“”؛،؟—–\-…]+$/g;

export interface TextToken {
  raw: string;
  core: string; // Word without outer punctuation (preserves Arabic diacritics!)
  normalized: string; // Lowercase / diacritic-stripped for dictionary matching
  isWord: boolean;
  leadingPunct: string;
  trailingPunct: string;
  lang: 'ar' | 'en';
}

export function stripArabicDiacritics(input: string): string {
  return input
    .replace(ARABIC_DIACRITICS_REGEX, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه');
}

export function detectWordLang(text: string): 'ar' | 'en' {
  return ARABIC_CHAR_REGEX.test(text) ? 'ar' : 'en';
}

export function normalizeForMatch(word: string): string {
  const cleaned = word.replace(PUNCTUATION_STRIP_REGEX, '').trim();
  if (detectWordLang(cleaned) === 'ar') {
    return stripArabicDiacritics(cleaned);
  }
  return cleaned.toLowerCase();
}

/**
 * Tokenizes Arabic or English text safely without splitting Arabic diacritics or
 * attaching surrounding punctuation into clickable word tokens.
 */
export function tokenizeText(text: string): TextToken[] {
  const parts = text.split(/(\s+)/);
  const tokens: TextToken[] = [];

  for (const part of parts) {
    if (!part) continue;
    if (/^\s+$/.test(part)) {
      tokens.push({
        raw: part,
        core: '',
        normalized: '',
        isWord: false,
        leadingPunct: '',
        trailingPunct: '',
        lang: 'en',
      });
      continue;
    }

    const leadMatch = part.match(/^([.,!?;:()"'«»„“”؛،؟—–\-…]+)/);
    const trailMatch = part.match(/([.,!?;:()"'«»„“”؛،؟—–\-…]+)$/);
    const leadingPunct = leadMatch ? leadMatch[1] : '';
    const trailingPunct = trailMatch ? trailMatch[1] : '';
    const core = part.slice(leadingPunct.length, part.length - trailingPunct.length);

    if (!core) {
      tokens.push({
        raw: part,
        core: '',
        normalized: '',
        isWord: false,
        leadingPunct: part,
        trailingPunct: '',
        lang: detectWordLang(part),
      });
      continue;
    }

    const lang = detectWordLang(core);
    tokens.push({
      raw: part,
      core,
      normalized: normalizeForMatch(core),
      isWord: true,
      leadingPunct,
      trailingPunct,
      lang,
    });
  }

  return tokens;
}

export function formatLocalDate(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function removeArabicTashkeelOnly(input: string): string {
  return input.replace(ARABIC_DIACRITICS_REGEX, '');
}
