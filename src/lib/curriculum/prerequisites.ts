import type { LevelCode, LessonProgress } from '../../types';
import { LEVEL_INDEX } from '../../data/curriculum/levels';

export interface PrerequisiteNode {
  id: string;
  level: LevelCode;
  prerequisites: string[];
}

export interface CircularDependency {
  cycle: string[];
}

/**
 * Detects circular prerequisite chains using deterministic DFS coloring.
 */
export function detectCircularDependencies(nodes: PrerequisiteNode[]): CircularDependency[] {
  const map = new Map(nodes.map((n) => [n.id, n]));
  const color = new Map<string, 0 | 1 | 2>(); // 0=unvisited, 1=visiting, 2=done
  const cycles: CircularDependency[] = [];
  const stack: string[] = [];

  const dfs = (id: string) => {
    color.set(id, 1);
    stack.push(id);
    const node = map.get(id);
    if (node) {
      for (const dep of node.prerequisites) {
        if (!map.has(dep)) continue;
        const depState = color.get(dep) ?? 0;
        if (depState === 1) {
          const idx = stack.indexOf(dep);
          cycles.push({ cycle: [...stack.slice(idx), dep] });
        } else if (depState === 0) {
          dfs(dep);
        }
      }
    }
    stack.pop();
    color.set(id, 2);
  };

  for (const node of nodes) {
    if ((color.get(node.id) ?? 0) === 0) {
      dfs(node.id);
    }
  }
  return cycles;
}

/**
 * Evaluates missing prerequisites for a target node.
 * Higher learner placement levels automatically satisfy strictly lower-level prerequisites
 * so learners placed at A2/B1 are never needlessly blocked by A0 lessons.
 */
export function resolveMissingPrerequisites(
  node: PrerequisiteNode,
  allNodes: PrerequisiteNode[],
  lessonProgress: Record<string, LessonProgress>,
  learnerLevel: LevelCode,
  unlockedOverride = false
): string[] {
  if (unlockedOverride) return [];
  const byId = new Map(allNodes.map((n) => [n.id, n]));
  const learnerRank = LEVEL_INDEX[learnerLevel];

  return node.prerequisites.filter((pid) => {
    if (lessonProgress[pid]?.completed) return false;
    const prereq = byId.get(pid);
    if (prereq && learnerRank > LEVEL_INDEX[prereq.level]) return false;
    return true;
  });
}

export function getAvailableNodes(
  nodes: PrerequisiteNode[],
  lessonProgress: Record<string, LessonProgress>,
  learnerLevel: LevelCode,
  overrides: Set<string> = new Set()
): string[] {
  return nodes
    .filter(
      (n) =>
        !lessonProgress[n.id]?.completed &&
        resolveMissingPrerequisites(n, nodes, lessonProgress, learnerLevel, overrides.has(n.id)).length === 0
    )
    .map((n) => n.id);
}

export function getDependentNodes(targetId: string, nodes: PrerequisiteNode[]): string[] {
  return nodes.filter((n) => n.prerequisites.includes(targetId)).map((n) => n.id);
}
