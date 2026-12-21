import type { LocalizedText } from '../../types';

export type GrammarRole = 'subject' | 'predicate' | 'verb' | 'object' | 'prep' | 'adjective';

export interface RoleSegment {
  text: string;
  role: GrammarRole;
  label: LocalizedText;
}

export interface SentenceStructureExample {
  id: string;
  kind: 'nominal' | 'verbal';
  title: LocalizedText;
  formula: LocalizedText;
  sentence: string;
  translation: LocalizedText;
  segments: RoleSegment[];
  explanation: LocalizedText;
}

export const SENTENCE_STRUCTURES: SentenceStructureExample[] = [
  {
    id: 'nom-1',
    kind: 'nominal',
    title: { en: 'Nominal Sentence (جملة اسمية)', ar: 'الجملة الاسمية', fr: 'Phrase nominale', es: 'Oración nominal' },
    formula: { en: 'Subject (مُبْتَدَأ) + Predicate (خَبَر)', ar: 'مُبْتَدَأ + خَبَر', fr: 'Sujet + Prédicat', es: 'Sujeto + Predicado' },
    sentence: 'الْبَيْتُ كَبِيرٌ',
    translation: { en: 'The house is big.', ar: 'البيت كبير.', fr: 'La maison est grande.', es: 'La casa es grande.' },
    segments: [
      { text: 'الْبَيْتُ', role: 'subject', label: { en: 'Subject (مُبْتَدَأ)', ar: 'مُبْتَدَأ', fr: 'Sujet', es: 'Sujeto' } },
      { text: 'كَبِيرٌ', role: 'predicate', label: { en: 'Predicate (خَبَر)', ar: 'خَبَر', fr: 'Prédicat', es: 'Predicado' } },
    ],
    explanation: {
      en: 'Arabic nominal sentences need NO verb "is/are" in the present tense. A definite noun plus an indefinite adjective forms a complete sentence.',
      ar: 'لا تحتاج الجملة الاسمية العربية إلى فعل كينونة في المضارع؛ يكفي المبتدأ والخبر.',
      fr: 'Pas de verbe « être » au présent : un nom défini suivi d’un adjectif indéfini forme une phrase complète.',
      es: 'En presente no se usa el verbo «ser/estar»: sujeto definido + predicado indefinido forman la oración.',
    },
  },
  {
    id: 'nom-2',
    kind: 'nominal',
    title: { en: 'Nominal with Pronoun', ar: 'جملة اسمية بضمير', fr: 'Phrase nominale avec pronom', es: 'Oración nominal con pronombre' },
    formula: { en: 'Pronoun (مُبْتَدَأ) + Role (خَبَر)', ar: 'ضَمِير + خَبَر', fr: 'Pronom + Attribut', es: 'Pronombre + Predicado' },
    sentence: 'أَنَا طَالِبٌ جَدِيدٌ',
    translation: { en: 'I am a new student.', ar: 'أنا طالب جديد.', fr: 'Je suis un nouvel étudiant.', es: 'Soy un estudiante nuevo.' },
    segments: [
      { text: 'أَنَا', role: 'subject', label: { en: 'Subject (مُبْتَدَأ)', ar: 'مُبْتَدَأ', fr: 'Sujet', es: 'Sujeto' } },
      { text: 'طَالِبٌ', role: 'predicate', label: { en: 'Predicate (خَبَر)', ar: 'خَبَر', fr: 'Prédicat', es: 'Predicado' } },
      { text: 'جَدِيدٌ', role: 'adjective', label: { en: 'Adjective (نَعْت)', ar: 'نَعْت / صِفَة', fr: 'Adjectif', es: 'Adjetivo' } },
    ],
    explanation: {
      en: 'In Arabic, the adjective (نَعْت) follows the noun it describes and matches it in gender and definiteness.',
      ar: 'الصفة تتبع الموصوف في العربية وتطابقه في التذكير والتأنيث والتعريف والتنكير.',
      fr: 'L’adjectif suit le nom et s’accorde en genre et en détermination.',
      es: 'El adjetivo va después del sustantivo y concuerda en género y determinación.',
    },
  },
  {
    id: 'verb-1',
    kind: 'verbal',
    title: { en: 'Verbal Sentence (جملة فعلية)', ar: 'الجملة الفعلية', fr: 'Phrase verbale', es: 'Oración verbal' },
    formula: { en: 'Verb (فِعْل) + Subject (فَاعِل) + Object (مَفْعُول بِه)', ar: 'فِعْل + فَاعِل + مَفْعُول بِه', fr: 'Verbe + Sujet + Objet', es: 'Verbo + Sujeto + Objeto' },
    sentence: 'يَكْتُبُ الطَّالِبُ الدَّرْسَ',
    translation: { en: 'The student writes the lesson.', ar: 'يكتب الطالب الدرس.', fr: 'L’étudiant écrit la leçon.', es: 'El estudiante escribe la lección.' },
    segments: [
      { text: 'يَكْتُبُ', role: 'verb', label: { en: 'Verb (فِعْل)', ar: 'فِعْل', fr: 'Verbe', es: 'Verbo' } },
      { text: 'الطَّالِبُ', role: 'subject', label: { en: 'Subject (فَاعِل)', ar: 'فَاعِل', fr: 'Sujet', es: 'Sujeto' } },
      { text: 'الدَّرْسَ', role: 'object', label: { en: 'Object (مَفْعُول بِه)', ar: 'مَفْعُول بِه', fr: 'Objet', es: 'Objeto' } },
    ],
    explanation: {
      en: 'Classic Arabic verbal sentences start with the verb (VSO order). Notice the subject ends in -u (ḍamma) and the direct object ends in -a (fatḥa).',
      ar: 'تبدأ الجملة الفعلية بالفعل غالباً. الفاعل مرفوع بالضمة والمفعول به منصوب بالفتحة.',
      fr: 'L’ordre classique est Verbe–Sujet–Objet. Le sujet porte -u et l’objet direct -a.',
      es: 'El orden clásico es Verbo–Sujeto–Objeto. El sujeto lleva -u y el objeto directo -a.',
    },
  },
  {
    id: 'verb-2',
    kind: 'verbal',
    title: { en: 'Verbal with Prepositional Phrase', ar: 'جملة فعلية مع جار ومجرور', fr: 'Phrase verbale avec préposition', es: 'Oración verbal con preposición' },
    formula: { en: 'Verb + Subject + Preposition + Place', ar: 'فِعْل + فَاعِل + جَار وَمَجْرُور', fr: 'Verbe + Sujet + Préposition', es: 'Verbo + Sujeto + Preposición' },
    sentence: 'ذَهَبَتْ سَارَةُ إِلَى الْمَدْرَسَةِ',
    translation: { en: 'Sara went to school.', ar: 'ذهبت سارة إلى المدرسة.', fr: 'Sara est allée à l’école.', es: 'Sara fue a la escuela.' },
    segments: [
      { text: 'ذَهَبَتْ', role: 'verb', label: { en: 'Verb (fem. past)', ar: 'فِعْل ماضٍ (مؤنث)', fr: 'Verbe (fém.)', es: 'Verbo (fem.)' } },
      { text: 'سَارَةُ', role: 'subject', label: { en: 'Subject (فَاعِل)', ar: 'فَاعِل', fr: 'Sujet', es: 'Sujeto' } },
      { text: 'إِلَى الْمَدْرَسَةِ', role: 'prep', label: { en: 'To school (جَار وَمَجْرُور)', ar: 'جَار وَمَجْرُور', fr: 'Complément de lieu', es: 'Preposición + lugar' } },
    ],
    explanation: {
      en: 'The feminine past marker ـتْ attaches to the verb for سَارَةُ. After the preposition إِلَى, the noun takes kasra (-i).',
      ar: 'تاء التأنيث الساكنة (ـتْ) تلحق بالفعل الماضي للمؤنث، والاسم بعد «إلى» مجرور بالكسرة.',
      fr: 'La marque ـتْ indique le féminin au passé. Après إِلَى, le nom prend une kasra (-i).',
      es: 'La terminación ـتْ indica femenino en pasado. Tras إِلَى, el sustantivo lleva kasra (-i).',
    },
  },
];

export type PronounId =
  | 'ana'
  | 'nahnu'
  | 'anta'
  | 'anti'
  | 'antuma'
  | 'antum'
  | 'antunna'
  | 'huwa'
  | 'hiya'
  | 'huma'
  | 'hum'
  | 'hunna';

export interface ArabicPronoun {
  id: PronounId;
  arabic: string;
  translit: string;
  person: '1st' | '2nd' | '3rd';
  number: 'singular' | 'dual' | 'plural';
  gender: 'any' | 'masculine' | 'feminine';
  gloss: LocalizedText;
  exampleSentence: string;
  exampleTranslation: LocalizedText;
}

/**
 * Complete set of all 12 standard independent Arabic personal pronouns (الضمائر المنفصلة).
 */
export const ARABIC_PRONOUNS: ArabicPronoun[] = [
  { id: 'ana', arabic: 'أَنَا', translit: 'anā', person: '1st', number: 'singular', gender: 'any', gloss: { en: 'I', ar: 'للمتكلم المفرد', fr: 'je', es: 'yo' }, exampleSentence: 'أَنَا طَالِبٌ.', exampleTranslation: { en: 'I am a student.', ar: 'أنا طالب.', fr: 'Je suis étudiant.', es: 'Soy estudiante.' } },
  { id: 'nahnu', arabic: 'نَحْنُ', translit: 'naḥnu', person: '1st', number: 'plural', gender: 'any', gloss: { en: 'we (dual/plural)', ar: 'للمثنى والجمع المتكلم', fr: 'nous', es: 'nosotros/as' }, exampleSentence: 'نَحْنُ نَدْرُسُ الْعَرَبِيَّةَ.', exampleTranslation: { en: 'We study Arabic.', ar: 'نحن ندرس العربية.', fr: 'Nous étudions l’arabe.', es: 'Estudiamos árabe.' } },
  { id: 'anta', arabic: 'أَنْتَ', translit: 'anta', person: '2nd', number: 'singular', gender: 'masculine', gloss: { en: 'you (m. sg.)', ar: 'مخاطب مفرد مذكر', fr: 'tu (m.)', es: 'tú (m.)' }, exampleSentence: 'أَنْتَ صَدِيقٌ مُخْلِصٌ.', exampleTranslation: { en: 'You are a loyal friend.', ar: 'أنت صديق مخلص.', fr: 'Tu es un ami fidèle.', es: 'Eres un amigo leal.' } },
  { id: 'anti', arabic: 'أَنْتِ', translit: 'anti', person: '2nd', number: 'singular', gender: 'feminine', gloss: { en: 'you (f. sg.)', ar: 'مخاطبة مفرد مؤنث', fr: 'tu (f.)', es: 'tú (f.)' }, exampleSentence: 'أَنْتِ مُعَلِّمَةٌ مَاهِرَةٌ.', exampleTranslation: { en: 'You are a skilled teacher.', ar: 'أنتِ معلمة ماهرة.', fr: 'Tu es une enseignante douée.', es: 'Eres una profesora hábil.' } },
  { id: 'antuma', arabic: 'أَنْتُمَا', translit: 'antumā', person: '2nd', number: 'dual', gender: 'any', gloss: { en: 'you two (dual)', ar: 'مخاطبان مثنى', fr: 'vous deux', es: 'vosotros/as dos' }, exampleSentence: 'أَنْتُمَا تَكْتُبَانِ الدَّرْسَ.', exampleTranslation: { en: 'You two are writing the lesson.', ar: 'أنتما تكتبان الدرس.', fr: 'Vous deux écrivez la leçon.', es: 'Vosotros dos escribís la lección.' } },
  { id: 'antum', arabic: 'أَنْتُمْ', translit: 'antum', person: '2nd', number: 'plural', gender: 'masculine', gloss: { en: 'you all (m. pl.)', ar: 'جمع مذكر مخاطب', fr: 'vous (m. pl.)', es: 'vosotros (m.)' }, exampleSentence: 'أَنْتُمْ طُلَّابٌ مُجْتَهِدُونَ.', exampleTranslation: { en: 'You are hardworking students.', ar: 'أنتم طلاب مجتهدون.', fr: 'Vous êtes des étudiants sérieux.', es: 'Sois estudiantes aplicados.' } },
  { id: 'antunna', arabic: 'أَنْتُنَّ', translit: 'antunna', person: '2nd', number: 'plural', gender: 'feminine', gloss: { en: 'you all (f. pl.)', ar: 'جمع مؤنث مخاطب', fr: 'vous (f. pl.)', es: 'vosotras (f.)' }, exampleSentence: 'أَنْتُنَّ طَالِبَاتٌ ذَكِيَّاتٌ.', exampleTranslation: { en: 'You (f. pl.) are clever students.', ar: 'أنتن طالبات ذكيات.', fr: 'Vous êtes des étudiantes brillantes.', es: 'Sois estudiantes inteligentes.' } },
  { id: 'huwa', arabic: 'هُوَ', translit: 'huwa', person: '3rd', number: 'singular', gender: 'masculine', gloss: { en: 'he / it (m.)', ar: 'غائب مفرد مذكر', fr: 'il', es: 'él' }, exampleSentence: 'هُوَ يَقْرَأُ كِتَاباً.', exampleTranslation: { en: 'He is reading a book.', ar: 'هو يقرأ كتاباً.', fr: 'Il lit un livre.', es: 'Él lee un libro.' } },
  { id: 'hiya', arabic: 'هِيَ', translit: 'hiya', person: '3rd', number: 'singular', gender: 'feminine', gloss: { en: 'she / it (f.)', ar: 'غائبة مفرد مؤنث', fr: 'elle', es: 'ella' }, exampleSentence: 'هِيَ تَسْكُنُ فِي مَدِينَةٍ كَبِيرَةٍ.', exampleTranslation: { en: 'She lives in a big city.', ar: 'هي تسكن في مدينة كبيرة.', fr: 'Elle habite dans une grande ville.', es: 'Ella vive en una ciudad grande.' } },
  { id: 'huma', arabic: 'هُمَا', translit: 'humā', person: '3rd', number: 'dual', gender: 'any', gloss: { en: 'they two (dual)', ar: 'غائبان مثنى', fr: 'ils / elles deux', es: 'ellos/as dos' }, exampleSentence: 'هُمَا يَذْهَبَانِ إِلَى السُّوقِ.', exampleTranslation: { en: 'They two go to the market.', ar: 'هما يذهبان إلى السوق.', fr: 'Ils vont tous deux au marché.', es: 'Ellos dos van al mercado.' } },
  { id: 'hum', arabic: 'هُمْ', translit: 'hum', person: '3rd', number: 'plural', gender: 'masculine', gloss: { en: 'they (m. pl.)', ar: 'جمع مذكر غائب', fr: 'ils', es: 'ellos' }, exampleSentence: 'هُمْ أَصْدِقَاءُ مِنَ الْجَامِعَةِ.', exampleTranslation: { en: 'They are friends from university.', ar: 'هم أصدقاء من الجامعة.', fr: 'Ce sont des amis de l’université.', es: 'Son amigos de la universidad.' } },
  { id: 'hunna', arabic: 'هُنَّ', translit: 'hunna', person: '3rd', number: 'plural', gender: 'feminine', gloss: { en: 'they (f. pl.)', ar: 'جمع مؤنث غائب', fr: 'elles', es: 'ellas' }, exampleSentence: 'هُنَّ يَدْرُسْنَ مَعاً.', exampleTranslation: { en: 'They (f.) study together.', ar: 'هن يدرسن معاً.', fr: 'Elles étudient ensemble.', es: 'Ellas estudian juntas.' } },
];

export type VerbTense = 'past' | 'present' | 'future' | 'imperative';

export interface VerbConjugationSet {
  id: string;
  root: string;
  lemma: string;
  meaning: LocalizedText;
  tenses: Record<VerbTense, Partial<Record<PronounId, string>>>;
}

/**
 * Verified Modern Standard Arabic conjugation tables for core curriculum verbs.
 */
export const VERB_CONJUGATIONS: VerbConjugationSet[] = [
  {
    id: 'v-kataba',
    root: 'ك-ت-ب',
    lemma: 'كَتَبَ / يَكْتُبُ',
    meaning: { en: 'to write', ar: 'الكتابة', fr: 'écrire', es: 'escribir' },
    tenses: {
      past: {
        ana: 'كَتَبْتُ', nahnu: 'كَتَبْنَا',
        anta: 'كَتَبْتَ', anti: 'كَتَبْتِ', antuma: 'كَتَبْتُمَا', antum: 'كَتَبْتُمْ', antunna: 'كَتَبْتُنَّ',
        huwa: 'كَتَبَ', hiya: 'كَتَبَتْ', huma: 'كَتَبَا', hum: 'كَتَبُوا', hunna: 'كَتَبْنَ',
      },
      present: {
        ana: 'أَكْتُبُ', nahnu: 'نَكْتُبُ',
        anta: 'تَكْتُبُ', anti: 'تَكْتُبِينَ', antuma: 'تَكْتُبَانِ', antum: 'تَكْتُبُونَ', antunna: 'تَكْتُبْنَ',
        huwa: 'يَكْتُبُ', hiya: 'تَكْتُبُ', huma: 'يَكْتُبَانِ', hum: 'يَكْتُبُونَ', hunna: 'يَكْتُبْنَ',
      },
      future: {
        ana: 'سَأَكْتُبُ', nahnu: 'سَنَكْتُبُ',
        anta: 'سَتَكْتُبُ', anti: 'سَتَكْتُبِينَ', antuma: 'سَتَكْتُبَانِ', antum: 'سَتَكْتُبُونَ', antunna: 'سَتَكْتُبْنَ',
        huwa: 'سَيَكْتُبُ', hiya: 'سَتَكْتُبُ', huma: 'سَيَكْتُبَانِ', hum: 'سَيَكْتُبُونَ', hunna: 'سَيَكْتُبْنَ',
      },
      imperative: {
        anta: 'اُكْتُبْ', anti: 'اُكْتُبِي', antuma: 'اُكْتُبَا', antum: 'اُكْتُبُوا', antunna: 'اُكْتُبْنَ',
      },
    },
  },
  {
    id: 'v-darasa',
    root: 'د-ر-س',
    lemma: 'دَرَسَ / يَدْرُسُ',
    meaning: { en: 'to study', ar: 'الدراسة', fr: 'étudier', es: 'estudiar' },
    tenses: {
      past: {
        ana: 'دَرَسْتُ', nahnu: 'دَرَسْنَا',
        anta: 'دَرَسْتَ', anti: 'دَرَسْتِ', antuma: 'دَرَسْتُمَا', antum: 'دَرَسْتُمْ', antunna: 'دَرَسْتُنَّ',
        huwa: 'دَرَسَ', hiya: 'دَرَسَتْ', huma: 'دَرَسَا', hum: 'دَرَسُوا', hunna: 'دَرَسْنَ',
      },
      present: {
        ana: 'أَدْرُسُ', nahnu: 'نَدْرُسُ',
        anta: 'تَدْرُسُ', anti: 'تَدْرُسِينَ', antuma: 'تَدْرُسَانِ', antum: 'تَدْرُسُونَ', antunna: 'تَدْرُسْنَ',
        huwa: 'يَدْرُسُ', hiya: 'تَدْرُسُ', huma: 'يَدْرُسَانِ', hum: 'يَدْرُسُونَ', hunna: 'يَدْرُسْنَ',
      },
      future: {
        ana: 'سَأَدْرُسُ', nahnu: 'سَنَدْرُسُ',
        anta: 'سَتَدْرُسُ', anti: 'سَتَدْرُسِينَ', antuma: 'سَتَدْرُسَانِ', antum: 'سَتَدْرُسُونَ', antunna: 'سَتَدْرُسْنَ',
        huwa: 'سَيَدْرُسُ', hiya: 'سَتَدْرُسُ', huma: 'سَيَدْرُسَانِ', hum: 'سَيَدْرُسُونَ', hunna: 'سَيَدْرُسْنَ',
      },
      imperative: {
        anta: 'اُدْرُسْ', anti: 'اُدْرُسِي', antuma: 'اُدْرُسَا', antum: 'اُدْرُسُوا', antunna: 'اُدْرُسْنَ',
      },
    },
  },
  {
    id: 'v-dhahaba',
    root: 'ذ-ه-ب',
    lemma: 'ذَهَبَ / يَذْهَبُ',
    meaning: { en: 'to go', ar: 'الذهاب', fr: 'aller', es: 'ir' },
    tenses: {
      past: {
        ana: 'ذَهَبْتُ', nahnu: 'ذَهَبْنَا',
        anta: 'ذَهَبْتَ', anti: 'ذَهَبْتِ', antuma: 'ذَهَبْتُمَا', antum: 'ذَهَبْتُمْ', antunna: 'ذَهَبْتُنَّ',
        huwa: 'ذَهَبَ', hiya: 'ذَهَبَتْ', huma: 'ذَهَبَا', hum: 'ذَهَبُوا', hunna: 'ذَهَبْنَ',
      },
      present: {
        ana: 'أَذْهَبُ', nahnu: 'نَذْهَبُ',
        anta: 'تَذْهَبُ', anti: 'تَذْهَبِينَ', antuma: 'تَذْهَبَانِ', antum: 'تَذْهَبُونَ', antunna: 'تَذْهَبْنَ',
        huwa: 'يَذْهَبُ', hiya: 'تَذْهَبُ', huma: 'يَذْهَبَانِ', hum: 'يَذْهَبُونَ', hunna: 'يَذْهَبْنَ',
      },
      future: {
        ana: 'سَأَذْهَبُ', nahnu: 'سَنَذْهَبُ',
        anta: 'سَتَذْهَبُ', anti: 'سَتَذْهَبِينَ', antuma: 'سَتَذْهَبَانِ', antum: 'سَتَذْهَبُونَ', antunna: 'سَتَذْهَبْنَ',
        huwa: 'سَيَذْهَبُ', hiya: 'سَتَذْهَبُ', huma: 'سَيَذْهَبَانِ', hum: 'سَيَذْهَبُونَ', hunna: 'سَيَذْهَبْنَ',
      },
      imperative: {
        anta: 'اِذْهَبْ', anti: 'اِذْهَبِي', antuma: 'اِذْهَبَا', antum: 'اِذْهَبُوا', antunna: 'اِذْهَبْنَ',
      },
    },
  },
];

export interface AgreementComparison {
  id: string;
  title: LocalizedText;
  leftLabel: LocalizedText;
  rightLabel: LocalizedText;
  pairs: { left: string; right: string; meaning: LocalizedText }[];
  note: LocalizedText;
}

export const AGREEMENT_COMPARISONS: AgreementComparison[] = [
  {
    id: 'gender-agree',
    title: { en: 'Masculine vs. Feminine Agreement', ar: 'المذكّر والمؤنث والمطابقة', fr: 'Accord masculin / féminin', es: 'Concordancia masculino / femenino' },
    leftLabel: { en: 'Masculine (مذكر)', ar: 'مذكّر', fr: 'Masculin', es: 'Masculino' },
    rightLabel: { en: 'Feminine (مؤنث · ة)', ar: 'مؤنث (ة)', fr: 'Féminin (ة)', es: 'Femenino (ة)' },
    pairs: [
      { left: 'طَالِبٌ جَدِيدٌ', right: 'طَالِبَةٌ جَدِيدَةٌ', meaning: { en: 'a new student', ar: 'طالب/طالبة جديدة', fr: 'un/e nouvel/le étudiant/e', es: 'un/a estudiante nuevo/a' } },
      { left: 'مُعَلِّمٌ مَاهِرٌ', right: 'مُعَلِّمَةٌ مَاهِرَةٌ', meaning: { en: 'a skilled teacher', ar: 'معلم/معلمة ماهرة', fr: 'un/e enseignant/e doué/e', es: 'un/a profesor/a hábil' } },
      { left: 'هٰذَا كِتَابٌ مُفِيدٌ', right: 'هٰذِهِ مَدْرَسَةٌ كَبِيرَةٌ', meaning: { en: 'demonstrative + noun + adj.', ar: 'اسم إشارة + اسم + صفة', fr: 'démonstratif + nom + adj.', es: 'demostrativo + nombre + adj.' } },
    ],
    note: {
      en: 'Add tāʾ marbūṭah (ة) to most nouns and adjectives to form the feminine, and switch هٰذَا (this m.) to هٰذِهِ (this f.).',
      ar: 'نضيف التاء المربوطة (ة) غالباً للمؤنث، ونستخدم «هٰذِهِ» بدل «هٰذَا».',
      fr: 'La tāʾ marbūṭah (ة) marque le féminin, et هٰذَا devient هٰذِهِ.',
      es: 'La tāʾ marbūṭah (ة) forma el femenino, y هٰذَا cambia a هٰذِهِ.',
    },
  },
  {
    id: 'number-agree',
    title: { en: 'Singular, Dual & Plural', ar: 'المفرد والمثنى والجمع', fr: 'Singulier, duel et pluriel', es: 'Singular, dual y plural' },
    leftLabel: { en: 'Singular / Dual', ar: 'مفرد / مثنى', fr: 'Singulier / Duel', es: 'Singular / Dual' },
    rightLabel: { en: 'Plural (جمع)', ar: 'جمع', fr: 'Pluriel', es: 'Plural' },
    pairs: [
      { left: 'كِتَابٌ ← كِتَابَانِ', right: 'كُتُبٌ (هٰذِهِ كُتُبٌ)', meaning: { en: 'book → two books → books', ar: 'كتاب ← كتابان ← كتب', fr: 'livre → deux → livres', es: 'libro → dos → libros' } },
      { left: 'طَالِبٌ ← طَالِبَانِ', right: 'طُلَّابٌ (هٰؤُلَاءِ طُلَّابٌ)', meaning: { en: 'student → two → students', ar: 'طالب ← طالبان ← طلاب', fr: 'étudiant → deux → étudiants', es: 'estudiante → dos → estudiantes' } },
      { left: 'قَلَمٌ ← قَلَمَانِ', right: 'أَقْلَامٌ (هٰذِهِ أَقْلَامٌ)', meaning: { en: 'pen → two pens → pens', ar: 'قلم ← قلمان ← أقلام', fr: 'stylo → deux → stylos', es: 'bolígrafo → dos → bolígrafos' } },
    ],
    note: {
      en: 'Non-human plurals (like كُتُبٌ and أَقْلَامٌ) are treated grammatically as feminine singular — so use هٰذِهِ ("these")!',
      ar: 'جمع غير العاقل يُعامَل معاملة المفرد المؤنث، لذا نقول: «هٰذِهِ كُتُبٌ» وليس «هٰؤُلَاءِ».',
      fr: 'Les pluriels non-humains s’accordent au féminin singulier : on utilise هٰذِهِ.',
      es: 'Los plurales de objetos se tratan como femenino singular: se usa هٰذِهِ.',
    },
  },
];
