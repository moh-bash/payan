import React, { useState } from 'react';
import { Badge, Button, Card, Pill } from '@insiyab/react';
import { ArrowDown, ArrowUp, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { resolveLocalizedText } from '../../config/i18n';
import { SCENARIO_UI } from '../../config/scenarioI18n';
import {
  evaluateArrangeDialogueActivity,
  evaluateBuildResponseActivity,
  evaluateMatchSpeakerActivity,
  evaluateScenarioOptionActivity,
} from '../../lib/scenarios/scoring';
import type { UILanguage } from '../../types';
import type {
  CommunicationScenario,
  ScenarioActivity,
  ScenarioActivityAttempt,
} from '../../types/scenarios';

interface ScenarioActivitiesPanelProps {
  scenario: CommunicationScenario;
  existingResults?: Record<string, ScenarioActivityAttempt>;
  uiLang: UILanguage;
  onActivityScored: (activityId: string, result: ScenarioActivityAttempt) => void;
}

const ActivityCard: React.FC<{
  activity: ScenarioActivity;
  scenario: CommunicationScenario;
  uiLang: UILanguage;
  existing?: ScenarioActivityAttempt;
  onScore: (result: ScenarioActivityAttempt) => void;
}> = ({ activity, scenario, uiLang, existing, onScore }) => {
  const s = SCENARIO_UI[uiLang];
  const isAr = uiLang === 'ar';

  const [selectedOption, setSelectedOption] = useState<string>('');
  const [orderedIds, setOrderedIds] = useState<string[]>(() =>
    activity.kind === 'arrange-dialogue' ? activity.items.map((i) => i.id) : []
  );
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [builtTokens, setBuiltTokens] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{
    isCorrect: boolean;
    score: number;
    message: string;
  } | null>(
    existing
      ? {
          isCorrect: existing.isCorrect,
          score: existing.score,
          message: resolveLocalizedText(activity.explanation, uiLang),
        }
      : null
  );

  const commitScore = (isCorrect: boolean, score: number, message: string) => {
    const attempt: ScenarioActivityAttempt = {
      isCorrect,
      score,
      attempts: (existing?.attempts ?? 0) + 1,
      answeredAt: new Date().toISOString(),
    };
    setFeedback({ isCorrect, score, message });
    onScore(attempt);
  };

  const resetActivity = () => {
    setSelectedOption('');
    setAssignments({});
    setBuiltTokens([]);
    if (activity.kind === 'arrange-dialogue') {
      setOrderedIds(activity.items.map((i) => i.id));
    }
    setFeedback(null);
  };

  const moveOrder = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= orderedIds.length) return;
    setOrderedIds((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, moved);
      return copy;
    });
  };

  const handleOptionCheck = (
    act: Extract<
      ScenarioActivity,
      {
        kind:
          | 'complete-conversation'
          | 'natural-response'
          | 'what-would-you-say'
          | 'contextual-vocab'
          | 'comprehension';
      }
    >
  ) => {
    if (!selectedOption) return;
    const res = evaluateScenarioOptionActivity(act, selectedOption);
    const picked = act.options.find((o) => o.id === selectedOption);
    commitScore(
      res.isCorrect,
      res.score,
      picked ? resolveLocalizedText(picked.feedback, uiLang) : resolveLocalizedText(act.explanation, uiLang)
    );
  };

  return (
    <Card className="p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="mute">{activity.kind.replace(/-/g, ' ')}</Badge>
            {feedback && (
              <Pill tone={feedback.isCorrect ? 'ok' : 'warn'}>
                {feedback.isCorrect ? `${feedback.score}%` : s.tryAgain}
              </Pill>
            )}
          </div>
          <h4 className="text-sm sm:text-base font-bold text-[var(--ink)]">
            {resolveLocalizedText(activity.title, uiLang)}
          </h4>
          <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
            {resolveLocalizedText(activity.prompt, uiLang)}
          </p>
        </div>

        {feedback && (
          <Button type="button" size="sm" variant="ghost" onClick={resetActivity}>
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{s.tryAgain}</span>
          </Button>
        )}
      </div>

      {/* Complete conversation context */}
      {activity.kind === 'complete-conversation' && (
        <div className="rounded-xl bg-[var(--surface-subtle)] p-3 space-y-1.5">
          {activity.contextTurns.map((ct, idx) => (
            <div key={idx} className="space-y-0.5">
              <span className="text-[11px] font-semibold text-[var(--ink-muted)]">{ct.speakerName}</span>
              <p dir="rtl" className="font-arabic text-lg font-semibold text-[var(--ink)]">{ct.text}</p>
            </div>
          ))}
        </div>
      )}

      {/* Situation box for natural-response / what-would-you-say / build-response */}
      {(activity.kind === 'natural-response' ||
        activity.kind === 'what-would-you-say' ||
        activity.kind === 'build-response') && (
        <div className="rounded-xl bg-[var(--surface-warm)] px-3.5 py-2.5 text-xs text-[var(--ink-secondary)]">
          {resolveLocalizedText(activity.situation, uiLang)}
        </div>
      )}

      {/* Contextual vocab highlight */}
      {activity.kind === 'contextual-vocab' && (
        <div className="rounded-xl bg-[var(--surface-subtle)] p-4 text-center space-y-1">
          <p dir="rtl" className="font-arabic text-xl font-bold text-[var(--ink)]">
            {activity.sentenceContext}
          </p>
          <p className="text-xs text-[var(--brand)] font-semibold">
            {isAr ? 'الكلمة المستهدفة: ' : 'Target word: '}
            <span dir="rtl" className="font-arabic text-sm">{activity.targetWord}</span>
          </p>
        </div>
      )}

      {/* Option-based activities */}
      {(activity.kind === 'complete-conversation' ||
        activity.kind === 'natural-response' ||
        activity.kind === 'what-would-you-say' ||
        activity.kind === 'contextual-vocab' ||
        activity.kind === 'comprehension') && (
        <div className="space-y-2">
          {activity.options.map((opt) => {
            const active = selectedOption === opt.id;
            const isCorrectOpt = feedback && opt.id === activity.correctOptionId;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedOption(opt.id)}
                className={`w-full text-start rounded-xl border px-4 py-3 transition-colors cursor-pointer ${
                  isCorrectOpt
                    ? 'border-[var(--sage)] bg-[var(--sage-soft)]'
                    : active
                      ? 'border-[var(--brand)] bg-[var(--brand)]/10'
                      : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--brand)]'
                }`}
              >
                <p dir="auto" className="font-arabic text-base font-semibold text-[var(--ink)]">
                  {opt.text}
                </p>
                {opt.translation && (
                  <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                    {resolveLocalizedText(opt.translation, uiLang)}
                  </p>
                )}
              </button>
            );
          })}

          <div className="pt-1">
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={!selectedOption}
              onClick={() => handleOptionCheck(activity)}
            >
              {s.checkAnswer}
            </Button>
          </div>
        </div>
      )}

      {/* Arrange Dialogue */}
      {activity.kind === 'arrange-dialogue' && (
        <div className="space-y-2">
          {orderedIds.map((id, idx) => {
            const item = activity.items.find((x) => x.id === id);
            if (!item) return null;
            return (
              <div
                key={id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[11px] text-[var(--ink-muted)]">
                    <span className="font-mono-data">#{idx + 1}</span>
                    <span className="font-semibold">{item.speakerName}</span>
                  </div>
                  <p dir="rtl" className="font-arabic text-base font-semibold text-[var(--ink)]">
                    {item.text}
                  </p>
                </div>
                <div className="flex flex-col gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label="Move up"
                    disabled={idx === 0}
                    onClick={() => moveOrder(idx, -1)}
                    className="p-1 rounded border border-[var(--border)] disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Move down"
                    disabled={idx === orderedIds.length - 1}
                    onClick={() => moveOrder(idx, 1)}
                    className="p-1 rounded border border-[var(--border)] disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
          <div className="flex flex-wrap gap-2 pt-1">
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => {
                const res = evaluateArrangeDialogueActivity(activity, orderedIds);
                commitScore(res.isCorrect, res.score, resolveLocalizedText(activity.explanation, uiLang));
              }}
            >
              {s.checkAnswer}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={resetActivity}>
              {s.resetOrder}
            </Button>
          </div>
        </div>
      )}

      {/* Match Speaker */}
      {activity.kind === 'match-speaker' && (
        <div className="space-y-3">
          {activity.lines.map((line) => (
            <div
              key={line.id}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 space-y-2"
            >
              <p dir="rtl" className="font-arabic text-lg font-semibold text-[var(--ink)]">
                {line.text}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {scenario.characters.map((ch) => {
                  const chosen = assignments[line.id] === ch.id;
                  return (
                    <Button
                      key={ch.id}
                      type="button"
                      size="sm"
                      variant={chosen ? 'primary' : 'secondary'}
                      onClick={() =>
                        setAssignments((prev) => ({ ...prev, [line.id]: ch.id }))
                      }
                    >
                      {isAr ? ch.nameAr : ch.name}
                    </Button>
                  );
                })}
              </div>
            </div>
          ))}
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={Object.keys(assignments).length < activity.lines.length}
            onClick={() => {
              const res = evaluateMatchSpeakerActivity(activity, assignments);
              commitScore(res.isCorrect, res.score, resolveLocalizedText(activity.explanation, uiLang));
            }}
          >
            {s.checkAnswer}
          </Button>
        </div>
      )}

      {/* Build Response */}
      {activity.kind === 'build-response' && (
        <div className="space-y-3">
          <div
            dir="rtl"
            className="min-h-[54px] rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--canvas)]/70 p-3 flex flex-wrap items-center gap-2"
          >
            {builtTokens.length === 0 ? (
              <span className="text-xs text-[var(--ink-muted)] font-sans">
                {isAr ? 'اضغط الكلمات بالأسفل لبناء الرد…' : 'Tap tokens below to build the Arabic reply…'}
              </span>
            ) : (
              builtTokens.map((tok, i) => (
                <button
                  key={`${tok}-${i}`}
                  type="button"
                  onClick={() => setBuiltTokens((prev) => prev.filter((_, idx) => idx !== i))}
                  className="rounded-lg bg-[var(--brand)] text-[var(--brand-ink)] px-3 py-1 font-arabic font-semibold text-base cursor-pointer"
                >
                  {tok}
                </button>
              ))
            )}
          </div>

          <div dir="rtl" className="flex flex-wrap gap-2">
            {activity.tiles.map((tok, i) => {
              const used = builtTokens.includes(tok);
              return (
                <button
                  key={`${tok}-${i}`}
                  type="button"
                  disabled={used}
                  onClick={() => setBuiltTokens((prev) => [...prev, tok])}
                  className={`rounded-xl border px-3 py-1.5 font-arabic font-semibold text-base transition-colors ${
                    used
                      ? 'opacity-35 border-[var(--border)] bg-[var(--surface-subtle)] cursor-default'
                      : 'border-[var(--border)] bg-[var(--surface)] hover:border-[var(--brand)] cursor-pointer'
                  }`}
                >
                  {tok}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={builtTokens.length === 0}
              onClick={() => {
                const res = evaluateBuildResponseActivity(activity, builtTokens);
                commitScore(res.isCorrect, res.score, resolveLocalizedText(activity.explanation, uiLang));
              }}
            >
              {s.checkAnswer}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setBuiltTokens([])}>
              {s.clearResponse}
            </Button>
          </div>
        </div>
      )}

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`rounded-xl px-4 py-3 text-xs sm:text-sm flex items-start gap-2 ${
            feedback.isCorrect
              ? 'bg-[var(--sage-soft)] text-[var(--ink)]'
              : 'bg-[var(--warning-soft)] text-[var(--ink)]'
          }`}
          role="status"
        >
          {feedback.isCorrect ? (
            <CheckCircle2 className="w-4 h-4 text-[var(--sage)] shrink-0 mt-0.5" />
          ) : (
            <XCircle className="w-4 h-4 text-[var(--warning)] shrink-0 mt-0.5" />
          )}
          <div className="space-y-0.5">
            <p className="font-semibold">{feedback.message}</p>
            {!feedback.isCorrect && (
              <p className="text-[var(--ink-secondary)]">
                {resolveLocalizedText(activity.explanation, uiLang)}
              </p>
            )}
          </div>
        </div>
      )}
    </Card>
  );
};

export const ScenarioActivitiesPanel: React.FC<ScenarioActivitiesPanelProps> = ({
  scenario,
  existingResults,
  uiLang,
  onActivityScored,
}) => (
  <div className="space-y-4">
    {scenario.activities.map((activity) => (
      <ActivityCard
        key={activity.id}
        activity={activity}
        scenario={scenario}
        uiLang={uiLang}
        existing={existingResults?.[activity.id]}
        onScore={(result) => onActivityScored(activity.id, result)}
      />
    ))}
  </div>
);
