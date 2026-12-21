import type { LocalizedText, UILanguage } from '../../types';

/**
 * Safely resolves localized curriculum text with deterministic fallback to English
 * (and finally Arabic) so learners never encounter broken or empty labels.
 */
export function getLocalizedValue(
  text: LocalizedText | undefined,
  uiLang: UILanguage
): string {
  if (!text) return '';
  if (uiLang === 'ar') return text.ar || text.en || '';
  if (uiLang === 'fr') return text.fr || text.en || text.ar || '';
  if (uiLang === 'es') return text.es || text.en || text.ar || '';
  return text.en || text.ar || '';
}

export function hasExplicitTranslation(
  text: LocalizedText | undefined,
  lang: Exclude<UILanguage, 'en' | 'ar'>
): boolean {
  return Boolean(text?.[lang]?.trim());
}

export function getFallbackLocale(
  text: LocalizedText | undefined,
  uiLang: UILanguage
): UILanguage {
  if (!text) return 'en';
  if (uiLang === 'ar' && text.ar) return 'ar';
  if (uiLang === 'fr' && text.fr) return 'fr';
  if (uiLang === 'es' && text.es) return 'es';
  if (text.en) return 'en';
  return 'ar';
}
