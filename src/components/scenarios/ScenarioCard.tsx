import React from 'react';
import { Badge, Card, Pill } from '@insiyab/react';
import { Clock, Users } from 'lucide-react';
import { resolveLocalizedText } from '../../config/i18n';
import { SCENARIO_UI } from '../../config/scenarioI18n';
import type { UILanguage } from '../../types';
import type { CommunicationScenario, ScenarioProgressStatus } from '../../types/scenarios';
import { SceneIllustration } from '../illustrations/Illustrations';

interface ScenarioCardProps {
  scenario: CommunicationScenario;
  status: ScenarioProgressStatus;
  score?: number;
  uiLang: UILanguage;
  onOpen: (scenarioId: string) => void;
  reasonLabel?: string;
}

const STATUS_TONE: Record<ScenarioProgressStatus, 'ok' | 'warn' | 'mute'> = {
  'not-started': 'mute',
  started: 'warn',
  'in-progress': 'warn',
  completed: 'ok',
  'needs-practice': 'warn',
  'strong-performance': 'ok',
};

export const ScenarioCard: React.FC<ScenarioCardProps> = ({
  scenario,
  status,
  score,
  uiLang,
  onOpen,
  reasonLabel,
}) => {
  const s = SCENARIO_UI[uiLang];

  return (
    <Card
      as="button"
      onClick={() => onOpen(scenario.id)}
      className="w-full text-start p-4 sm:p-5 flex flex-col gap-3 cursor-pointer hover:border-[var(--brand)] transition-colors h-full"
    >
      <div className="flex items-start gap-3">
        <SceneIllustration scene={scenario.illustrationKey} className="w-12 h-12 shrink-0" />
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone="brand">{scenario.level}</Badge>
            <Pill tone={STATUS_TONE[status]}>
              {s.statusLabels[status]}
              {typeof score === 'number' && status !== 'not-started' ? ` · ${score}%` : ''}
            </Pill>
          </div>
          <h3 className="text-sm sm:text-base font-bold text-[var(--ink)] leading-snug">
            {resolveLocalizedText(scenario.title, uiLang)}
          </h3>
        </div>
      </div>

      <p className="text-xs text-[var(--ink-secondary)] leading-relaxed flex-1">
        {resolveLocalizedText(scenario.shortDescription, uiLang)}
      </p>

      {reasonLabel && (
        <p className="text-[11px] font-medium text-[var(--brand)]">{reasonLabel}</p>
      )}

      <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--ink-muted)] pt-1 border-t border-[var(--border)]">
        <span className="inline-flex items-center gap-1">
          <Users className="w-3.5 h-3.5" />
          {scenario.characters.length}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="w-3.5 h-3.5" />
          {scenario.estimatedMinutes} {s.durationMin}
        </span>
        <span className="ms-auto font-semibold text-[var(--ink)]">
          {status === 'in-progress' || status === 'started'
            ? s.resumeLabel
            : status === 'completed' || status === 'strong-performance'
              ? s.practiceAgainLabel
              : s.openScenario}
        </span>
      </div>
    </Card>
  );
};
