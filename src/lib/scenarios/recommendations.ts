import type { ConversationHistoryRecord } from '../database/db';
import type { LessonProgress, LevelCode } from '../../types';
import type { CommunicationScenario } from '../../types/scenarios';
import { computeScenarioStatus } from './scoring';

const LEVEL_ORDER: Record<LevelCode, number> = {
  A0: 0,
  A1: 1,
  A2: 2,
  B1: 3,
  B2: 4,
  C1: 5,
  C2: 6,
};

export interface ScenarioRecommendation {
  scenario: CommunicationScenario;
  reason: 'resume' | 'needs-practice' | 'level-match' | 'prereq-ready' | 'explore-next';
  priority: number;
}

/**
 * Deterministic, explainable scenario recommendation engine.
 * Requires zero AI or backend infrastructure.
 */
export function recommendScenarios(
  scenarios: CommunicationScenario[],
  learnerLevel: LevelCode,
  conversationHistory: Record<string, ConversationHistoryRecord>,
  lessonProgress: Record<string, LessonProgress>,
  limit = 3
): ScenarioRecommendation[] {
  const learnerRank = LEVEL_ORDER[learnerLevel] ?? 0;

  const scored: ScenarioRecommendation[] = scenarios.map((scenario) => {
    const record = conversationHistory[scenario.id];
    const status = computeScenarioStatus(scenario, record);
    const scenRank = LEVEL_ORDER[scenario.level] ?? 0;
    const distance = Math.abs(scenRank - learnerRank);

    if (status === 'in-progress' || status === 'started') {
      return { scenario, reason: 'resume', priority: 100 - distance };
    }
    if (status === 'needs-practice') {
      return { scenario, reason: 'needs-practice', priority: 90 - distance };
    }
    if (status === 'not-started') {
      const prereqsMet =
        scenario.prerequisites.length === 0 ||
        scenario.prerequisites.some(
          (pid) => Boolean(lessonProgress[pid]?.completed) || Boolean(conversationHistory[pid]?.completed)
        );
      if (scenRank === learnerRank) {
        return { scenario, reason: 'level-match', priority: 80 + (prereqsMet ? 5 : 0) };
      }
      if (prereqsMet && scenRank <= learnerRank + 1) {
        return { scenario, reason: 'prereq-ready', priority: 70 - distance };
      }
      return { scenario, reason: 'explore-next', priority: 40 - distance };
    }
    return { scenario, reason: 'explore-next', priority: 10 - distance };
  });

  return scored.sort((a, b) => b.priority - a.priority).slice(0, limit);
}
