import { normalizeForMatch } from '../utilities/tokenize';
export {
  buildWrongAnswerReason,
  evaluateTextAnswer,
  getExerciseCorrectDisplay,
  getMatchNotice,
  inferExerciseSkill,
  inferMistakeCategory,
  levenshteinDistance,
  type AnswerMatchKind,
  type TextAnswerEvaluation,
} from '../lessons/scoring';

/**
 * Checks free-text exercise answers while preventing empty normalized strings
 * (such as punctuation-only input) from producing false positives.
 */
export function checkTextAnswer(input: string, acceptedAnswers: string[]): boolean {
  const normInput = normalizeForMatch(input);
  if (!normInput) return false;
  const normalizedAccepted = acceptedAnswers.map(normalizeForMatch).filter(Boolean);
  return normalizedAccepted.includes(normInput);
}

/**
 * Checks ordered word-bank answers strictly by length and normalized token match.
 */
export function checkOrderAnswer(orderedWords: string[], correctOrder: string[]): boolean {
  if (!correctOrder.length || orderedWords.length !== correctOrder.length) return false;
  return orderedWords.every((w, i) => normalizeForMatch(w) === normalizeForMatch(correctOrder[i]));
}

/**
 * Checks speech-to-text transcripts safely for self-practice feedback.
 * Explicitly rejects empty normalized transcripts to prevent false positives.
 */
export function checkPronunciationTranscript(heard: string, target: string): boolean {
  const normHeard = normalizeForMatch(heard);
  const normTarget = normalizeForMatch(target);
  if (!normHeard || !normTarget) return false;
  if (normHeard === normTarget) return true;
  if (normHeard.includes(normTarget)) return true;
  // Allow minor extra filler only when at least 75% of the target phrase is covered
  if (normTarget.includes(normHeard) && normHeard.length >= Math.ceil(normTarget.length * 0.75)) {
    return true;
  }
  return false;
}

/**
 * Calculates a bounded 0-100 lesson score using the first/best recorded result per unique exercise ID.
 * Prevents inflating scores beyond 100% when learners navigate backward or retry questions.
 */
export function computeLessonScore(exerciseIds: string[], firstAttemptById: Record<string, boolean>): number {
  if (exerciseIds.length === 0) return 100;
  const uniqueIds = Array.from(new Set(exerciseIds));
  const correct = uniqueIds.filter((id) => firstAttemptById[id] === true).length;
  return Math.max(0, Math.min(100, Math.round((correct / uniqueIds.length) * 100)));
}

/**
 * Deterministic Fisher-Yates shuffle that avoids leaving matching pairs in identical order
 * whenever there are 2 or more items.
 */
export function shuffleMatchingRight<T extends { id: string; text: string }>(
  items: T[],
  seedKey: string
): T[] {
  const copy = [...items];
  if (copy.length < 2) return copy;

  let hash = 0;
  for (let i = 0; i < seedKey.length; i++) {
    hash = (hash * 31 + seedKey.charCodeAt(i)) >>> 0;
  }

  for (let i = copy.length - 1; i > 0; i--) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const j = hash % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }

  // Guarantee non-identity ordering when possible
  const isIdentity = copy.every((item, idx) => item.id === items[idx].id);
  if (isIdentity) {
    const first = copy.shift()!;
    copy.push(first);
  }
  return copy;
}
