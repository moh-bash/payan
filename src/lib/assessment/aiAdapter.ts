import type { OptionalAIAssessmentAdapter } from '../../types';

/**
 * Registry slot for an optional future AI-assisted assessment adapter.
 * Placement testing and all core assessments run 100% deterministically offline
 * with zero AI calls unless the learner explicitly opts in.
 */
let activeOptionalAdapter: OptionalAIAssessmentAdapter | null = null;

export function registerOptionalAIAssessmentAdapter(
  adapter: OptionalAIAssessmentAdapter | null
): void {
  activeOptionalAdapter = adapter;
}

export function getOptionalAIAssessmentAdapter(): OptionalAIAssessmentAdapter | null {
  return activeOptionalAdapter;
}
