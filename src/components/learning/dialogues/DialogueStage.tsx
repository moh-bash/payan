import React, { useState } from 'react';
import { Badge, Button, Card } from '@insiyab/react';
import { Bookmark, Eye, EyeOff, MessageSquare } from 'lucide-react';
import { resolveLocalizedText } from '../../../config/i18n';
import type { AuthenticConversation, UILanguage } from '../../../types';
import { AudioPlayer } from '../audio/AudioPlayer';
import { WordPronunciationButton } from '../audio/WordPronunciationButton';

interface DialogueStageProps {
  dialogue: AuthenticConversation;
  uiLang: UILanguage;
  largeScreen?: boolean;
  onSaveTerm?: (term: string, meaning: string) => void;
}

const SPEAKER_ACCENTS = [
  'border-s-4 border-s-[#0f6a73] bg-[var(--surface)]',
  'border-s-4 border-s-[#c85a38] bg-[var(--surface-subtle)]',
  'border-s-4 border-s-[#1e6c93] bg-[var(--surface)]',
];

/**
 * Clean, speaker-separated dialogue presentation stage ready for both solo study and screen-sharing.
 * Displays Arabic with tashkīl, distinct speaker roles, replay audio, and optional translation/transliteration.
 */
export const DialogueStage: React.FC<DialogueStageProps> = ({
  dialogue,
  uiLang,
  largeScreen = false,
  onSaveTerm,
}) => {
  const isAr = uiLang === 'ar';
  const [showTranslation, setShowTranslation] = useState(true);
  const [showTranslit, setShowTranslit] = useState(true);

  const speakers = Array.from(new Set(dialogue.messages.map((m) => m.speaker)));
  const fullScript = dialogue.messages.map((m) => m.text).join('. ');

  return (
    <Card className="p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone="brand">{dialogue.level}</Badge>
            <Badge tone="info">{dialogue.variety}</Badge>
            <Badge tone="mute">{dialogue.register}</Badge>
          </div>
          <h3 className={`font-bold text-[var(--ink)] flex items-center gap-2 ${largeScreen ? 'text-2xl' : 'text-lg'}`}>
            <MessageSquare className="w-4 h-4 text-[var(--brand)] shrink-0" />
            <span>{resolveLocalizedText(dialogue.title, uiLang)}</span>
          </h3>
          <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
            {resolveLocalizedText(dialogue.context, uiLang)}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <Button type="button" variant="secondary" size="sm" onClick={() => setShowTranslation((v) => !v)}>
            {showTranslation ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showTranslation ? (isAr ? 'إخفاء الترجمة' : 'Hide meaning') : (isAr ? 'إظهار الترجمة' : 'Show meaning')}</span>
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => setShowTranslit((v) => !v)}>
            <span>{showTranslit ? (isAr ? 'إخفاء النطق' : 'Hide translit.') : (isAr ? 'إظهار النطق' : 'Show translit.')}</span>
          </Button>
        </div>
      </div>

      {/* Full Dialogue Playback */}
      <AudioPlayer
        text={fullScript}
        uiLang={uiLang}
        title={isAr ? 'تشغيل المحادثة كاملة' : 'Play full dialogue'}
        showSpeed
      />

      {/* Speaker Lines */}
      <div className="space-y-3">
        {dialogue.messages.map((msg) => {
          const spkIdx = Math.max(0, speakers.indexOf(msg.speaker)) % SPEAKER_ACCENTS.length;
          return (
            <div
              key={msg.id}
              className={`rounded-2xl border border-[var(--border)] p-4 sm:p-5 space-y-2 ${SPEAKER_ACCENTS[spkIdx]}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[var(--ink)]">{msg.speaker}</span>
                  {msg.roleLabel && <Badge tone="mute">{msg.roleLabel}</Badge>}
                  {msg.timestampLabel && (
                    <span className="text-[11px] font-mono-data text-[var(--ink-muted)]">{msg.timestampLabel}</span>
                  )}
                </div>
                <WordPronunciationButton text={msg.text} uiLang={uiLang} label={isAr ? 'استمع' : 'Listen'} />
              </div>

              <p dir="rtl" className={`font-arabic font-bold text-[var(--ink)] leading-relaxed ${largeScreen ? 'text-3xl sm:text-4xl' : 'text-xl sm:text-2xl'}`}>
                {msg.text}
              </p>

              {showTranslit && msg.transliteration && (
                <p className="text-xs font-mono-data text-[var(--ink-muted)]">{msg.transliteration}</p>
              )}

              {showTranslation && (
                <p className={`text-[var(--ink-secondary)] ${largeScreen ? 'text-base' : 'text-sm'}`}>
                  {resolveLocalizedText(msg.translation, uiLang)}
                </p>
              )}

              {msg.keyVocabTerms && msg.keyVocabTerms.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {msg.keyVocabTerms.map((term) => {
                    const meaningText = resolveLocalizedText(term.meaning, uiLang);
                    return (
                      <button
                        key={term.word}
                        type="button"
                        onClick={() => onSaveTerm?.(term.word, meaningText)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-warm)] px-2.5 py-1 text-xs cursor-pointer hover:border-[var(--brand)]"
                      >
                        <Bookmark className="w-3 h-3 text-[var(--accent)]" />
                        <span dir="rtl" className="font-arabic font-semibold text-[var(--ink)]">{term.word}</span>
                        <span className="text-[var(--ink-muted)]">· {meaningText}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Grammar Notes */}
      {dialogue.grammarNotes.length > 0 && (
        <div className="rounded-2xl bg-[var(--surface-subtle)] p-4 space-y-1.5">
          <p className="text-xs font-semibold text-[var(--ink-muted)]">
            {isAr ? 'ملاحظات لغوية' : 'Language notes'}
          </p>
          {dialogue.grammarNotes.map((note, idx) => (
            <p key={idx} className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
              {resolveLocalizedText(note, uiLang)}
            </p>
          ))}
        </div>
      )}
    </Card>
  );
};
