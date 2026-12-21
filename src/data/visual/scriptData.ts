import { ARABIC_ALPHABET } from '../curricula/arabic/alphabet';
import type { LocalizedText } from '../../types';

/**
 * The 6 Arabic base letters that NEVER connect to the letter following them (on their left in RTL).
 */
export const NON_CONNECTING_LETTERS = ['ا', 'د', 'ذ', 'ر', 'ز', 'و'] as const;

const NON_CONNECT_SET = new Set<string>(NON_CONNECTING_LETTERS);

export function canConnectLeft(letter: string): boolean {
  const base = letter.replace(/[\u064B-\u0652\u0670]/g, '').trim();
  if (!base) return false;
  return !NON_CONNECT_SET.has(base);
}

/**
 * Returns real positional sample glyphs using tatwīl (ـ) only where joining is linguistically valid.
 */
export function getLetterJoiningForms(letter: string): {
  isolated: string;
  initial: string;
  medial: string;
  final: string;
  connectsLeft: boolean;
} {
  const found = ARABIC_ALPHABET.find((l) => l.letter === letter);
  if (found) {
    return {
      isolated: found.isolated,
      initial: found.initial,
      medial: found.medial,
      final: found.final,
      connectsLeft: found.connectsLeft,
    };
  }
  const connects = canConnectLeft(letter);
  return {
    isolated: letter,
    initial: connects ? `${letter}ـ` : letter,
    medial: connects ? `ـ${letter}ـ` : `ـ${letter}`,
    final: `ـ${letter}`,
    connectsLeft: connects,
  };
}

/**
 * Joins an array of Arabic base letters into a naturally shaped word string.
 * Arabic fonts handle contextual joining natively when kept in a single RTL run.
 */
export function joinArabicLetters(letters: string[]): string {
  return letters.join('');
}

export interface HarakatEntry {
  id: string;
  mark: string;
  sampleWithBa: string;
  sampleWithKaf: string;
  sampleWithMim: string;
  sampleWithSin: string;
  name: LocalizedText;
  category: 'short-vowel' | 'stop-double' | 'tanween' | 'long-vowel';
  soundHint: LocalizedText;
  exampleWord: string;
  exampleTranslit: string;
  exampleMeaning: LocalizedText;
}

export const HARAKAT_GUIDE: HarakatEntry[] = [
  {
    id: 'fatha',
    mark: 'ـَ',
    sampleWithBa: 'بَ',
    sampleWithKaf: 'كَ',
    sampleWithMim: 'مَ',
    sampleWithSin: 'سَ',
    name: { en: 'Fatḥa', ar: 'فَتْحَة', fr: 'Fatḥa', es: 'Fatḥa' },
    category: 'short-vowel',
    soundHint: { en: 'Short "a" sound (above letter)', ar: 'صوت «أَ» قصير فوق الحرف', fr: 'Son « a » bref (au-dessus)', es: 'Sonido «a» corto (arriba)' },
    exampleWord: 'كَتَبَ',
    exampleTranslit: 'kataba',
    exampleMeaning: { en: 'he wrote', ar: 'كتب', fr: 'il a écrit', es: 'él escribió' },
  },
  {
    id: 'kasra',
    mark: 'ـِ',
    sampleWithBa: 'بِ',
    sampleWithKaf: 'كِ',
    sampleWithMim: 'مِ',
    sampleWithSin: 'سِ',
    name: { en: 'Kasra', ar: 'كَسْرَة', fr: 'Kasra', es: 'Kasra' },
    category: 'short-vowel',
    soundHint: { en: 'Short "i" sound (below letter)', ar: 'صوت «إِ» قصير تحت الحرف', fr: 'Son « i » bref (en dessous)', es: 'Sonido «i» corto (abajo)' },
    exampleWord: 'بِنْتٌ',
    exampleTranslit: 'bintun',
    exampleMeaning: { en: 'girl', ar: 'بنت', fr: 'fille', es: 'niña' },
  },
  {
    id: 'damma',
    mark: 'ـُ',
    sampleWithBa: 'بُ',
    sampleWithKaf: 'كُ',
    sampleWithMim: 'مُ',
    sampleWithSin: 'سُ',
    name: { en: 'Ḍamma', ar: 'ضَمَّة', fr: 'Ḍamma', es: 'Ḍamma' },
    category: 'short-vowel',
    soundHint: { en: 'Short "u" sound (above letter)', ar: 'صوت «أُ» قصير فوق الحرف', fr: 'Son « ou » bref (au-dessus)', es: 'Sonido «u» corto (arriba)' },
    exampleWord: 'كُتُبٌ',
    exampleTranslit: 'kutubun',
    exampleMeaning: { en: 'books', ar: 'كتب (جمع كتاب)', fr: 'livres', es: 'libros' },
  },
  {
    id: 'sukun',
    mark: 'ـْ',
    sampleWithBa: 'بْ',
    sampleWithKaf: 'كْ',
    sampleWithMim: 'مْ',
    sampleWithSin: 'سْ',
    name: { en: 'Sukūn', ar: 'سُكُون', fr: 'Sukūn', es: 'Sukūn' },
    category: 'stop-double',
    soundHint: { en: 'No vowel — crisp consonant stop', ar: 'سكون بلا حركة', fr: 'Absence de voyelle', es: 'Sin vocal (pausa)' },
    exampleWord: 'مَدْرَسَةٌ',
    exampleTranslit: 'madrasatun',
    exampleMeaning: { en: 'school', ar: 'مدرسة', fr: 'école', es: 'escuela' },
  },
  {
    id: 'shadda',
    mark: 'ـّ',
    sampleWithBa: 'بَّ',
    sampleWithKaf: 'كَّ',
    sampleWithMim: 'مَّ',
    sampleWithSin: 'سَّ',
    name: { en: 'Shadda', ar: 'شَدَّة', fr: 'Shadda', es: 'Shadda' },
    category: 'stop-double',
    soundHint: { en: 'Doubles/holds the consonant', ar: 'تشديد الحرف (حرفان متتاليان)', fr: 'Consonne redoublée', es: 'Consonante doble' },
    exampleWord: 'مُعَلِّمٌ',
    exampleTranslit: 'muʿallimun',
    exampleMeaning: { en: 'teacher', ar: 'معلّم', fr: 'enseignant', es: 'profesor' },
  },
  {
    id: 'tanween-fath',
    mark: 'ـً',
    sampleWithBa: 'باً',
    sampleWithKaf: 'كاً',
    sampleWithMim: 'ماً',
    sampleWithSin: 'ساً',
    name: { en: 'Tanwīn Fatḥ', ar: 'تَنْوِين فَتْح', fr: 'Tanwīn fatḥ', es: 'Tanwīn fatḥ' },
    category: 'tanween',
    soundHint: { en: 'Ends with "-an" (indefinite / adverbial)', ar: 'نطق «ـنْ» زائدة مفتوحة آخر الاسم', fr: 'Finale « -an »', es: 'Terminación «-an»' },
    exampleWord: 'شُكْراً',
    exampleTranslit: 'shukran',
    exampleMeaning: { en: 'thank you', ar: 'شكراً', fr: 'merci', es: 'gracias' },
  },
  {
    id: 'tanween-kasr',
    mark: 'ـٍ',
    sampleWithBa: 'بٍ',
    sampleWithKaf: 'كٍ',
    sampleWithMim: 'مٍ',
    sampleWithSin: 'سٍ',
    name: { en: 'Tanwīn Kasr', ar: 'تَنْوِين كَسْر', fr: 'Tanwīn kasr', es: 'Tanwīn kasr' },
    category: 'tanween',
    soundHint: { en: 'Ends with "-in" (indefinite genitive)', ar: 'نطق «ـنْ» زائدة مكسورة آخر الاسم', fr: 'Finale « -in »', es: 'Terminación «-in»' },
    exampleWord: 'بِقَلَمٍ',
    exampleTranslit: 'bi-qalamin',
    exampleMeaning: { en: 'with a pen', ar: 'بقلم', fr: 'avec un stylo', es: 'con un bolígrafo' },
  },
  {
    id: 'tanween-damm',
    mark: 'ـٌ',
    sampleWithBa: 'بٌ',
    sampleWithKaf: 'كٌ',
    sampleWithMim: 'مٌ',
    sampleWithSin: 'سٌ',
    name: { en: 'Tanwīn Ḍamm', ar: 'تَنْوِين ضَمّ', fr: 'Tanwīn ḍamm', es: 'Tanwīn ḍamm' },
    category: 'tanween',
    soundHint: { en: 'Ends with "-un" (indefinite nominative)', ar: 'نطق «ـنْ» زائدة مضمومة آخر الاسم', fr: 'Finale « -un »', es: 'Terminación «-un»' },
    exampleWord: 'كِتَابٌ',
    exampleTranslit: 'kitābun',
    exampleMeaning: { en: 'a book', ar: 'كتاب', fr: 'un livre', es: 'un libro' },
  },
  {
    id: 'long-alif',
    mark: 'ـَا',
    sampleWithBa: 'بَا',
    sampleWithKaf: 'كَا',
    sampleWithMim: 'مَا',
    sampleWithSin: 'سَا',
    name: { en: 'Long ā (Alif)', ar: 'مَدّ الأَلِف', fr: 'Voyelle longue ā', es: 'Vocal larga ā' },
    category: 'long-vowel',
    soundHint: { en: 'Held "ā" (twice as long as fatḥa)', ar: 'مدّ الفتحة بمقدار حركتين', fr: '« ā » allongé', es: '«ā» alargada' },
    exampleWord: 'بَابٌ',
    exampleTranslit: 'bābun',
    exampleMeaning: { en: 'door', ar: 'باب', fr: 'porte', es: 'puerta' },
  },
  {
    id: 'long-waw',
    mark: 'ـُو',
    sampleWithBa: 'بُو',
    sampleWithKaf: 'كُو',
    sampleWithMim: 'مُو',
    sampleWithSin: 'سُو',
    name: { en: 'Long ū (Wāw)', ar: 'مَدّ الْوَاو', fr: 'Voyelle longue ū', es: 'Vocal larga ū' },
    category: 'long-vowel',
    soundHint: { en: 'Held "ū" (twice as long as ḍamma)', ar: 'مدّ الضمة بمقدار حركتين', fr: '« ū » allongé', es: '«ū» alargada' },
    exampleWord: 'نُورٌ',
    exampleTranslit: 'nūrun',
    exampleMeaning: { en: 'light', ar: 'نور', fr: 'lumière', es: 'luz' },
  },
  {
    id: 'long-ya',
    mark: 'ـِي',
    sampleWithBa: 'بِي',
    sampleWithKaf: 'كِي',
    sampleWithMim: 'مِي',
    sampleWithSin: 'سِي',
    name: { en: 'Long ī (Yāʾ)', ar: 'مَدّ الْيَاء', fr: 'Voyelle longue ī', es: 'Vocal larga ī' },
    category: 'long-vowel',
    soundHint: { en: 'Held "ī" (twice as long as kasra)', ar: 'مدّ الكسرة بمقدار حركتين', fr: '« ī » allongé', es: '«ī» alargada' },
    exampleWord: 'كَبِيرٌ',
    exampleTranslit: 'kabīrun',
    exampleMeaning: { en: 'big / large', ar: 'كبير', fr: 'grand', es: 'grande' },
  },
];

export interface HarakatMeaningContrast {
  id: string;
  base: string;
  forms: { word: string; translit: string; meaning: LocalizedText; highlightMark: string }[];
  note: LocalizedText;
}

/**
 * Real Arabic minimal pairs illustrating how vowel marks & shadda change meaning and grammar.
 */
export const HARAKAT_CONTRASTS: HarakatMeaningContrast[] = [
  {
    id: 'ktb',
    base: 'كتب',
    forms: [
      { word: 'كَتَبَ', translit: 'kataba', meaning: { en: 'he wrote (active past)', ar: 'فعل ماضٍ مبني للمعلوم', fr: 'il a écrit', es: 'él escribió' }, highlightMark: 'fatḥa' },
      { word: 'كُتِبَ', translit: 'kutiba', meaning: { en: 'it was written (passive)', ar: 'فعل ماضٍ مبني للمجهول', fr: 'il fut écrit', es: 'fue escrito' }, highlightMark: 'ḍamma + kasra' },
      { word: 'كُتُبٌ', translit: 'kutubun', meaning: { en: 'books (plural noun)', ar: 'جمع كتاب (اسم)', fr: 'livres (pluriel)', es: 'libros (plural)' }, highlightMark: 'ḍamma + tanwīn' },
    ],
    note: {
      en: 'Same three letters (ك-ت-ب), completely different grammatical role and meaning depending solely on harakat.',
      ar: 'نفس الحروف الثلاثة (ك-ت-ب)، وتتغيّر الوظيفة والمعنى تماماً بتغيّر الحركات.',
      fr: 'Mêmes trois consonnes (ك-ت-ب), sens et grammaire différents selon les voyelles.',
      es: 'Las mismas tres letras (ك-ت-ب) cambian totalmente de significado según las vocales.',
    },
  },
  {
    id: 'ilm',
    base: 'علم',
    forms: [
      { word: 'عِلْمٌ', translit: 'ʿilmun', meaning: { en: 'knowledge / science', ar: 'معرفة وعلم', fr: 'science / savoir', es: 'conocimiento / ciencia' }, highlightMark: 'kasra' },
      { word: 'عَلَمٌ', translit: 'ʿalamun', meaning: { en: 'flag / banner', ar: 'راية أو عَلَم', fr: 'drapeau', es: 'bandera' }, highlightMark: 'fatḥa' },
      { word: 'عَلَّمَ', translit: 'ʿallama', meaning: { en: 'he taught (with shadda)', ar: 'فعل ماضٍ بمعنى درّس', fr: 'il a enseigné', es: 'él enseñó' }, highlightMark: 'shadda' },
    ],
    note: {
      en: 'A single vowel shift (kasra vs fatḥa) or shadda turns a noun into a verb or a totally different word.',
      ar: 'تغيير حركة واحدة أو إضافة الشدّة يحوّل الاسم إلى معنى آخر أو إلى فعل.',
      fr: 'Une seule voyelle ou une shadda transforme complètement le mot.',
      es: 'Una sola vocal o una shadda cambia completamente la palabra.',
    },
  },
  {
    id: 'drs',
    base: 'درس',
    forms: [
      { word: 'دَرَسَ', translit: 'darasa', meaning: { en: 'he studied', ar: 'درس (طالب)', fr: 'il a étudié', es: 'él estudió' }, highlightMark: 'fatḥa' },
      { word: 'دَرَّسَ', translit: 'darrasa', meaning: { en: 'he taught (intensive)', ar: 'درّس وعلّم غيره', fr: 'il a enseigné', es: 'él enseñó' }, highlightMark: 'shadda' },
      { word: 'دَرْسٌ', translit: 'darsun', meaning: { en: 'a lesson', ar: 'درسٌ (اسم)', fr: 'une leçon', es: 'una lección' }, highlightMark: 'sukūn' },
    ],
    note: {
      en: 'Notice how doubling the middle letter with shadda changes "study" into "teach".',
      ar: 'تضعيف حرف الراء بالشدّة يحوّل معنى «درس» إلى «درّس» (علّم غيره).',
      fr: 'La shadda sur le ر transforme « étudier » en « enseigner ».',
      es: 'La shadda en la ر transforma «estudiar» en «enseñar».',
    },
  },
];

export const SIMILAR_LETTER_GROUPS: { id: string; letters: string[]; tip: LocalizedText }[] = [
  {
    id: 'b-t-th',
    letters: ['ب', 'ت', 'ث'],
    tip: {
      en: 'Same boat shape — only dots change: 1 below (ب), 2 above (ت), 3 above (ث).',
      ar: 'نفس الشكل الأساسي؛ الفرق في النقاط: نقطة تحت (ب)، نقطتان فوق (ت)، ثلاث فوق (ث).',
      fr: 'Même base — seuls les points changent : 1 en bas (ب), 2 en haut (ت), 3 en haut (ث).',
      es: 'La misma base: 1 punto abajo (ب), 2 arriba (ت), 3 arriba (ث).',
    },
  },
  {
    id: 'j-h-kh',
    letters: ['ج', 'ح', 'خ'],
    tip: {
      en: 'Same curve — 1 dot inside (ج), no dots (ح), 1 dot above (خ).',
      ar: 'نفس الانحناء: نقطة داخل القوس (ج)، بلا نقاط (ح)، نقطة فوق (خ).',
      fr: 'Même courbe : 1 point dedans (ج), sans point (ح), 1 point dessus (خ).',
      es: 'La misma curva: 1 punto dentro (ج), sin puntos (ح), 1 arriba (خ).',
    },
  },
  {
    id: 'd-dh',
    letters: ['د', 'ذ'],
    tip: {
      en: 'Both are non-connecting on the left: plain (د) vs 1 dot above (ذ).',
      ar: 'كلاهما لا يتصل بما بعده: د بلا نقطة، ذ بنقطة فوق.',
      fr: 'Aucune ne se lie à gauche : د sans point, ذ avec 1 point.',
      es: 'Ninguna enlaza a la izquierda: د sin punto, ذ con 1 punto.',
    },
  },
  {
    id: 'r-z',
    letters: ['ر', 'ز'],
    tip: {
      en: 'Both drop below the baseline and do not connect left: plain (ر) vs 1 dot (ز).',
      ar: 'ينزلان تحت السطر ولا يتصلان بما بعدهما: ر، ز بنقطة.',
      fr: 'Descendent sous la ligne sans liaison à gauche : ر et ز.',
      es: 'Bajan de la línea sin enlazar a la izquierda: ر y ز.',
    },
  },
  {
    id: 's-sh',
    letters: ['س', 'ش'],
    tip: {
      en: 'Three teeth — plain (س = s) vs three dots above (ش = sh).',
      ar: 'ثلاث أسنان: س بلا نقاط، ش بثلاث نقاط فوق.',
      fr: 'Trois dents : س sans point, ش avec 3 points.',
      es: 'Tres dientes: س sin puntos, ش con 3 puntos.',
    },
  },
  {
    id: 'a-gh',
    letters: ['ع', 'غ'],
    tip: {
      en: 'Deep throat pair — plain (ع) vs 1 dot above (غ).',
      ar: 'شكل واحد: ع بلا نقطة، غ بنقطة فوق.',
      fr: 'Même forme : ع sans point, غ avec 1 point.',
      es: 'Misma forma: ع sin punto, غ con 1 punto.',
    },
  },
];

export interface LetterFormationGuide {
  direction: 'rtl';
  steps: LocalizedText[];
}

/**
 * Honest step-by-step formation descriptions (no fake stroke-path simulation).
 */
export function getLetterFormationSteps(letter: string): LetterFormationGuide {
  const entry = ARABIC_ALPHABET.find((l) => l.letter === letter);
  const connects = entry?.connectsLeft ?? canConnectLeft(letter);
  return {
    direction: 'rtl',
    steps: [
      {
        en: 'Start from the right side of the baseline and move right-to-left (←).',
        ar: 'ابدأ من جهة اليمين على السطر وتحرك من اليمين إلى اليسار (←).',
        fr: 'Commencez à droite de la ligne et avancez de droite à gauche (←).',
        es: 'Comienza por la derecha sobre la línea y avanza hacia la izquierda (←).',
      },
      {
        en: entry
          ? `Shape the main body of ${entry.name} (${entry.letter}) following its isolated outline.`
          : `Shape the main body of ${letter}.`,
        ar: `ارسم جسم حرف «${letter}» الأساسي بوضوح وتوازن.`,
        fr: `Tracez le corps principal de ${entry?.name ?? letter} (${letter}).`,
        es: `Dibuja el cuerpo principal de ${entry?.name ?? letter} (${letter}).`,
      },
      {
        en: connects
          ? 'Keep a smooth connecting tail on the left so the next letter can join naturally.'
          : 'Stop cleanly on the left — this letter NEVER joins the letter that follows it.',
        ar: connects
          ? 'اترك ذيل وصل ناعم إلى اليسار ليتصل بالحرف التالي.'
          : 'توقّف عند يسار الحرف؛ هذا الحرف لا يتصل أبداً بالحرف الذي بعده.',
        fr: connects
          ? 'Laissez une attache vers la gauche pour lier la lettre suivante.'
          : 'Arrêtez net à gauche : cette lettre ne se lie jamais à la suivante.',
        es: connects
          ? 'Deja un trazo de enlace a la izquierda para unir la siguiente letra.'
          : 'Detente a la izquierda: esta letra nunca se une a la siguiente.',
      },
      {
        en: entry?.articulationTip
          ? `Dots & cue: ${entry.articulationTip}`
          : 'Add any dots above or below after completing the main stroke.',
        ar: 'أضف النقاط (إن وُجدت) فوق الحرف أو تحته بعد إكمال الرسم الأساسي.',
        fr: 'Ajoutez les points au-dessus ou en dessous après le trait principal.',
        es: 'Añade los puntos arriba o abajo después del trazo principal.',
      },
    ],
  };
}

export interface WordBuildChallenge {
  id: string;
  letters: string[];
  joined: string;
  translit: string;
  meaning: LocalizedText;
}

export const WORD_BUILD_CHALLENGES: WordBuildChallenge[] = [
  { id: 'wb-1', letters: ['ب', 'ي', 'ت'], joined: 'بَيْتٌ', translit: 'baytun', meaning: { en: 'house', ar: 'بيت', fr: 'maison', es: 'casa' } },
  { id: 'wb-2', letters: ['ك', 'ت', 'ب'], joined: 'كَتَبَ', translit: 'kataba', meaning: { en: 'he wrote', ar: 'كتب', fr: 'il a écrit', es: 'él escribió' } },
  { id: 'wb-3', letters: ['ق', 'ل', 'م'], joined: 'قَلَمٌ', translit: 'qalamun', meaning: { en: 'pen', ar: 'قلم', fr: 'stylo', es: 'bolígrafo' } },
  { id: 'wb-4', letters: ['د', 'ر', 'س'], joined: 'دَرْسٌ', translit: 'darsun', meaning: { en: 'lesson', ar: 'درس', fr: 'leçon', es: 'lección' } },
  { id: 'wb-5', letters: ['س', 'م', 'ك'], joined: 'سَمَكٌ', translit: 'samakun', meaning: { en: 'fish', ar: 'سمك', fr: 'poisson', es: 'pescado' } },
];
