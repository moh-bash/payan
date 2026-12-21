import React, { useMemo, useState } from 'react';
import { Badge, Button, Card, Pill } from '@insiyab/react';
import { CheckCircle2, Eye, EyeOff, Info, Users } from 'lucide-react';
import { resolveLocalizedText } from '../../config/i18n';
import { SCENARIO_UI } from '../../config/scenarioI18n';
import type { UILanguage } from '../../types';
import type { CommunicationScenario } from '../../types/scenarios';
import { WordPronunciationButton } from '../learning/audio/WordPronunciationButton';
import { CHARACTER_ACCENT_STYLES } from './characterStyles';

interface RolePlayStudioProps {
  scenario: CommunicationScenario;
  uiLang: UILanguage;
  largeText?: boolean;
  rolePlayCompleted?: boolean;
  selectedCharacterIds?: string[];
  onSelectCharacter?: (characterId: string | 'all') => void;
  onMarkPracticed: (characterIds: string[]) => void;
}

/**
 * Character-focused role-play studio designed for one unified experience:
 * - Solo learner highlights one character and reads/reveals lines
 * - Multiple learners sharing a screen each take a color-coded character
 * No microphone, accounts, or speech-evaluation simulation required.
 */
export const RolePlayStudio: React.FC<RolePlayStudioProps> = ({
  scenario,
  uiLang,
  largeText = false,
  rolePlayCompleted = false,
  selectedCharacterIds = [],
  onSelectCharacter,
  onMarkPracticed,
}) => {
  const s = SCENARIO_UI[uiLang];
  const isAr = uiLang === 'ar';

  const [focusedCharId, setFocusedCharId] = useState<string | 'all'>(
    selectedCharacterIds[0] ?? 'all'
  );
  const [revealedIds, setRevealedIds] = useState<Set<string>>(() => new Set());
  const [hideMyLines, setHideMyLines] = useState(false);

  const charMap = useMemo(
    () => new Map(scenario.characters.map((c) => [c.id, c])),
    [scenario.characters]
  );

  const handleChoose = (id: string | 'all') => {
    setFocusedCharId(id);
    setRevealedIds(new Set());
    onSelectCharacter?.(id);
  };

  const toggleReveal = (turnId: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(turnId)) next.delete(turnId);
      else next.add(turnId);
      return next;
    });
  };

  return (
    <div className="space-y-4">
      <Card className="p-4 sm:p-5 space-y-3 bg-[var(--surface-subtle)]">
        <div className="flex items-start gap-2.5">
          <Users className="w-4 h-4 text-[var(--brand)] shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
            {s.rolePlayIntro}
          </p>
        </div>

        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold text-[var(--ink-muted)]">{s.pickCharacter}</p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant={focusedCharId === 'all' ? 'primary' : 'secondary'}
              onClick={() => handleChoose('all')}
            >
              {s.allCharacters}
            </Button>
            {scenario.characters.map((ch) => {
              const active = focusedCharId === ch.id;
              const style = CHARACTER_ACCENT_STYLES[ch.accent];
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => handleChoose(ch.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'border-[var(--brand)] bg-[var(--brand)] text-[var(--brand-ink)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--brand)]'
                  }`}
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${active ? 'bg-white' : style.dot}`}
                    aria-hidden="true"
                  />
                  <span>{isAr ? ch.nameAr : ch.name}</span>
                  <span className="opacity-75">· {resolveLocalizedText(ch.role, uiLang)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {focusedCharId !== 'all' && (
          <div className="pt-1">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setHideMyLines((v) => !v)}
            >
              {hideMyLines ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>
                {hideMyLines
                  ? isAr ? 'إظهار سطوري مباشرة' : 'Show my Arabic lines'
                  : isAr ? 'إخفاء سطوري للتدريب الذاتي' : 'Hide my lines for recall practice'}
              </span>
            </Button>
          </div>
        )}
      </Card>

      {/* Dialogue lines styled for clear turn-taking */}
      <div className="space-y-3">
        {scenario.turns.map((turn, idx) => {
          const character = charMap.get(turn.characterId);
          const style = CHARACTER_ACCENT_STYLES[character?.accent ?? 'teal'];
          const isMine = focusedCharId === turn.characterId;
          const isMasked = isMine && hideMyLines && !revealedIds.has(turn.id);
          const showMeaning = revealedIds.has(turn.id) || focusedCharId === 'all';

          return (
            <Card
              key={turn.id}
              className={`p-4 sm:p-5 space-y-2 transition-all ${style.border} ${
                isMine ? style.highlightRing : focusedCharId === 'all' ? '' : 'opacity-80'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${style.dot}`} aria-hidden="true" />
                  <span className="text-xs font-bold text-[var(--ink)]">
                    {character ? (isAr ? character.nameAr : `${character.name} (${character.nameAr})`) : turn.characterId}
                  </span>
                  {isMine && <Badge tone="brand">{s.yourTurnCue}</Badge>}
                  <span className="text-[11px] font-mono-data text-[var(--ink-muted)]">#{idx + 1}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => toggleReveal(turn.id)}
                  >
                    {revealedIds.has(turn.id) ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{revealedIds.has(turn.id) ? s.hideTranslation : s.showTranslation}</span>
                  </Button>
                  <WordPronunciationButton text={turn.text} uiLang={uiLang} />
                </div>
              </div>

              {isMasked ? (
                <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--canvas)]/60 p-3 space-y-1">
                  <p className="text-xs text-[var(--ink-secondary)]">
                    {resolveLocalizedText(turn.translation, uiLang)}
                  </p>
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    {isAr ? 'حاول قول العبارة بصوت عالٍ ثم اضغط إظهار.' : 'Say this line aloud, then reveal to compare.'}
                  </p>
                </div>
              ) : (
                <p
                  dir="rtl"
                  className={`font-arabic font-bold text-[var(--ink)] leading-relaxed ${
                    largeText ? 'text-3xl sm:text-4xl' : 'text-xl sm:text-2xl'
                  }`}
                >
                  {turn.text}
                </p>
              )}

              {showMeaning && !isMasked && (
                <p className={`text-[var(--ink-secondary)] ${largeText ? 'text-base' : 'text-xs sm:text-sm'}`}>
                  {resolveLocalizedText(turn.translation, uiLang)}
                </p>
              )}
            </Card>
          );
        })}
      </div>

      {/* Honest no-microphone note + mark practiced button */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4">
        <p className="flex items-start gap-2 text-xs text-[var(--ink-muted)] max-w-xl leading-relaxed">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{s.noMicNote}</span>
        </p>
        <div className="flex items-center gap-2">
          {rolePlayCompleted && (
            <Pill tone="ok">
              <CheckCircle2 className="w-3.5 h-3.5 inline me-1" />
              {s.rolePlayDone}
            </Pill>
          )}
          <Button
            type="button"
            variant={rolePlayCompleted ? 'secondary' : 'primary'}
            size="sm"
            onClick={() =>
              onMarkPracticed(
                focusedCharId === 'all'
                  ? scenario.characters.map((c) => c.id)
                  : [focusedCharId]
              )
            }
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{rolePlayCompleted ? s.rolePlayDone : s.markRolePlayDone}</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
