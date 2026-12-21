import type { ExerciseAttemptRecord, LearningSkill, LocalizedText, MistakeCategory } from '../../types';

export type SkillHealthStatus = 'insufficient-data' | 'needs-practice' | 'developing' | 'strong';

/**
 * Deliberately conservative thresholds so the app never claims mastery
 * from a single lucky correct answer.
 */
export const MIN_ATTEMPTS_FOR_EVALUATION = 2;
export const MIN_ATTEMPTS_FOR_STRONG = 3;

export interface SkillAnalyticsEntry {
  skill: LearningSkill;
  attempts: number;
  correct: number;
  incorrect: number;
  accuracy: number; // 0-100 rounded
  status: SkillHealthStatus;
}

export interface MistakePatternEntry {
  category: MistakeCategory;
  count: number;
  affectedLessonIds: string[];
  affectedExerciseIds: string[];
  conceptKeys: string[];
  lastTimestamp: string;
}

export interface AttemptAnalyticsSummary {
  totalAttempts: number;
  correctAttempts: number;
  incorrectAttempts: number;
  overallAccuracy: number | null;
  skills: SkillAnalyticsEntry[];
  mistakePatterns: MistakePatternEntry[];
  weakestSkill: SkillAnalyticsEntry | null;
  topMistakeCategory: MistakePatternEntry | null;
  hasSufficientData: boolean;
}

export const SKILL_LABELS: Record<LearningSkill, LocalizedText> = {
  script: { en: 'Script & Tashkīl', fr: 'Écriture et voyelles', es: 'Escritura y vocales', ar: 'الخط والتشكيل' },
  vocabulary: { en: 'Vocabulary', fr: 'Vocabulaire', es: 'Vocabulario', ar: 'المفردات' },
  grammar: { en: 'Grammar', fr: 'Grammaire', es: 'Gramática', ar: 'القواعد' },
  listening: { en: 'Listening', fr: 'Écoute', es: 'Escucha', ar: 'الاستماع' },
  reading: { en: 'Reading', fr: 'Lecture', es: 'Lectura', ar: 'القراءة' },
  speaking: { en: 'Speaking', fr: 'Expression orale', es: 'Expresión oral', ar: 'النطق' },
  syntax: { en: 'Sentence order', fr: 'Ordre des mots', es: 'Orden de la frase', ar: 'ترتيب الجملة' },
};

export const MISTAKE_CATEGORY_LABELS: Record<MistakeCategory, LocalizedText> = {
  'vocab-recognition': {
    en: 'Vocabulary recall',
    fr: 'Reconnaissance lexicale',
    es: 'Reconocimiento de vocabulario',
    ar: 'تذكّر المفردات',
  },
  'listening-comprehension': {
    en: 'Listening comprehension',
    fr: 'Compréhension orale',
    es: 'Comprensión auditiva',
    ar: 'فهم المسموع',
  },
  'sentence-order': {
    en: 'Arabic word order',
    fr: 'Ordre des mots arabes',
    es: 'Orden de palabras en árabe',
    ar: 'ترتيب الكلمات في الجملة',
  },
  'grammar-rule': {
    en: 'Grammar patterns',
    fr: 'Règles de grammaire',
    es: 'Patrones gramaticales',
    ar: 'تطبيق القواعد النحوية',
  },
  'diacritics-script': {
    en: 'Diacritics & spelling',
    fr: 'Voyelles brèves et orthographe',
    es: 'Vocales cortas y ortografía',
    ar: 'الحركات والإملاء',
  },
  pronunciation: {
    en: 'Pronunciation practice',
    fr: 'Pratique de la prononciation',
    es: 'Práctica de pronunciación',
    ar: 'التدريب على النطق',
  },
};

function classifySkillStatus(attempts: number, accuracy: number): SkillHealthStatus {
  if (attempts < MIN_ATTEMPTS_FOR_EVALUATION) return 'insufficient-data';
  if (accuracy < 60) return 'needs-practice';
  if (attempts >= MIN_ATTEMPTS_FOR_STRONG && accuracy >= 80) return 'strong';
  return 'developing';
}

/**
 * Pure, deterministic analytics engine over structured exerciseAttempts.
 * Zero AI dependency.
 */
export function analyzeExerciseAttempts(
  attempts: ExerciseAttemptRecord[],
  filter?: { lessonId?: string; sinceIso?: string }
): AttemptAnalyticsSummary {
  const scoped = attempts.filter((a) => {
    if (filter?.lessonId && a.lessonId !== filter.lessonId) return false;
    if (filter?.sinceIso && a.timestamp < filter.sinceIso) return false;
    return true;
  });

  const totalAttempts = scoped.length;
  const correctAttempts = scoped.filter((a) => a.isCorrect).length;
  const incorrectAttempts = totalAttempts - correctAttempts;
  const overallAccuracy = totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : null;

  const skillMap = new Map<LearningSkill, { attempts: number; correct: number }>();
  const mistakeMap = new Map<
    MistakeCategory,
    {
      count: number;
      lessonIds: Set<string>;
      exerciseIds: Set<string>;
      conceptKeys: Set<string>;
      lastTimestamp: string;
    }
  >();

  for (const record of scoped) {
    const prev = skillMap.get(record.skill) ?? { attempts: 0, correct: 0 };
    prev.attempts += 1;
    if (record.isCorrect) prev.correct += 1;
    skillMap.set(record.skill, prev);

    if (!record.isCorrect) {
      const category = record.mistakeCategory ?? 'vocab-recognition';
      const entry = mistakeMap.get(category) ?? {
        count: 0,
        lessonIds: new Set<string>(),
        exerciseIds: new Set<string>(),
        conceptKeys: new Set<string>(),
        lastTimestamp: record.timestamp,
      };
      entry.count += 1;
      entry.lessonIds.add(record.lessonId);
      entry.exerciseIds.add(record.exerciseId);
      if (record.conceptKey) entry.conceptKeys.add(record.conceptKey);
      if (record.timestamp > entry.lastTimestamp) entry.lastTimestamp = record.timestamp;
      mistakeMap.set(category, entry);
    }
  }

  const skills: SkillAnalyticsEntry[] = Array.from(skillMap.entries())
    .map(([skill, stats]) => {
      const accuracy = Math.round((stats.correct / stats.attempts) * 100);
      return {
        skill,
        attempts: stats.attempts,
        correct: stats.correct,
        incorrect: stats.attempts - stats.correct,
        accuracy,
        status: classifySkillStatus(stats.attempts, accuracy),
      };
    })
    .sort((a, b) => b.attempts - a.attempts || a.accuracy - b.accuracy);

  const mistakePatterns: MistakePatternEntry[] = Array.from(mistakeMap.entries())
    .map(([category, info]) => ({
      category,
      count: info.count,
      affectedLessonIds: Array.from(info.lessonIds),
      affectedExerciseIds: Array.from(info.exerciseIds),
      conceptKeys: Array.from(info.conceptKeys),
      lastTimestamp: info.lastTimestamp,
    }))
    .sort((a, b) => b.count - a.count || (b.lastTimestamp > a.lastTimestamp ? 1 : -1));

  const evaluableSkills = skills.filter((s) => s.attempts >= MIN_ATTEMPTS_FOR_EVALUATION);
  const weakestSkill =
    evaluableSkills.length > 0
      ? [...evaluableSkills].sort((a, b) => a.accuracy - b.accuracy || b.attempts - a.attempts)[0]
      : null;

  return {
    totalAttempts,
    correctAttempts,
    incorrectAttempts,
    overallAccuracy,
    skills,
    mistakePatterns,
    weakestSkill,
    topMistakeCategory: mistakePatterns[0] ?? null,
    hasSufficientData: totalAttempts >= MIN_ATTEMPTS_FOR_EVALUATION,
  };
}
