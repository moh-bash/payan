import React, { useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, Globe, Volume2, X } from 'lucide-react';
import { CURRICULUM_VOCAB, QUICK_LEXICON } from '../../data';
import { speakText } from '../../lib/audio/tts';
import { lookupLocalWord, translateWithRemoteProvider } from '../../lib/translation/providers';
import { normalizeForMatch, removeArabicTashkeelOnly, tokenizeText } from '../../lib/utilities/tokenize';
import { useAppStore } from '../../stores/useAppStore';
import type { WordAnnotation } from '../../types';

interface InteractiveTextProps {
  text: string;
  lang: 'ar' | 'en';
  showDiacritics?: boolean;
  className?: string;
}

export const InteractiveText: React.FC<InteractiveTextProps> = ({
  text,
  lang,
  showDiacritics = true,
  className = '',
}) => {
  const profile = useAppStore((s) => s.profile);
  const vocabulary = useAppStore((s) => s.vocabulary);
  const translationConfig = useAppStore((s) => s.translationConfig);
  const saveVocabularyWord = useAppStore((s) => s.saveVocabularyWord);
  const uiLang = profile?.nativeLanguage ?? 'en';

  const [selected, setSelected] = useState<WordAnnotation | null>(null);
  const [remoteLoading, setRemoteLoading] = useState(false);
  const [remoteError, setRemoteError] = useState<string | null>(null);

  const displayText = lang === 'ar' && !showDiacritics ? removeArabicTashkeelOnly(text) : text;
  const tokens = useMemo(() => tokenizeText(displayText), [displayText]);

  const savedNormalizedSet = useMemo(() => {
    const set = new Set<string>();
    for (const v of vocabulary) {
      set.add(normalizeForMatch(v.word));
    }
    return set;
  }, [vocabulary]);

  const handleTokenClick = (rawCore: string) => {
    setRemoteError(null);
    const mergedDict = [...vocabulary, ...CURRICULUM_VOCAB];
    const local = lookupLocalWord(rawCore, lang, mergedDict, QUICK_LEXICON);
    if (local) {
      setSelected(local);
      return;
    }
    setSelected({
      word: rawCore,
      cleanWord: rawCore,
      translation:
        uiLang === 'ar'
          ? 'غير موجودة في المعجم المحلي'
          : 'Not found in offline dictionary',
      pronunciation: '',
      partOfSpeech: 'word',
      lang,
      source: 'fallback',
    });
  };

  const handleRemoteLookup = async () => {
    if (!selected) return;
    setRemoteLoading(true);
    setRemoteError(null);
    const targetLang: 'ar' | 'en' = lang === 'ar' ? 'en' : 'ar';
    const res = await translateWithRemoteProvider(selected.cleanWord, lang, targetLang, translationConfig);
    setRemoteLoading(false);
    if ('error' in res) {
      setRemoteError(res.error);
      return;
    }
    setSelected({
      ...selected,
      translation: res.text,
      source: 'remote',
    });
  };

  const handleSave = async () => {
    if (!selected) return;
    await saveVocabularyWord({
      id: `user-${lang}-${normalizeForMatch(selected.cleanWord)}`,
      word: selected.word,
      translation: selected.translation,
      direction: lang === 'ar' ? 'en-to-ar' : 'ar-to-en',
      pronunciation: selected.pronunciation || selected.cleanWord,
      ipa: selected.ipa,
      partOfSpeech: selected.partOfSpeech,
      exampleSentence: selected.exampleSentence || text,
      exampleTranslation: selected.exampleTranslation || '',
      level: profile?.currentLevel ?? 'A1',
      topic: 'Saved from reading',
      source: 'user',
    });
  };

  const isSaved = selected ? savedNormalizedSet.has(normalizeForMatch(selected.cleanWord)) : false;

  return (
    <div className="relative">
      <div
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        lang={lang}
        className={`${lang === 'ar' ? 'font-arabic' : ''} ${className}`}
      >
        {tokens.map((tok, i) => {
          if (!tok.isWord) {
            return <React.Fragment key={i}>{tok.raw}</React.Fragment>;
          }
          const saved = savedNormalizedSet.has(tok.normalized);
          return (
            <React.Fragment key={i}>
              {tok.leadingPunct}
              <button
                type="button"
                onClick={() => handleTokenClick(tok.core)}
                className={`word-token inline cursor-pointer ${saved ? 'word-token-saved' : ''}`}
              >
                {tok.core}
              </button>
              {tok.trailingPunct}
            </React.Fragment>
          );
        })}
      </div>

      {selected && (
        <div
          className="mt-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] p-4 shadow-sm"
          role="dialog"
          aria-label="Word translation details"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span
                  dir={selected.lang === 'ar' ? 'rtl' : 'ltr'}
                  className={`text-xl font-semibold text-[var(--ink)] ${selected.lang === 'ar' ? 'font-arabic' : 'font-display'}`}
                >
                  {selected.word}
                </span>
                {selected.partOfSpeech && (
                  <span className="text-xs text-[var(--ink-muted)]">{selected.partOfSpeech}</span>
                )}
              </div>
              <p className="mt-1 text-base font-medium text-[var(--sky)]">{selected.translation}</p>
              {(selected.pronunciation || selected.ipa) && (
                <p className="mt-0.5 text-xs text-[var(--ink-muted)] font-mono-data">
                  {selected.pronunciation}
                  {selected.ipa ? ` · ${selected.ipa}` : ''}
                </p>
              )}
              {selected.exampleSentence && (
                <p className="mt-2 text-xs text-[var(--ink-secondary)]">
                  <span className={selected.lang === 'ar' ? 'font-arabic' : ''}>{selected.exampleSentence}</span>
                  {selected.exampleTranslation ? ` — ${selected.exampleTranslation}` : ''}
                </p>
              )}
              <p className="mt-1.5 text-[11px] text-[var(--ink-muted)]">
                {selected.source === 'dictionary'
                  ? uiLang === 'ar' ? 'من المعجم المحلي الموثق' : 'Verified offline lexicon'
                  : selected.source === 'remote'
                    ? uiLang === 'ar' ? 'مترجم عبر مزود خارجي' : 'Translated via remote provider'
                    : uiLang === 'ar' ? 'يمكنك تفعيل الترجمة الخارجية من الإعدادات' : 'Enable optional remote translation in Settings'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close word popover"
              className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-subtle)] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {remoteError && (
            <p className="mt-2 text-xs text-[var(--danger)]">{remoteError}</p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2 pt-3 border-t border-[var(--border)]">
            <button
              type="button"
              onClick={() =>
                speakText({
                  text: selected.cleanWord,
                  lang: selected.lang === 'ar' ? 'ar-SA' : 'en-US',
                  rate: profile?.ttsRate ?? 0.92,
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[var(--border)] hover:bg-[var(--surface-subtle)] text-[var(--ink)] cursor-pointer whitespace-nowrap"
            >
              <Volume2 className="w-3.5 h-3.5" />
              {uiLang === 'ar' ? 'استماع' : 'Listen'}
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={isSaved || selected.source === 'fallback'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                isSaved
                  ? 'bg-[var(--sage-soft)] text-[var(--sage)]'
                  : 'bg-[var(--brand)] text-[var(--brand-ink)] hover:bg-[var(--brand-hover)]'
              }`}
            >
              {isSaved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
              {isSaved
                ? uiLang === 'ar' ? 'محفوظة' : 'Saved'
                : uiLang === 'ar' ? 'حفظ الكلمة' : 'Save Word'}
            </button>

            {selected.source === 'fallback' && translationConfig.provider !== 'local-only' && (
              <button
                type="button"
                onClick={handleRemoteLookup}
                disabled={remoteLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[var(--border)] text-[var(--sky)] hover:bg-[var(--sky-soft)] cursor-pointer whitespace-nowrap"
              >
                <Globe className="w-3.5 h-3.5" />
                {remoteLoading
                  ? uiLang === 'ar' ? 'جاري الترجمة…' : 'Translating…'
                  : uiLang === 'ar' ? 'ترجمة عبر الإنترنت' : 'Lookup online'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
