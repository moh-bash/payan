import { CURRICULUM_VOCAB } from '../../data/vocabulary/lexicon';
import { checkOrderAnswer } from '../exercises/scoring';
import { evaluateTextAnswer } from '../lessons/scoring';
import { normalizeForMatch } from '../utilities/tokenize';
import type {
  EnrichedVocabItem,
  UILanguage,
  VocabItem,
  VocabPracticeActivityType,
  VocabPracticeItem,
} from '../../types';
import { enrichVocabItem, getVocabTranslation } from './service';

function deterministicPick<T>(items: T[], seed: number, count: number): T[] {
  if (items.length <= count) return [...items];
  const result: T[] = [];
  const used = new Set<number>();
  let cursor = Math.abs(seed) % items.length;
  while (result.length < count && used.size < items.length) {
    if (!used.has(cursor)) {
      used.add(cursor);
      result.push(items[cursor]);
    }
    cursor = (cursor + 7) % items.length;
  }
  return result;
}

function buildDistractors(
  target: EnrichedVocabItem,
  pool: VocabItem[],
  count = 3
): EnrichedVocabItem[] {
  const candidates = pool
    .filter((w) => w.id !== target.id && normalizeForMatch(w.word) !== target.normalizedWord)
    .map((w) => enrichVocabItem(w));

  const sameTopic = candidates.filter((w) => w.topic === target.topic);
  const sameLevel = candidates.filter((w) => w.level === target.level && w.topic !== target.topic);
  const others = candidates.filter((w) => w.level !== target.level && w.topic !== target.topic);

  const combined = [...sameTopic, ...sameLevel, ...others];
  const seed = target.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return deterministicPick(combined, seed, count);
}

function stableShuffle<T>(arr: T[], seed: number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.abs(seed + i * 31) % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function stripTrailingPunct(word: string): string {
  return word.replace(/[.,!?؟،؛:«»"()]/g, '').trim();
}

/**
 * Generates a focused, reusable multi-activity vocabulary practice session
 * from the exact same `VocabItem` records used by lessons and flashcards.
 */
export function buildVocabPracticeItems(
  items: VocabItem[],
  mode: VocabPracticeActivityType,
  lang: UILanguage,
  options: { maxItems?: number; distractorPool?: VocabItem[] } = {}
): VocabPracticeItem[] {
  const maxItems = options.maxItems ?? 8;
  const pool = options.distractorPool && options.distractorPool.length >= 4
    ? options.distractorPool
    : CURRICULUM_VOCAB;

  const enriched = items.map((v) => enrichVocabItem(v));
  const eligible =
    mode === 'sentence-construction' || mode === 'contextual'
      ? enriched.filter((v) => v.exampleSentence && v.exampleSentence.trim().split(/\s+/).length >= 3)
      : enriched;

  const selected = (eligible.length > 0 ? eligible : enriched).slice(0, maxItems);

  return selected.map((target, index): VocabPracticeItem => {
    const targetGloss = getVocabTranslation(target, lang);
    const seed = index * 13 + target.word.length;
    const distractors = buildDistractors(target, pool, 3);

    if (mode === 'recognition') {
      const optionsRaw = stableShuffle([target, ...distractors], seed).map((w) => ({
        id: w.id,
        text: getVocabTranslation(w, lang),
        subtext: w.partOfSpeech,
      }));
      return {
        id: `prac-rec-${target.id}`,
        vocabId: target.id,
        type: 'recognition',
        prompt: {
          en: 'Choose the best meaning for this Arabic word',
          ar: 'اختر المعنى الصحيح لهذه الكلمة العربية',
          fr: 'Choisissez le bon sens de ce mot arabe',
          es: 'Elige el significado correcto de esta palabra árabe',
        },
        stimulusArabic: target.word,
        audioText: target.word,
        options: optionsRaw,
        correctOptionId: target.id,
        explanation: {
          en: `${target.word} (${target.pronunciation}) means "${targetGloss}".`,
          ar: `${target.word} تعني «${targetGloss}».`,
          fr: `${target.word} (${target.pronunciation}) signifie « ${targetGloss} ».`,
          es: `${target.word} (${target.pronunciation}) significa «${targetGloss}».`,
        },
      };
    }

    if (mode === 'recall') {
      const optionsRaw = stableShuffle([target, ...distractors], seed).map((w) => ({
        id: w.id,
        text: w.word,
        subtext: w.pronunciation,
      }));
      return {
        id: `prac-recall-${target.id}`,
        vocabId: target.id,
        type: 'recall',
        prompt: {
          en: 'Which Arabic word matches this meaning?',
          ar: 'أي كلمة عربية تطابق هذا المعنى؟',
          fr: 'Quel mot arabe correspond à ce sens ?',
          es: '¿Qué palabra árabe corresponde a este significado?',
        },
        stimulusText: targetGloss,
        options: optionsRaw,
        correctOptionId: target.id,
        explanation: {
          en: `Correct: ${target.word} (${target.pronunciation}).`,
          ar: `الإجابة الصحيحة: ${target.word}.`,
          fr: `Bonne réponse : ${target.word} (${target.pronunciation}).`,
          es: `Respuesta correcta: ${target.word} (${target.pronunciation}).`,
        },
      };
    }

    if (mode === 'listening') {
      const optionsRaw = stableShuffle([target, ...distractors], seed).map((w) => ({
        id: w.id,
        text: getVocabTranslation(w, lang),
        subtext: w.topic,
      }));
      return {
        id: `prac-listen-${target.id}`,
        vocabId: target.id,
        type: 'listening',
        prompt: {
          en: 'Listen carefully and select the meaning you heard',
          ar: 'استمع جيداً واختر المعنى الذي سمعته',
          fr: 'Écoutez attentivement et choisissez le sens entendu',
          es: 'Escucha con atención y elige el significado',
        },
        audioText: target.word,
        options: optionsRaw,
        correctOptionId: target.id,
        explanation: {
          en: `You heard: ${target.word} (${target.pronunciation}) — ${targetGloss}.`,
          ar: `سمعت: ${target.word} — ${targetGloss}.`,
          fr: `Vous avez entendu : ${target.word} (${target.pronunciation}) — ${targetGloss}.`,
          es: `Escuchaste: ${target.word} (${target.pronunciation}) — ${targetGloss}.`,
        },
      };
    }

    if (mode === 'spelling') {
      return {
        id: `prac-spell-${target.id}`,
        vocabId: target.id,
        type: 'spelling',
        prompt: {
          en: 'Type the Arabic word for this meaning (vowel marks optional)',
          ar: 'اكتب الكلمة العربية المطابقة لهذا المعنى (التشكيل اختياري)',
          fr: 'Écrivez le mot arabe correspondant (voyelles facultatives)',
          es: 'Escribe la palabra árabe correspondiente (vocales opcionales)',
        },
        stimulusText: targetGloss,
        audioText: target.word,
        correctAnswer: target.word,
        acceptedAnswers: [target.word, target.normalizedWord],
        showTashkeelNote: true,
        hint: target.pronunciation
          ? {
              en: `Pronunciation hint: ${target.pronunciation}`,
              ar: `النطق: ${target.pronunciation}`,
              fr: `Prononciation : ${target.pronunciation}`,
              es: `Pronunciación: ${target.pronunciation}`,
            }
          : undefined,
        explanation: {
          en: `Standard vocalized form: ${target.word} (${target.pronunciation}).`,
          ar: `الصيغة المشكولة: ${target.word}.`,
          fr: `Forme vocalisée : ${target.word} (${target.pronunciation}).`,
          es: `Forma vocalizada: ${target.word} (${target.pronunciation}).`,
        },
      };
    }

    if (mode === 'sentence-construction' && target.exampleSentence) {
      const tokens = target.exampleSentence
        .split(/\s+/)
        .map(stripTrailingPunct)
        .filter(Boolean)
        .slice(0, 7);
      const scrambled = stableShuffle(tokens, seed + 3);
      return {
        id: `prac-sent-${target.id}`,
        vocabId: target.id,
        type: 'sentence-construction',
        prompt: {
          en: 'Arrange the Arabic words into the natural sentence',
          ar: 'رتّب الكلمات العربية لتكوين جملة صحيحة',
          fr: 'Remettez les mots arabes dans le bon ordre',
          es: 'Ordena las palabras árabes para formar la oración',
        },
        stimulusText: target.exampleTranslation || targetGloss,
        audioText: target.exampleSentence,
        scrambledWords: scrambled,
        correctOrder: tokens,
        explanation: {
          en: `${target.exampleSentence} — ${target.exampleTranslation}`,
          ar: `${target.exampleSentence}`,
          fr: `${target.exampleSentence} — ${target.exampleTranslation}`,
          es: `${target.exampleSentence} — ${target.exampleTranslation}`,
        },
      };
    }

    // Contextual fill-in-the-blank fallback
    const blankSentence = target.exampleSentence
      ? target.exampleSentence.replace(target.word, '___')
      : undefined;
    const hasBlank = Boolean(blankSentence && blankSentence.includes('___'));
    const optionsRaw = stableShuffle([target, ...distractors], seed).map((w) => ({
      id: w.id,
      text: w.word,
      subtext: w.pronunciation,
    }));

    return {
      id: `prac-ctx-${target.id}`,
      vocabId: target.id,
      type: 'contextual',
      prompt: hasBlank
        ? {
            en: 'Choose the word that completes this Arabic sentence',
            ar: 'اختر الكلمة المناسبة لإكمال الجملة العربية',
            fr: 'Choisissez le mot qui complète cette phrase arabe',
            es: 'Elige la palabra que completa esta oración árabe',
          }
        : {
            en: 'Which Arabic word best fits this context?',
            ar: 'أي كلمة عربية تناسب هذا السياق؟',
            fr: 'Quel mot arabe convient le mieux à ce contexte ?',
            es: '¿Qué palabra árabe encaja mejor en este contexto?',
          },
      stimulusArabic: hasBlank ? blankSentence : undefined,
      stimulusText: target.exampleTranslation || targetGloss,
      audioText: target.exampleSentence || target.word,
      options: optionsRaw,
      correctOptionId: target.id,
      explanation: {
        en: target.exampleSentence
          ? `${target.exampleSentence} — ${target.exampleTranslation}`
          : `${target.word} means "${targetGloss}".`,
        ar: target.exampleSentence || `${target.word} تعني «${targetGloss}».`,
        fr: target.exampleSentence
          ? `${target.exampleSentence} — ${target.exampleTranslation}`
          : `${target.word} signifie « ${targetGloss} ».`,
        es: target.exampleSentence
          ? `${target.exampleSentence} — ${target.exampleTranslation}`
          : `${target.word} significa «${targetGloss}».`,
      },
    };
  });
}

/**
 * Evaluates a spelling practice response using the Phase 1 Arabic-aware evaluator
 * (tashkīl optional by default for learners, flags minor differences gently).
 */
export function evaluateVocabSpelling(
  userInput: string,
  expectedWord: string,
  acceptedAnswers: string[] = []
): { isCorrect: boolean; diacriticWarning: boolean; feedbackKind: string } {
  const candidates = Array.from(new Set([expectedWord, ...acceptedAnswers])).filter(Boolean);
  const result = evaluateTextAnswer(userInput, candidates, {
    preserveTashkeel: false,
  });
  return {
    isCorrect: result.isCorrect,
    diacriticWarning: result.diacriticWarning,
    feedbackKind: result.matchKind,
  };
}

/**
 * Evaluates a sentence-construction word order answer using Phase 1's shared helper.
 */
export function evaluateVocabSentenceOrder(
  orderedWords: string[],
  correctOrder: string[]
): boolean {
  return checkOrderAnswer(orderedWords, correctOrder);
}
