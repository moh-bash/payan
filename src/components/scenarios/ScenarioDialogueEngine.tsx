import React, { useMemo, useState } from 'react';
import { Badge, Button, Card } from '@insiyab/react';
import { Bookmark, Check, Eye, EyeOff, Info, Layers, Languages } from 'lucide-react';
import { resolveLocalizedText } from '../../config/i18n';
import { SCENARIO_UI } from '../../config/scenarioI18n';
import type { UILanguage, VocabItem } from '../../types';
import type { CommunicationScenario } from '../../types/scenarios';
import { AudioPlayer } from '../learning/audio/AudioPlayer';
import { WordPronunciationButton } from '../learning/audio/WordPronunciationButton';
import { CHARACTER_ACCENT_STYLES } from './characterStyles';

interface ScenarioDialogueEngineProps {
  scenario: CommunicationScenario;
  vocabLookup: Map<string, VocabItem>;
  savedVocabIds: Set<string>;
  uiLang: UILanguage;
  largeText?: boolean;
  onSaveVocab: (item: VocabItem) => void;
  onOpenGrammar?: () => void;
  onTurnFocus?: (turnIndex: number) => void;
}

/**
 * Reusable multi-character Arabic dialogue viewer with progressive disclosure.
 * Shows Arabic conversation first; learners toggle translations, transliteration,
 * language notes, and labeled spoken alternatives as needed.
 */
export const ScenarioDialogueEngine: React.FC<ScenarioDialogueEngineProps> = ({
  scenario,
  vocabLookup,
  savedVocabIds,
  uiLang,
  largeText = false,
  onSaveVocab,
  onOpenGrammar,
  onTurnFocus,
}) => {
  const s = SCENARIO_UI[uiLang];
  const isAr = uiLang === 'ar';

  // Progressive disclosure defaults: show translation only when requested (or beginners A0/A1 start with translation ON)
  const [showTranslation, setShowTranslation] = useState(scenario.level === 'A0' || scenario.level === 'A1');
  const [showTranslit, setShowTranslit] = useState(scenario.level === 'A0');
  const [showNotes, setShowNotes] = useState(false);
  const [showSpoken, setShowSpoken] = useState(false);
  const [expandedTurnId, setExpandedTurnId] = useState<string | null>(null);

  const charMap = useMemo(
    () => new Map(scenario.characters.map((c) => [c.id, c])),
    [scenario.characters]
  );
  const grammarMap = useMemo(
    () => new Map(scenario.grammarRefs.map((g) => [g.id, g])),
    [scenario.grammarRefs]
  );

  const fullScript = useMemo(
    () => scenario.turns.map((t) => t.text).join(' . '),
    [scenario.turns]
  );

  const hasAnySpoken = scenario.turns.some((t) => Boolean(t.spokenAlternative));

  return (
    <div className="space-y-4">
      {/* Cast / Speakers strip */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-[var(--ink-muted)]">{s.speakers}:</span>
        {scenario.characters.map((ch) => {
          const style = CHARACTER_ACCENT_STYLES[ch.accent];
          return (
            <span
              key={ch.id}
              className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-medium ${style.badgeBg}`}
            >
              <span className={`w-2 h-2 rounded-full ${style.dot}`} aria-hidden="true" />
              <span>{isAr ? ch.nameAr : `${ch.name} (${ch.nameAr})`}</span>
              <span className="opacity-75">· {resolveLocalizedText(ch.role, uiLang)}</span>
            </span>
          );
        })}
      </div>

      {/* Progressive Disclosure Controls */}
      <div className="flex flex-wrap gap-1.5">
        <Button
          type="button"
          size="sm"
          variant={showTranslation ? 'secondary' : 'ghost'}
          onClick={() => setShowTranslation((v) => !v)}
        >
          {showTranslation ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          <span>{showTranslation ? s.hideTranslation : s.showTranslation}</span>
        </Button>

        <Button
          type="button"
          size="sm"
          variant={showTranslit ? 'secondary' : 'ghost'}
          onClick={() => setShowTranslit((v) => !v)}
        >
          <span>{showTranslit ? s.hideTranslit : s.showTranslit}</span>
        </Button>

        <Button
          type="button"
          size="sm"
          variant={showNotes ? 'secondary' : 'ghost'}
          onClick={() => setShowNotes((v) => !v)}
        >
          <Info className="w-3.5 h-3.5" />
          <span>{showNotes ? s.hideNotes : s.showNotes}</span>
        </Button>

        {hasAnySpoken && (
          <Button
            type="button"
            size="sm"
            variant={showSpoken ? 'secondary' : 'ghost'}
            onClick={() => setShowSpoken((v) => !v)}
          >
            <Languages className="w-3.5 h-3.5" />
            <span>{showSpoken ? s.hideSpoken : s.showSpoken}</span>
          </Button>
        )}
      </div>

      {/* Full Dialogue TTS Player (never fake URLs, honest Arabic voice availability) */}
      <AudioPlayer
        text={fullScript}
        uiLang={uiLang}
        title={s.playFullDialogue}
        showSpeed
      />

      {/* Dialogue Turns */}
      <div className="space-y-3">
        {scenario.turns.map((turn, idx) => {
          const character = charMap.get(turn.characterId);
          const accent = CHARACTER_ACCENT_STYLES[character?.accent ?? 'teal'];
          const turnExpanded = expandedTurnId === turn.id;
          const showTurnNotes = showNotes || turnExpanded;
          const linkedVocab = (turn.vocabIds ?? [])
            .map((id) => vocabLookup.get(id))
            .filter((v): v is VocabItem => Boolean(v));
          const linkedGrammar = (turn.grammarRefIds ?? [])
            .map((id) => grammarMap.get(id))
            .filter((g): g is NonNullable<typeof g> => Boolean(g));

          return (
            <Card
              key={turn.id}
              className={`p-4 sm:p-5 space-y-2.5 bg-[var(--surface)] ${accent.border}`}
              onClick={() => onTurnFocus?.(idx)}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${accent.dot}`} aria-hidden="true" />
                  <span className="text-xs font-bold text-[var(--ink)]">
                    {character ? (isAr ? character.nameAr : character.name) : turn.characterId}
                  </span>
                  {character && (
                    <Badge tone="mute">{resolveLocalizedText(character.role, uiLang)}</Badge>
                  )}
                  <span className="text-[11px] font-mono-data text-[var(--ink-muted)]">
                    #{idx + 1}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <WordPronunciationButton
                    text={turn.text}
                    uiLang={uiLang}
                    label={isAr ? 'استمع' : 'Replay'}
                  />
                  {(turn.contextNote || linkedGrammar.length > 0 || linkedVocab.length > 0) && (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedTurnId((prev) => (prev === turn.id ? null : turn.id));
                      }}
                      aria-expanded={turnExpanded}
                      aria-label={s.showNotes}
                    >
                      <Info className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </div>
              </div>

              <p
                dir="rtl"
                className={`font-arabic font-bold text-[var(--ink)] leading-relaxed ${
                  largeText ? 'text-3xl sm:text-4xl' : 'text-xl sm:text-2xl'
                }`}
              >
                {turn.text}
              </p>

              {showTranslit && turn.transliteration && (
                <p className="text-xs font-mono-data text-[var(--ink-muted)]">
                  {turn.transliteration}
                </p>
              )}

              {showTranslation && (
                <p className={`text-[var(--ink-secondary)] ${largeText ? 'text-base sm:text-lg' : 'text-sm'}`}>
                  {resolveLocalizedText(turn.translation, uiLang)}
                </p>
              )}

              {/* Labeled Spoken Alternative (explicitly separated from MSA) */}
              {showSpoken && turn.spokenAlternative && (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-warm)] p-3 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="warn">
                      {s.spokenNoteBadge} · {turn.spokenAlternative.dialect}
                    </Badge>
                    <span className="text-[11px] text-[var(--ink-muted)]">
                      {resolveLocalizedText(turn.spokenAlternative.note, uiLang)}
                    </span>
                  </div>
                  <p dir="rtl" className="font-arabic font-semibold text-base text-[var(--ink)]">
                    {turn.spokenAlternative.text}
                  </p>
                  <p className="text-[11px] text-[var(--ink-secondary)]">
                    {s.msaEquivalent}:{' '}
                    <span dir="rtl" className="font-arabic font-medium text-[var(--ink)]">
                      {turn.spokenAlternative.msaEquivalent}
                    </span>
                  </p>
                </div>
              )}

              {/* Progressive Disclosure Details: Context Note, Vocab Save Chips, Grammar Refs */}
              {showTurnNotes && (turn.contextNote || linkedVocab.length > 0 || linkedGrammar.length > 0) && (
                <div className="pt-2 border-t border-[var(--border)] space-y-2.5">
                  {turn.contextNote && (
                    <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                      {resolveLocalizedText(turn.contextNote, uiLang)}
                    </p>
                  )}

                  {linkedVocab.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {linkedVocab.map((v) => {
                        const saved = savedVocabIds.has(v.id);
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!saved) onSaveVocab(v);
                            }}
                            disabled={saved}
                            className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs transition-colors ${
                              saved
                                ? 'border-[var(--sage)]/40 bg-[var(--sage-soft)] text-[var(--sage)] cursor-default'
                                : 'border-[var(--border)] bg-[var(--surface-subtle)] hover:border-[var(--brand)] cursor-pointer'
                            }`}
                          >
                            {saved ? <Check className="w-3 h-3" /> : <Bookmark className="w-3 h-3 text-[var(--accent)]" />}
                            <span dir="rtl" className="font-arabic font-semibold text-[var(--ink)]">
                              {v.word}
                            </span>
                            <span className="text-[var(--ink-muted)]">· {v.translation}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {linkedGrammar.length > 0 && (
                    <div className="space-y-1.5">
                      {linkedGrammar.map((g) => (
                        <div
                          key={g.id}
                          className="rounded-xl bg-[var(--surface-subtle)] px-3 py-2 text-xs flex flex-wrap items-start justify-between gap-2"
                        >
                          <div className="space-y-0.5 min-w-0">
                            <p className="font-semibold text-[var(--ink)]">
                              {resolveLocalizedText(g.title, uiLang)}
                            </p>
                            <p className="text-[var(--ink-secondary)]">
                              {resolveLocalizedText(g.explanation, uiLang)}
                            </p>
                          </div>
                          {onOpenGrammar && g.visualStudioTab && (
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenGrammar();
                              }}
                            >
                              <Layers className="w-3.5 h-3.5" />
                              <span>{s.openVisualLab}</span>
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
};
