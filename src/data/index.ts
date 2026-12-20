import { ARABIC_LESSONS, ARABIC_UNITS } from './curricula/arabic/lessons';
import { ENGLISH_LESSONS, ENGLISH_UNITS } from './curricula/english/lessons';
import { CONVERSATION_SCENARIOS, LISTENING_TRACKS } from './dialogues/scenarios';
import { READING_PASSAGES } from './reading/passages';
import { CURRICULUM_VOCAB, QUICK_LEXICON } from './vocabulary/lexicon';
import type { CurriculumUnit, LearningDirection, Lesson, VocabItem } from '../types';

export { ARABIC_ALPHABET, ARABIC_DIACRITICS } from './curricula/arabic/alphabet';
export { ENGLISH_PHONICS_CARDS } from './curricula/english/alphabet';
export { CONVERSATION_SCENARIOS, LISTENING_TRACKS } from './dialogues/scenarios';
export { READING_PASSAGES } from './reading/passages';
export { CURRICULUM_VOCAB, QUICK_LEXICON } from './vocabulary/lexicon';
export { PLACEMENT_QUESTIONS } from './placement';

export const ALL_UNITS: CurriculumUnit[] = [...ARABIC_UNITS, ...ENGLISH_UNITS];
export const ALL_LESSONS: Lesson[] = [...ARABIC_LESSONS, ...ENGLISH_LESSONS];

export function getUnitsForDirection(direction: LearningDirection): CurriculumUnit[] {
  return ALL_UNITS.filter((u) => u.direction === direction);
}

export function getLessonsForDirection(direction: LearningDirection): Lesson[] {
  return ALL_LESSONS.filter((l) => l.direction === direction).sort((a, b) => a.order - b.order);
}

export function getLessonById(id: string | null): Lesson | undefined {
  if (!id) return undefined;
  return ALL_LESSONS.find((l) => l.id === id);
}

export function getVocabById(id: string): VocabItem | undefined {
  return CURRICULUM_VOCAB.find((v) => v.id === id);
}

export function getAllVocabForDirection(direction: LearningDirection): VocabItem[] {
  return CURRICULUM_VOCAB.filter((v) => v.direction === direction);
}

export function getReadingsForDirection(direction: LearningDirection) {
  return READING_PASSAGES.filter((r) => r.direction === direction);
}

export function getListeningForDirection(direction: LearningDirection) {
  return LISTENING_TRACKS.filter((t) => t.direction === direction);
}

export function getConversationsForDirection(direction: LearningDirection) {
  return CONVERSATION_SCENARIOS.filter((c) => c.direction === direction);
}
