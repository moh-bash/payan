import { ARABIC_LESSONS, ARABIC_UNITS } from './curricula/arabic/lessons';
import { CONVERSATION_SCENARIOS, LISTENING_TRACKS } from './dialogues/scenarios';
import { READING_PASSAGES } from './reading/passages';
import { CURRICULUM_VOCAB, QUICK_LEXICON } from './vocabulary/lexicon';
import type { CurriculumUnit, Lesson, VocabItem } from '../types';

export { ARABIC_ALPHABET, ARABIC_DIACRITICS } from './curricula/arabic/alphabet';
export { ARABIC_LESSONS, ARABIC_UNITS } from './curricula/arabic/lessons';
export { CONVERSATION_SCENARIOS, LISTENING_TRACKS } from './dialogues/scenarios';
export { READING_PASSAGES } from './reading/passages';
export { CURRICULUM_VOCAB, QUICK_LEXICON } from './vocabulary/lexicon';
export { PLACEMENT_QUESTIONS } from './placement';

export const ALL_UNITS: CurriculumUnit[] = ARABIC_UNITS;
export const ALL_LESSONS: Lesson[] = [...ARABIC_LESSONS].sort((a, b) => a.order - b.order);

export function getArabicUnits(): CurriculumUnit[] {
  return ALL_UNITS;
}

export function getArabicLessons(): Lesson[] {
  return ALL_LESSONS;
}

export function getLessonById(id: string | null): Lesson | undefined {
  if (!id) return undefined;
  return ALL_LESSONS.find((l) => l.id === id);
}

export function getVocabById(id: string): VocabItem | undefined {
  return CURRICULUM_VOCAB.find((v) => v.id === id);
}
