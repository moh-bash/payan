import {
  normalizeForMatch,
  removeArabicTashkeelOnly,
  stripArabicDiacritics,
} from '../utilities/tokenize';
import type { Exercise, LearningSkill, MistakeCategory, UILanguage } from '../../types';

export type AnswerMatchKind =
  | 'exact'
  | 'normalized-tashkeel'
  | 'variant'
  | 'empty'
  | 'diacritic-mismatch'
  | 'near-miss'
  | 'incorrect';

export interface TextAnswerEvaluation {
  isCorrect: boolean;
  matchKind: AnswerMatchKind;
  diacriticWarning: boolean;
  matchedAnswer?: string;
  closestAnswer?: string;
  editDistance?: number;
}

const ARABIC_DIACRITIC_TEST = /[\u064B-\u065F\u0670]/;
const ARABIC_CHAR_TEST = /[\u0600-\u06FF]/;
const EDGE_PUNCTUATION = /^[\s.,!?;:()"'«»„“”؛،؟—–\-…]+|[\s.,!?;:()"'«»„“”؛،؟—–\-…]+$/g;

function cleanOuterPunctuation(input: string): string {
  return input.replace(EDGE_PUNCTUATION, '').replace(/\s+/g, ' ').trim();
}

export function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array<number>(b.length + 1);

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) {
      prev[j] = curr[j];
    }
  }
  return prev[b.length];
}

/**
 * Rich Arabic-aware answer evaluator that preserves tashkīl when requested,
 * distinguishes orthographic variants (hamza / alif maqsura / taa marbuta),
 * warns on conflicting diacritics, and detects near-miss spelling errors.
 */
export function evaluateTextAnswer(
  input: string,
  acceptedAnswers: string[],
  options?: { preserveTashkeel?: boolean }
): TextAnswerEvaluation {
  const preserveTashkeel = options?.preserveTashkeel ?? false;
  const cleanedInput = cleanOuterPunctuation(input);
  const normInput = normalizeForMatch(input);

  const validAccepted = acceptedAnswers
    .map((ans) => ({ raw: ans, cleaned: cleanOuterPunctuation(ans), norm: normalizeForMatch(ans) }))
    .filter((entry) => entry.norm.length > 0);

  if (!normInput || !validAccepted.length) {
    return {
      isCorrect: false,
      matchKind: 'empty',
      diacriticWarning: false,
    };
  }

  // 1. Exact match preserving Arabic diacritics and letter forms
  const exact = validAccepted.find(
    (a) => (ARABIC_CHAR_TEST.test(a.cleaned) ? a.cleaned === cleanedInput : a.cleaned.toLowerCase() === cleanedInput.toLowerCase())
  );
  if (exact) {
    return {
      isCorrect: true,
      matchKind: 'exact',
      diacriticWarning: false,
      matchedAnswer: exact.raw,
      editDistance: 0,
    };
  }

  // 2. Match ignoring tashkīl only (base letters & hamza/taa-marbuta match exactly)
  const inputNoTashkeel = removeArabicTashkeelOnly(cleanedInput);
  const tashkeelOnlyMatch = validAccepted.find(
    (a) => removeArabicTashkeelOnly(a.cleaned) === inputNoTashkeel
  );
  if (tashkeelOnlyMatch) {
    const inputHasTashkeel = ARABIC_DIACRITIC_TEST.test(cleanedInput);
    const targetHasTashkeel = ARABIC_DIACRITIC_TEST.test(tashkeelOnlyMatch.cleaned);

    if (inputHasTashkeel && targetHasTashkeel && cleanedInput !== tashkeelOnlyMatch.cleaned) {
      // Learner typed explicit but mismatched diacritics
      if (preserveTashkeel) {
        return {
          isCorrect: false,
          matchKind: 'diacritic-mismatch',
          diacriticWarning: true,
          closestAnswer: tashkeelOnlyMatch.raw,
          editDistance: levenshteinDistance(cleanedInput, tashkeelOnlyMatch.cleaned),
        };
      }
      return {
        isCorrect: true,
        matchKind: 'normalized-tashkeel',
        diacriticWarning: true,
        matchedAnswer: tashkeelOnlyMatch.raw,
      };
    }

    if (preserveTashkeel && targetHasTashkeel && !inputHasTashkeel) {
      return {
        isCorrect: false,
        matchKind: 'diacritic-mismatch',
        diacriticWarning: true,
        closestAnswer: tashkeelOnlyMatch.raw,
      };
    }

    return {
      isCorrect: true,
      matchKind: 'normalized-tashkeel',
      diacriticWarning: false,
      matchedAnswer: tashkeelOnlyMatch.raw,
    };
  }

  // 3. Orthographic variant match (hamza, alif maqsura, taa marbuta normalization)
  const variantMatch = validAccepted.find((a) => a.norm === normInput);
  if (variantMatch) {
    const inputHasTashkeel = ARABIC_DIACRITIC_TEST.test(cleanedInput);
    const isArabic = ARABIC_CHAR_TEST.test(variantMatch.cleaned);
    const strictMismatch = preserveTashkeel && isArabic;
    if (strictMismatch) {
      return {
        isCorrect: false,
        matchKind: 'diacritic-mismatch',
        diacriticWarning: true,
        closestAnswer: variantMatch.raw,
      };
    }
    return {
      isCorrect: true,
      matchKind: 'variant',
      diacriticWarning:
        isArabic &&
        (inputHasTashkeel ||
          stripArabicDiacritics(cleanedInput) !== removeArabicTashkeelOnly(variantMatch.cleaned)),
      matchedAnswer: variantMatch.raw,
    };
  }

  // 4. Near-miss detection using Levenshtein distance on normalized form
  let closest = validAccepted[0];
  let bestDist = Infinity;
  for (const candidate of validAccepted) {
    const dist = levenshteinDistance(normInput, candidate.norm);
    if (dist < bestDist) {
      bestDist = dist;
      closest = candidate;
    }
  }

  const maxLen = Math.max(normInput.length, closest.norm.length);
  const isNearMiss = maxLen >= 3 && bestDist > 0 && bestDist <= 2 && bestDist / maxLen <= 0.35;

  return {
    isCorrect: false,
    matchKind: isNearMiss ? 'near-miss' : 'incorrect',
    diacriticWarning: false,
    closestAnswer: closest.raw,
    editDistance: bestDist,
  };
}

export function inferExerciseSkill(exercise: Exercise): LearningSkill {
  if (exercise.skill) return exercise.skill;
  switch (exercise.type) {
    case 'listen-select':
    case 'listen-write':
      return 'listening';
    case 'grammar':
      return 'grammar';
    case 'sentence-order':
      return 'syntax';
    case 'pronunciation':
      return 'speaking';
    case 'conversation-completion':
      return 'reading';
    case 'writing':
      return 'script';
    case 'matching':
    case 'fill-blank':
    case 'translate':
    case 'multiple-choice':
    default:
      if (/[\u064B-\u065F]/.test(exercise.targetText ?? '') && /letter|haraka|vowel|form|alphabet|حرف|حرك/i.test(exercise.prompt.en + exercise.prompt.ar)) {
        return 'script';
      }
      return 'vocabulary';
  }
}

export function inferMistakeCategory(
  exercise: Exercise,
  evaluation?: Pick<TextAnswerEvaluation, 'matchKind' | 'diacriticWarning'>
): MistakeCategory {
  if (evaluation?.matchKind === 'diacritic-mismatch' || evaluation?.diacriticWarning) {
    return 'diacritics-script';
  }
  switch (exercise.type) {
    case 'listen-select':
    case 'listen-write':
      return 'listening-comprehension';
    case 'sentence-order':
      return 'sentence-order';
    case 'grammar':
    case 'conversation-completion':
      return 'grammar-rule';
    case 'pronunciation':
      return 'pronunciation';
    case 'writing':
      return 'diacritics-script';
    default:
      return inferExerciseSkill(exercise) === 'script' ? 'diacritics-script' : 'vocab-recognition';
  }
}

export function getExerciseCorrectDisplay(exercise: Exercise): string | null {
  if (exercise.options && exercise.correctOptionId) {
    return exercise.options.find((o) => o.id === exercise.correctOptionId)?.text ?? null;
  }
  if (exercise.correctOrder && exercise.correctOrder.length) {
    return exercise.correctOrder.join(' ');
  }
  if (exercise.correctAnswer) return exercise.correctAnswer;
  if (exercise.acceptedAnswers && exercise.acceptedAnswers.length) {
    return exercise.acceptedAnswers[0];
  }
  if (exercise.sampleAnswer) return exercise.sampleAnswer;
  return null;
}

export function buildWrongAnswerReason(
  exercise: Exercise,
  selectedOptionId: string | undefined,
  uiLang: UILanguage,
  evaluation?: TextAnswerEvaluation
): string | null {
  if (selectedOptionId && exercise.wrongOptionReasons?.[selectedOptionId]) {
    const localized = exercise.wrongOptionReasons[selectedOptionId];
    return localized[uiLang] || localized.en;
  }

  if (evaluation?.matchKind === 'diacritic-mismatch') {
    return uiLang === 'ar'
      ? 'الحروف الأساسية صحيحة، لكن التشكيل (الحركات) مختلف أو ناقص. راقب الحركات القصيرة بعناية.'
      : uiLang === 'fr'
        ? 'Les lettres de base sont bonnes, mais les voyelles courtes (tashkīl) diffèrent ou manquent.'
        : uiLang === 'es'
          ? 'Las letras base son correctas, pero las vocales cortas (tashkīl) no coinciden o faltan.'
          : 'Your base letters are right, but the Arabic vowel marks (tashkīl) differ or are missing.';
  }

  if (evaluation?.matchKind === 'near-miss') {
    return uiLang === 'ar'
      ? 'إجابتك قريبة جداً! هناك اختلاف إملائي بسيط في حرف أو حرفين.'
      : uiLang === 'fr'
        ? 'Très proche ! Vérifiez une ou deux lettres dans l’orthographe.'
        : uiLang === 'es'
          ? '¡Muy cerca! Revisa una o dos letras de la ortografía.'
          : 'Very close — there is a small spelling difference of one or two letters.';
  }

  if (selectedOptionId && exercise.options) {
    const picked = exercise.options.find((o) => o.id === selectedOptionId);
    if (picked) {
      return uiLang === 'ar'
        ? `الاختيار "${picked.text}" لا يطابق المعنى أو الصيغة المطلوبة في هذا السياق.`
        : uiLang === 'fr'
          ? `« ${picked.text} » ne correspond pas au sens ou à la forme attendus ici.`
          : uiLang === 'es'
            ? `"${picked.text}" no coincide con el significado o la forma esperada aquí.`
            : `"${picked.text}" does not match the meaning or form required in this context.`;
    }
  }

  return null;
}

export function getMatchNotice(
  evaluation: TextAnswerEvaluation | undefined,
  uiLang: UILanguage
): string | null {
  if (!evaluation) return null;
  if (evaluation.isCorrect && evaluation.diacriticWarning) {
    return uiLang === 'ar'
      ? 'إجابة صحيحة — انتبه إلى رسم الهمزة أو التاء المربوطة أو التشكيل الدقيق.'
      : uiLang === 'fr'
        ? 'Bonne réponse — notez la forme exacte de la hamza, du tāʾ marbūṭa ou des voyelles.'
        : uiLang === 'es'
          ? 'Respuesta correcta — fíjate en la forma exacta de la hamza, tāʾ marbūṭa o las vocales.'
          : 'Correct — notice the exact Arabic spelling (hamza, tāʾ marbūṭa, or tashkīl) shown below.';
  }
  if (evaluation.isCorrect && evaluation.matchKind === 'variant') {
    return uiLang === 'ar'
      ? 'إجابة مقبولة مع اختلاف إملائي شائع في العربية.'
      : uiLang === 'fr'
        ? 'Réponse acceptée (variante orthographique courante).'
        : uiLang === 'es'
          ? 'Respuesta aceptada (variante ortográfica común).'
          : 'Accepted as a common Arabic spelling variant.';
  }
  return null;
}
