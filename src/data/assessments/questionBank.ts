import type {
  AssessmentBlueprint,
  AssessmentDimension,
  AssessmentQuestion,
  LocalizedText,
} from '../../types';

export const ASSESSMENT_DIMENSION_LABELS: Record<AssessmentDimension, LocalizedText> = {
  'script-reading': {
    en: 'Script & Reading',
    fr: 'Écriture et lecture',
    es: 'Escritura y lectura',
    ar: 'الخط والقراءة',
  },
  vocabulary: {
    en: 'Vocabulary',
    fr: 'Vocabulaire',
    es: 'Vocabulario',
    ar: 'المفردات',
  },
  grammar: {
    en: 'Grammar',
    fr: 'Grammaire',
    es: 'Gramática',
    ar: 'القواعد',
  },
  listening: {
    en: 'Listening',
    fr: 'Compréhension orale',
    es: 'Escucha',
    ar: 'الاستماع',
  },
  writing: {
    en: 'Writing & Structure',
    fr: 'Écriture et structure',
    es: 'Escritura y estructura',
    ar: 'الكتابة والتراكيب',
  },
  communication: {
    en: 'Communication',
    fr: 'Communication',
    es: 'Comunicación',
    ar: 'التواصل العملي',
  },
};

export const PLACEMENT_BLUEPRINT: AssessmentBlueprint = {
  id: 'bp-arabic-placement-v1',
  type: 'placement',
  title: {
    en: 'Adaptive Arabic Placement Check',
    fr: 'Test de niveau d’arabe adaptatif',
    es: 'Prueba de nivel adaptativa de árabe',
    ar: 'اختبار تحديد المستوى التكيّفي في العربية',
  },
  description: {
    en: 'Estimates your starting level across script/reading, vocabulary, grammar, listening, writing, and everyday communication.',
    fr: 'Estime votre niveau de départ en lecture, vocabulaire, grammaire, écoute, écriture et communication.',
    es: 'Estima tu nivel inicial en lectura, vocabulario, gramática, escucha, escritura y comunicación.',
    ar: 'يقدّر مستواك المبدئي عبر القراءة والمفردات والقواعد والاستماع والكتابة والتواصل العملي.',
  },
  dimensions: [
    'script-reading',
    'vocabulary',
    'grammar',
    'listening',
    'writing',
    'communication',
  ],
  minQuestions: 10,
  maxQuestions: 18,
  minItemsPerDimensionForEvidence: 2,
  allowSkip: true,
  revealAnswersImmediately: false,
};

const T = (en: string, ar: string, fr?: string, es?: string): LocalizedText => ({
  en,
  ar,
  ...(fr ? { fr } : {}),
  ...(es ? { es } : {}),
});

/**
 * Curated Arabic-only assessment bank (42 items across A0–C2, 6 dimensions, 11 question types).
 * Note: Difficulty values (1.0–7.0) are author-assigned pedagogical estimates aligned to CEFR bands,
 * NOT empirically IRT-calibrated parameters.
 */
export const ASSESSMENT_QUESTION_BANK: AssessmentQuestion[] = [
  // ───────────────────────── SCRIPT & READING (7 items: A0–C2) ─────────────────────────
  {
    id: 'aq-sr-a0-1',
    type: 'image-id',
    level: 'A0',
    difficulty: 1,
    dimension: 'script-reading',
    curriculumSkills: ['script-spelling', 'reading'],
    conceptKey: 'concept:dot-families',
    objectiveIds: ['ar-l1-o2'],
    unitId: 'ar-u1',
    lessonId: 'ar-l1',
    prompt: T(
      'Which Arabic letter represents the "b" sound (one dot below)?',
      'أي حرف عربي يمثل صوت الباء (نقطة واحدة تحت الحرف)؟',
      'Quelle lettre arabe représente le son « b » (un point en dessous) ?',
      '¿Qué letra árabe representa el sonido «b» (un punto debajo)?'
    ),
    imageKey: 'alphabet-desk',
    imageLabel: T('Letter family comparison', 'مقارنة عائلة الحروف'),
    options: [
      { id: 'a', text: 'ت' },
      { id: 'b', text: 'ب' },
      { id: 'c', text: 'ث' },
      { id: 'd', text: 'ن' },
    ],
    correctOptionId: 'b',
    explanation: T(
      'ب (bāʾ) has one dot below the curved boat shape; ت has two above, ث has three above.',
      'حرف الباء (ب) له نقطة واحدة أسفل الشكل المنحني.'
    ),
    estimatedSeconds: 20,
    teacherMeta: { suitableFormats: ['individual', 'group', 'screen-share'], suggestedSeconds: 15 },
  },
  {
    id: 'aq-sr-a0-2',
    type: 'true-false',
    level: 'A0',
    difficulty: 1.5,
    dimension: 'script-reading',
    curriculumSkills: ['script-spelling', 'reading'],
    conceptKey: 'concept:non-connecting-letters',
    objectiveIds: ['ar-l1-o3'],
    unitId: 'ar-u1',
    lessonId: 'ar-l1',
    prompt: T(
      'True or false: In standard Arabic script, the letter د (dāl) connects to the letter that comes AFTER it.',
      'صح أم خطأ: يتصل حرف الدال (د) بالحرف الذي يأتي بعده في الكتابة العربية.'
    ),
    stimulus: 'دَرْسٌ · بَيْتٌ',
    options: [
      { id: 'true', text: 'True / صح' },
      { id: 'false', text: 'False / خطأ' },
    ],
    correctOptionId: 'false',
    explanation: T(
      'د is one of the six non-connecting letters (ا، د، ذ، ر، ز، و) — it connects from the right, never to the left.',
      'الدال من الحروف الستة غير المتصلة بما بعدها (ا، د، ذ، ر، ز، و).'
    ),
    estimatedSeconds: 20,
  },
  {
    id: 'aq-sr-a1-1',
    type: 'multiple-choice',
    level: 'A1',
    difficulty: 2,
    dimension: 'script-reading',
    curriculumSkills: ['script-spelling', 'reading'],
    conceptKey: 'concept:tashkeel',
    objectiveIds: ['ar-l2-o1'],
    unitId: 'ar-u1',
    lessonId: 'ar-l2',
    prompt: T(
      'How is the vocalized syllable كِ pronounced?',
      'كيف يُنطق المقطع المشكول (كِ)؟'
    ),
    stimulus: 'كِ',
    options: [
      { id: 'a', text: 'ka' },
      { id: 'b', text: 'ki' },
      { id: 'c', text: 'ku' },
      { id: 'd', text: 'kā' },
    ],
    correctOptionId: 'b',
    explanation: T(
      'The short diagonal stroke underneath (kasra) gives the short "i" sound: كِ = ki.',
      'الكسرة تحت الحرف تعطي صوت الحركة القصيرة (i): كِ.'
    ),
    estimatedSeconds: 20,
  },
  {
    id: 'aq-sr-a2-1',
    type: 'reading-comprehension',
    level: 'A2',
    difficulty: 3,
    dimension: 'script-reading',
    curriculumSkills: ['reading', 'vocabulary'],
    conceptKey: 'concept:reading-short-routine',
    objectiveIds: ['bk1-l4-o1'],
    unitId: 'bk1-u4',
    lessonId: 'bk1-l4',
    prompt: T(
      'According to the note, what does Sami do BEFORE going to the university?',
      'بحسب النص، ماذا يفعل سامي قبل الذهاب إلى الجامعة؟'
    ),
    contextLines: [
      {
        text: 'يَسْتَيْقِظُ سَامِي فِي السَّاعَةِ السَّابِعَةِ صَبَاحاً، ثُمَّ يَتَنَاوَلُ الْفَطُورَ مَعَ أُسْرَتِهِ، وَبَعْدَ ذٰلِكَ يَذْهَبُ إِلَى الْجَامِعَةِ بِالْحَافِلَةِ.',
      },
    ],
    options: [
      { id: 'a', text: 'He eats breakfast with his family' },
      { id: 'b', text: 'He studies in the library' },
      { id: 'c', text: 'He goes to the café alone' },
      { id: 'd', text: 'He sleeps until noon' },
    ],
    correctOptionId: 'a',
    explanation: T(
      'ثُمَّ يَتَنَاوَلُ الْفَطُورَ مَعَ أُسْرَتِهِ means "then he has breakfast with his family."',
      'النص يذكر أنه يتناول الفطور مع أسرته ثم يذهب إلى الجامعة.'
    ),
    estimatedSeconds: 40,
  },
  {
    id: 'aq-sr-b1-1',
    type: 'reading-comprehension',
    level: 'B1',
    difficulty: 4,
    dimension: 'script-reading',
    curriculumSkills: ['reading', 'vocabulary'],
    conceptKey: 'concept:reading-travel-inference',
    objectiveIds: ['bk1-l13-o1'],
    unitId: 'bk1-u13',
    lessonId: 'bk1-l13',
    prompt: T(
      'Why did Layla arrive late at the airport?',
      'لماذا وصلت ليلى متأخرة إلى المطار؟'
    ),
    contextLines: [
      {
        text: 'بِسَبَبِ الِازْدِحَامِ الشَّدِيدِ فِي الطَّرِيقِ، وَصَلَتْ لَيْلَى إِلَى الْمَطَارِ بَعْدَ إِغْلَاقِ بَوَّابَةِ التَّسْجِيلِ، فَسَاعَدَهَا الْمُوَظَّفُ فِي تَحْوِيلِ حَجْزِهَا إِلَى رِحْلَةِ الْمَسَاءِ.',
      },
    ],
    options: [
      { id: 'a', text: 'Heavy traffic on the road' },
      { id: 'b', text: 'She lost her passport' },
      { id: 'c', text: 'The evening flight was cancelled' },
      { id: 'd', text: 'Bad weather closed the airport' },
    ],
    correctOptionId: 'a',
    explanation: T(
      'بِسَبَبِ الِازْدِحَامِ الشَّدِيدِ فِي الطَّرِيقِ means "because of severe traffic on the road."',
      'العبارة توضح السبب: الازدحام الشديد في الطريق.'
    ),
    estimatedSeconds: 45,
  },
  {
    id: 'aq-sr-b2-1',
    type: 'reading-comprehension',
    level: 'B2',
    difficulty: 5,
    dimension: 'script-reading',
    curriculumSkills: ['reading'],
    conceptKey: 'concept:discourse-argument',
    objectiveIds: [],
    prompt: T(
      'What is the writer’s main conclusion about reading short daily texts?',
      'ما الاستنتاج الرئيس للكاتب حول القراءة اليومية القصيرة؟'
    ),
    contextLines: [
      {
        text: 'رَغْمَ أَنَّ بَعْضَ الْمُتَعَلِّمِينَ يُفَضِّلُونَ قِرَاءَةَ نُصُوصٍ طَوِيلَةٍ مَرَّةً وَاحِدَةً فِي الْأُسْبُوعِ، فَإِنَّ الِاسْتِمْرَارَ عَلَى فَقْرَةٍ قَصِيرَةٍ يَوْمِيّاً يُثْبِتُ الْمُفْرَدَاتِ فِي الذَّاكِرَةِ بِصُورَةٍ أَثْبَتَ وَأَقَلَّ إِجْهَاداً.',
      },
    ],
    options: [
      { id: 'a', text: 'Consistent short daily reading builds stronger retention with less fatigue' },
      { id: 'b', text: 'Long weekly texts are impossible for learners' },
      { id: 'c', text: 'Vocabulary cannot be learned by reading' },
      { id: 'd', text: 'Studying once a month is optimal' },
    ],
    correctOptionId: 'a',
    explanation: T(
      'فَإِنَّ الِاسْتِمْرَارَ عَلَى فَقْرَةٍ قَصِيرَةٍ يَوْمِيّاً يُثْبِتُ الْمُفْرَدَاتِ expresses consistency over occasional cramming.',
      'يؤكد الكاتب أن الاستمرار اليومي القصير أكثر فاعلية في تثبيت المفردات.'
    ),
    estimatedSeconds: 50,
  },
  {
    id: 'aq-sr-c1-1',
    type: 'reading-comprehension',
    level: 'C1',
    difficulty: 6,
    dimension: 'script-reading',
    curriculumSkills: ['reading'],
    conceptKey: 'concept:implied-meaning-c1',
    objectiveIds: [],
    prompt: T(
      'Which phrase best captures the nuanced meaning of لَيْسَ غَرِيباً أَنْ يَتَعَثَّرَ الْمَرْءُ؟',
      'أي خيار يعكس المعنى الدقيق لعبارة «ليس غريباً أن يتعثّر المرء»؟'
    ),
    contextLines: [
      {
        text: 'لَيْسَ غَرِيباً أَنْ يَتَعَثَّرَ الْمَرْءُ فِي بِدَايَةِ الطَّرِيقِ، غَيْرَ أَنَّ الْفَارِقَ الْحَقِيقِيَّ يَكْمُنُ فِي قُدْرَتِهِ عَلَى مُرَاجَعَةِ خُطَاهُ وَمُوَاصَلَةِ الْمَسِيرِ.',
      },
    ],
    options: [
      { id: 'a', text: 'It is natural to stumble at first; progress lies in reflecting and continuing' },
      { id: 'b', text: 'Early mistakes prove someone should stop studying' },
      { id: 'c', text: 'Nobody ever faces difficulty when starting out' },
      { id: 'd', text: 'Success happens solely by luck' },
    ],
    correctOptionId: 'a',
    explanation: T(
      'غَيْرَ أَنَّ ("however") introduces the contrast between natural early setbacks and reflective persistence.',
      'تعبير (غير أن) يبرز المفارقة بين التعثر الطبيعي والقدرة على المواصلة.'
    ),
    estimatedSeconds: 55,
  },

  // ───────────────────────── VOCABULARY (7 items: A0–C2) ─────────────────────────
  {
    id: 'aq-voc-a0-1',
    type: 'word-matching',
    level: 'A0',
    difficulty: 1,
    dimension: 'vocabulary',
    curriculumSkills: ['vocabulary', 'reading'],
    conceptKey: 'concept:greetings-msa',
    objectiveIds: ['ar-l3-o1'],
    unitId: 'ar-u2',
    lessonId: 'ar-l3',
    prompt: T(
      'Match each everyday Arabic word with its meaning.',
      'طابق كل كلمة عربية بمعناها الصحيح.'
    ),
    matchingPairs: [
      { id: 'p1', left: 'مَرْحَباً', right: 'Hello' },
      { id: 'p2', left: 'شُكْراً', right: 'Thank you' },
      { id: 'p3', left: 'بَيْتٌ', right: 'House' },
      { id: 'p4', left: 'كِتَابٌ', right: 'Book' },
    ],
    explanation: T(
      'Core A0 words: مَرْحَباً (hello), شُكْراً (thank you), بَيْتٌ (house), كِتَابٌ (book).',
      'هذه من أكثر الكلمات الأساسية تداولاً في المستوى المبتدئ.'
    ),
    estimatedSeconds: 35,
  },
  {
    id: 'aq-voc-a1-1',
    type: 'multiple-choice',
    level: 'A1',
    difficulty: 2,
    dimension: 'vocabulary',
    curriculumSkills: ['vocabulary', 'reading'],
    conceptKey: 'concept:context-meaning-daily',
    objectiveIds: ['bk1-l5-o1'],
    unitId: 'bk1-u5',
    lessonId: 'bk1-l5',
    prompt: T(
      'In the sentence below, what does الْفَطُورُ mean?',
      'ما معنى كلمة (الفطور) في الجملة التالية؟'
    ),
    stimulus: 'أَتَنَاوَلُ الْفَطُورَ فِي السَّاعَةِ الثَّامِنَةِ صَبَاحاً.',
    options: [
      { id: 'a', text: 'Breakfast' },
      { id: 'b', text: 'Dinner' },
      { id: 'c', text: 'Homework' },
      { id: 'd', text: 'Ticket' },
    ],
    correctOptionId: 'a',
    explanation: T(
      'The time cue صَبَاحاً (in the morning) confirms الْفَطُورُ means breakfast.',
      'وجود كلمة (صباحاً) يؤكد أن المقصود بالفطور وجبة الصباح.'
    ),
    estimatedSeconds: 25,
  },
  {
    id: 'aq-voc-a2-1',
    type: 'fill-blank',
    level: 'A2',
    difficulty: 3,
    dimension: 'vocabulary',
    curriculumSkills: ['vocabulary', 'writing'],
    conceptKey: 'concept:cafe-vocab',
    objectiveIds: ['ar-l5-o1'],
    unitId: 'ar-u4',
    lessonId: 'ar-l5',
    prompt: T(
      'Choose or type the missing Arabic word meaning "water".',
      'أكمل الجملة بالكلمة العربية المناسبة بمعنى (ماء).'
    ),
    blankSentence: 'أُرِيدُ كُوباً مِنَ ___ مِنْ فَضْلِكَ.',
    correctAnswer: 'الماء',
    acceptedAnswers: ['الْمَاءِ', 'الماء', 'ماء', 'مَاءٍ'],
    explanation: T(
      'الْمَاءِ means water (with the definite article الـ).',
      'الكلمة المطلوبة هي (الماء) بمعنى water.'
    ),
    estimatedSeconds: 30,
  },
  {
    id: 'aq-voc-b1-1',
    type: 'multiple-choice',
    level: 'B1',
    difficulty: 4,
    dimension: 'vocabulary',
    curriculumSkills: ['vocabulary'],
    conceptKey: 'concept:adjectives-opposites',
    objectiveIds: ['bk1-l12-o1'],
    unitId: 'bk1-u12',
    lessonId: 'bk1-l12',
    prompt: T(
      'Which word is the OPPOSITE (antonym) of مُزْدَحِمٌ (crowded)?',
      'ما ضد كلمة (مُزْدَحِمٌ)؟'
    ),
    options: [
      { id: 'a', text: 'هَادِئٌ' },
      { id: 'b', text: 'كَبِيرٌ' },
      { id: 'c', text: 'سَرِيعٌ' },
      { id: 'd', text: 'بَعِيدٌ' },
    ],
    correctOptionId: 'a',
    explanation: T(
      'هَادِئٌ (quiet / calm) is the opposite of مُزْدَحِمٌ (crowded).',
      'ضد كلمة مزدحم هو (هادئ).'
    ),
    estimatedSeconds: 25,
  },
  {
    id: 'aq-voc-b2-1',
    type: 'multiple-choice',
    level: 'B2',
    difficulty: 5,
    dimension: 'vocabulary',
    curriculumSkills: ['vocabulary', 'reading'],
    conceptKey: 'concept:b2-register-collocation',
    objectiveIds: [],
    prompt: T(
      'In formal Arabic, which verb collocates best with قَرَاراً (a decision)?',
      'أي فعل يلائم كلمة (قراراً) في العربية الفصيحة المعاصرة؟'
    ),
    stimulus: '___ الْمَجْلِسُ قَرَاراً مُهِمّاً.',
    options: [
      { id: 'a', text: 'اتَّخَذَ' },
      { id: 'b', text: 'شَرِبَ' },
      { id: 'c', text: 'سَكَنَ' },
      { id: 'd', text: 'سَافَرَ' },
    ],
    correctOptionId: 'a',
    explanation: T(
      'اتَّخَذَ قَرَاراً is the standard formal collocation meaning "to make/take a decision."',
      'التلازم اللفظي الصحيح هو (اتخذ قراراً).'
    ),
    estimatedSeconds: 30,
  },
  {
    id: 'aq-voc-c1-1',
    type: 'multiple-choice',
    level: 'C1',
    difficulty: 6,
    dimension: 'vocabulary',
    curriculumSkills: ['vocabulary', 'reading'],
    conceptKey: 'concept:c1-idiomatic-usage',
    objectiveIds: [],
    prompt: T(
      'What does the idiomatic phrase عَلَى مَدَى سَنَوَاتٍ mean in context?',
      'ما معنى التعبير (على مدى سنوات) في السياق؟'
    ),
    stimulus: 'تَطَوَّرَتْ هٰذِهِ الْمَكْتَبَةُ عَلَى مَدَى سَنَوَاتٍ.',
    options: [
      { id: 'a', text: 'Over the course of years' },
      { id: 'b', text: 'In a single afternoon' },
      { id: 'c', text: 'Without any plan' },
      { id: 'd', text: 'Opposite the street' },
    ],
    correctOptionId: 'a',
    explanation: T(
      'عَلَى مَدَى means "over the span/course of."',
      'تعبير (على مدى) يدل على الامتداد الزمني.'
    ),
    estimatedSeconds: 30,
  },
  {
    id: 'aq-voc-c2-1',
    type: 'multiple-choice',
    level: 'C2',
    difficulty: 7,
    dimension: 'vocabulary',
    curriculumSkills: ['vocabulary', 'reading'],
    conceptKey: 'concept:c2-rhetorical-nuance',
    objectiveIds: [],
    prompt: T(
      'Which adjective best expresses "concise yet deeply expressive" in literary Arabic?',
      'أي صفة تعبّر بدقة عن الإيجاز مع عمق المعنى؟'
    ),
    options: [
      { id: 'a', text: 'بَلِيغٌ' },
      { id: 'b', text: 'طَوِيلٌ' },
      { id: 'c', text: 'غَامِضٌ' },
      { id: 'd', text: 'مُكَرَّرٌ' },
    ],
    correctOptionId: 'a',
    explanation: T(
      'بَلِيغٌ (eloquent, incisive) conveys precision and expressive depth.',
      'كلمة (بليغ) تعبّر عن دقة الأسلوب وقوة التأثير مع الإيجاز.'
    ),
    estimatedSeconds: 30,
  },

  // ───────────────────────── GRAMMAR (7 items: A0–C2) ─────────────────────────
  {
    id: 'aq-gr-a0-1',
    type: 'multiple-choice',
    level: 'A0',
    difficulty: 1.2,
    dimension: 'grammar',
    curriculumSkills: ['grammar'],
    conceptKey: 'concept:demonstratives',
    objectiveIds: ['ar-l4-o2'],
    unitId: 'ar-u3',
    lessonId: 'ar-l4',
    prompt: T(
      'Choose the correct demonstrative ("this") for the masculine noun كِتَابٌ (book).',
      'اختر اسم الإشارة الصحيح لكلمة (كِتَابٌ).'
    ),
    options: [
      { id: 'a', text: 'هٰذَا' },
      { id: 'b', text: 'هٰذِهِ' },
      { id: 'c', text: 'الَّتِي' },
    ],
    correctOptionId: 'a',
    explanation: T(
      'Use هٰذَا for singular masculine nouns and هٰذِهِ for singular feminine nouns.',
      'نستخدم (هذا) للمفرد المذكر و(هذه) للمفرد المؤنث.'
    ),
    estimatedSeconds: 20,
  },
  {
    id: 'aq-gr-a1-1',
    type: 'multiple-choice',
    level: 'A1',
    difficulty: 2.2,
    dimension: 'grammar',
    curriculumSkills: ['grammar', 'reading'],
    conceptKey: 'concept:nominal-sentence',
    objectiveIds: ['ar-l4-o1', 'ar-l4-o3'],
    unitId: 'ar-u3',
    lessonId: 'ar-l4',
    prompt: T(
      'Choose the complete nominal sentence meaning "The city is quiet."',
      'اختر الجملة الاسمية الصحيحة بمعنى (المدينة هادئة).'
    ),
    options: [
      { id: 'a', text: 'الْمَدِينَةُ هَادِئٌ' },
      { id: 'b', text: 'الْمَدِينَةُ هَادِئَةٌ' },
      { id: 'c', text: 'الْمَدِينَةُ الْهَادِئَةُ' },
    ],
    correctOptionId: 'b',
    explanation: T(
      'A feminine definite subject (الْمَدِينَةُ) takes a feminine indefinite predicate (هَادِئَةٌ). Option C is a noun phrase ("the quiet city"), not a full sentence.',
      'المبتدأ المؤنث المعرفة يحتاج إلى خبر مؤنث نكرة.'
    ),
    estimatedSeconds: 25,
  },
  {
    id: 'aq-gr-a2-1',
    type: 'multiple-choice',
    level: 'A2',
    difficulty: 3,
    dimension: 'grammar',
    curriculumSkills: ['grammar'],
    conceptKey: 'concept:present-verb-prefixes',
    objectiveIds: ['ar-l5-o2'],
    unitId: 'ar-u4',
    lessonId: 'ar-l5',
    prompt: T(
      'If يَكْتُبُ means "he writes", which form means "I write"?',
      'إذا كان (يَكْتُبُ) يعني هو يكتب، فما الصيغة الصحيحة لمعنى (أنا أكتب)؟'
    ),
    options: [
      { id: 'a', text: 'أَكْتُبُ' },
      { id: 'b', text: 'نَكْتُبُ' },
      { id: 'c', text: 'تَكْتُبُونَ' },
    ],
    correctOptionId: 'a',
    explanation: T(
      'The prefix أَـ marks first-person singular ("I") in the present tense.',
      'حرف المضارعة (أَـ) يدل على المتكلم المفرد.'
    ),
    estimatedSeconds: 25,
  },
  {
    id: 'aq-gr-a2-2',
    type: 'fill-blank',
    level: 'A2',
    difficulty: 3.4,
    dimension: 'grammar',
    curriculumSkills: ['grammar', 'writing'],
    conceptKey: 'concept:future-prefix-sa',
    objectiveIds: ['bk1-l4-o1'],
    unitId: 'bk1-u4',
    lessonId: 'bk1-l4',
    prompt: T(
      'Type the missing verb to express future: "Tomorrow I will read the book."',
      'اكتب الفعل المناسب للمستقبل القريب: (غداً ___ الكتاب).'
    ),
    blankSentence: 'غَداً ___ الْكِتَابَ.',
    correctAnswer: 'سأقرأ',
    acceptedAnswers: ['سَأَقْرَأُ', 'سأقرأ', 'سوف أقرأ', 'سَوْفَ أَقْرَأُ'],
    explanation: T(
      'Attach سَـ (or use سَوْفَ before the verb): سَأَقْرَأُ / سَوْفَ أَقْرَأُ.',
      'نستخدم (سَـ) أو (سوف) قبل المضارع للدلالة على المستقبل.'
    ),
    estimatedSeconds: 35,
  },
  {
    id: 'aq-gr-b1-1',
    type: 'multiple-choice',
    level: 'B1',
    difficulty: 4.2,
    dimension: 'grammar',
    curriculumSkills: ['grammar'],
    conceptKey: 'concept:negated-past-ma',
    objectiveIds: ['bk1-l12-o1'],
    unitId: 'bk1-u12',
    lessonId: 'bk1-l12',
    prompt: T(
      'Which sentence correctly negates the past action "He did not travel"?',
      'أي جملة تنفي الفعل الماضي بشكل صحيح (هو لم يسافر / ما سافر)؟'
    ),
    options: [
      { id: 'a', text: 'مَا سَافَرَ' },
      { id: 'b', text: 'سَ سَافَرَ' },
      { id: 'c', text: 'مِنْ سَافَرَ' },
    ],
    correctOptionId: 'a',
    explanation: T(
      'مَا directly negates a past-tense verb (مَا سَافَرَ = he did not travel).',
      'أداة (ما) تُستخدم لنفي الفعل الماضي مباشرة.'
    ),
    estimatedSeconds: 25,
  },
  {
    id: 'aq-gr-b2-1',
    type: 'multiple-choice',
    level: 'B2',
    difficulty: 5.2,
    dimension: 'grammar',
    curriculumSkills: ['grammar'],
    conceptKey: 'concept:relative-clauses',
    objectiveIds: [],
    prompt: T(
      'Select the relative pronoun matching the feminine plural/non-human plural noun الْكُتُبُ.',
      'اختر الاسم الموصول المناسب لكلمة (الْكُتُبُ).'
    ),
    stimulus: 'هٰذِهِ الْكُتُبُ ___ قَرَأْتُهَا.',
    options: [
      { id: 'a', text: 'الَّتِي' },
      { id: 'b', text: 'الَّذِي' },
      { id: 'c', text: 'الَّذِينَ' },
    ],
    correctOptionId: 'a',
    explanation: T(
      'In Arabic grammar, non-human plurals (like الْكُتُبُ) are treated as feminine singular and take الَّتِي.',
      'جمع غير العاقل يُعامل معاملة المفرد المؤنث، لذا يأخذ (التي).'
    ),
    estimatedSeconds: 30,
  },
  {
    id: 'aq-gr-c1-1',
    type: 'multiple-choice',
    level: 'C1',
    difficulty: 6.2,
    dimension: 'grammar',
    curriculumSkills: ['grammar'],
    conceptKey: 'concept:verb-forms-derived',
    objectiveIds: [],
    prompt: T(
      'How does Form II (عَلَّمَ) relate semantically to Form I (عَلِمَ)?',
      'ما الفرق الدلالي بين الفعل الثلاثي (عَلِمَ) والمزيد بالتضعيف (عَلَّمَ)؟'
    ),
    options: [
      { id: 'a', text: 'عَلَّمَ is causative: "he taught" (caused to know) vs. "he knew"' },
      { id: 'b', text: 'عَلَّمَ always marks the passive voice' },
      { id: 'c', text: 'عَلَّمَ refers exclusively to future time' },
    ],
    correctOptionId: 'a',
    explanation: T(
      'Form II frequently carries a causative or intensive sense: عَلِمَ (to know) → عَلَّمَ (to teach).',
      'الوزن (فَعَّلَ) يفيد كثيراً التعدية أو التكثير: عَلِمَ ← عَلَّمَ.'
    ),
    estimatedSeconds: 35,
  },

  // ───────────────────────── LISTENING (7 items: A0–C1) ─────────────────────────
  {
    id: 'aq-lis-a0-1',
    type: 'listening-comprehension',
    level: 'A0',
    difficulty: 1.1,
    dimension: 'listening',
    curriculumSkills: ['listening', 'vocabulary'],
    conceptKey: 'concept:listen-greeting-a0',
    objectiveIds: ['ar-l3-o1'],
    unitId: 'ar-u2',
    lessonId: 'ar-l3',
    prompt: T(
      'Listen carefully and select the meaning of the phrase.',
      'استمع جيداً واختر معنى العبارة.'
    ),
    audioText: 'صَبَاحُ الْخَيْرِ',
    audioLang: 'ar-SA',
    options: [
      { id: 'a', text: 'Good morning' },
      { id: 'b', text: 'Good night' },
      { id: 'c', text: 'Excuse me' },
      { id: 'd', text: 'Where is the door?' },
    ],
    correctOptionId: 'a',
    explanation: T(
      'صَبَاحُ الْخَيْرِ means "Good morning."',
      'العبارة المسموعة هي: صباح الخير.'
    ),
    estimatedSeconds: 25,
    teacherMeta: { suitableFormats: ['individual', 'group', 'oral-prompt'], oralPromptNote: T('Read aloud once slowly and once naturally.', 'اقرأ العبارة مرة ببطء ومرة بالسرعة الطبيعية.') },
  },
  {
    id: 'aq-lis-a0-2',
    type: 'listening-comprehension',
    level: 'A0',
    difficulty: 1.6,
    dimension: 'listening',
    curriculumSkills: ['listening', 'pronunciation'],
    conceptKey: 'concept:phonetics-short-long',
    objectiveIds: ['ar-l2-o2'],
    unitId: 'ar-u1',
    lessonId: 'ar-l2',
    prompt: T(
      'Listen and identify the word spoken.',
      'استمع وحدّد الكلمة التي سمعتها.'
    ),
    audioText: 'كِتَابٌ',
    audioLang: 'ar-SA',
    options: [
      { id: 'a', text: 'كِتَابٌ (book)' },
      { id: 'b', text: 'بَابٌ (door)' },
      { id: 'c', text: 'بَيْتٌ (house)' },
    ],
    correctOptionId: 'a',
    explanation: T(
      'The audio says كِتَابٌ (kitābun — book).',
      'الكلمة المنطوقة هي: كِتَابٌ.'
    ),
    estimatedSeconds: 25,
  },
  {
    id: 'aq-lis-a1-1',
    type: 'listening-comprehension',
    level: 'A1',
    difficulty: 2.3,
    dimension: 'listening',
    curriculumSkills: ['listening', 'vocabulary'],
    conceptKey: 'concept:listen-numbers-time',
    objectiveIds: ['bk1-l3-o2'],
    unitId: 'bk1-u3',
    lessonId: 'bk1-l3',
    prompt: T(
      'Listen to the sentence. How many rooms are in the apartment?',
      'استمع للجملة: كم غرفة في الشقة؟'
    ),
    audioText: 'فِي الشَّقَّةِ ثَلَاثُ غُرَفٍ.',
    audioLang: 'ar-SA',
    options: [
      { id: 'a', text: '2 rooms' },
      { id: 'b', text: '3 rooms' },
      { id: 'c', text: '5 rooms' },
    ],
    correctOptionId: 'b',
    explanation: T(
      'ثَلَاثُ غُرَفٍ means "three rooms."',
      'الجملة تقول: في الشقة ثلاث غرف.'
    ),
    estimatedSeconds: 30,
  },
  {
    id: 'aq-lis-a2-1',
    type: 'listening-comprehension',
    level: 'A2',
    difficulty: 3.1,
    dimension: 'listening',
    curriculumSkills: ['listening', 'communication-interaction'],
    conceptKey: 'concept:listen-cafe-order',
    objectiveIds: ['ar-l5-o1'],
    unitId: 'ar-u4',
    lessonId: 'ar-l5',
    prompt: T(
      'Listen to the café order. What did the speaker ask for?',
      'استمع للطلب: ماذا طلب المتحدث؟'
    ),
    audioText: 'أُرِيدُ قَهْوَةً سَاخِنَةً وَكُوباً مِنَ الْمَاءِ مِنْ فَضْلِكَ.',
    audioLang: 'ar-SA',
    options: [
      { id: 'a', text: 'Hot coffee and a glass of water' },
      { id: 'b', text: 'Tea and bread' },
      { id: 'c', text: 'Cold juice and cake' },
    ],
    correctOptionId: 'a',
    explanation: T(
      'قَهْوَةً سَاخِنَةً = hot coffee; كُوباً مِنَ الْمَاءِ = a glass of water.',
      'طلب المتحدث قهوة ساخنة وكوباً من الماء.'
    ),
    estimatedSeconds: 35,
  },
  {
    id: 'aq-lis-b1-1',
    type: 'listening-comprehension',
    level: 'B1',
    difficulty: 4.1,
    dimension: 'listening',
    curriculumSkills: ['listening'],
    conceptKey: 'concept:listen-schedule-change',
    objectiveIds: ['bk1-l7-o1'],
    unitId: 'bk1-u7',
    lessonId: 'bk1-l7',
    prompt: T(
      'Listen to the announcement. When does the Arabic class start?',
      'استمع للإعلان: متى يبدأ درس اللغة العربية؟'
    ),
    audioText: 'تَغَيَّرَ مَوْعِدُ الدَّرْسِ، وَسَيَبْدَأُ الْيَوْمَ فِي السَّاعَةِ السَّادِسَةِ مَسَاءً بَدَلاً مِنَ الْخَامِسَةِ.',
    audioLang: 'ar-SA',
    options: [
      { id: 'a', text: '5:00 PM' },
      { id: 'b', text: '6:00 PM' },
      { id: 'c', text: '8:00 AM' },
    ],
    correctOptionId: 'b',
    explanation: T(
      'بَدَلاً مِنَ الْخَامِسَةِ means "instead of five" — the new time is 6:00 PM.',
      'سيبدأ الدرس الساعة السادسة مساءً بدلاً من الخامسة.'
    ),
    estimatedSeconds: 35,
  },
  {
    id: 'aq-lis-b2-1',
    type: 'listening-comprehension',
    level: 'B2',
    difficulty: 5.1,
    dimension: 'listening',
    curriculumSkills: ['listening'],
    conceptKey: 'concept:listen-b2-main-idea',
    objectiveIds: [],
    prompt: T(
      'Listen carefully. What is the speaker recommending?',
      'استمع جيداً: بماذا ينصح المتحدث؟'
    ),
    audioText: 'مِنَ الْأَفْضَلِ أَنْ تَكْتُبَ الْجُمَلَ الْجَدِيدَةَ بِأُسْلُوبِكَ الْخَاصِّ حَتَّى تَبْقَى رَاسِخَةً فِي ذَاكِرَتِكَ.',
    audioLang: 'ar-SA',
    options: [
      { id: 'a', text: 'Writing new sentences in your own words to retain them better' },
      { id: 'b', text: 'Memorizing grammar tables without examples' },
      { id: 'c', text: 'Avoiding speaking practice' },
    ],
    correctOptionId: 'a',
    explanation: T(
      'بِأُسْلُوبِكَ الْخَاصِّ means "in your own style/words."',
      'ينصح المتحدث بكتابة الجمل الجديدة بأسلوبك الخاص لتثبيتها.'
    ),
    estimatedSeconds: 40,
  },
  {
    id: 'aq-lis-c1-1',
    type: 'listening-comprehension',
    level: 'C1',
    difficulty: 6,
    dimension: 'listening',
    curriculumSkills: ['listening'],
    conceptKey: 'concept:listen-c1-nuance',
    objectiveIds: [],
    prompt: T(
      'Listen to the statement. What attitude does the speaker convey?',
      'استمع للعبارة: ما الموقف الذي يعكسه المتحدث؟'
    ),
    audioText: 'لَا يُنْكَرُ أَنَّ الْخُطَّةَ طَمُوحَةٌ، إِلَّا أَنَّ تَنْفِيذَهَا يَحْتَاجُ إِلَى مَزِيدٍ مِنَ التَّحْضِيرِ.',
    audioLang: 'ar-SA',
    options: [
      { id: 'a', text: 'Cautiously supportive — recognizes ambition but urges more preparation' },
      { id: 'b', text: 'Completely dismissive of the plan' },
      { id: 'c', text: 'Indifferent and unconcerned' },
    ],
    correctOptionId: 'a',
    explanation: T(
      'لَا يُنْكَرُ أَنَّ ("it cannot be denied that") paired with إِلَّا أَنَّ ("except that") signals balanced caution.',
      'يقرّ المتحدث بطموح الخطة مع التحفظ والحاجة إلى مزيد من التحضير.'
    ),
    estimatedSeconds: 45,
  },

  // ───────────────────────── WRITING & STRUCTURE (7 items: A0–C2) ─────────────────────────
  {
    id: 'aq-wr-a0-1',
    type: 'sentence-order',
    level: 'A0',
    difficulty: 1.4,
    dimension: 'writing',
    curriculumSkills: ['writing', 'grammar'],
    conceptKey: 'concept:basic-word-order',
    objectiveIds: ['ar-l3-o1'],
    unitId: 'ar-u2',
    lessonId: 'ar-l3',
    prompt: T(
      'Arrange the Arabic words (right to left) to say: "Good morning".',
      'رتّب الكلمات العربية لتكوين عبارة: صباح الخير.'
    ),
    scrambledWords: ['الْخَيْرِ', 'صَبَاحُ'],
    correctOrder: ['صَبَاحُ', 'الْخَيْرِ'],
    explanation: T(
      'In Arabic, "Good morning" is صَبَاحُ الْخَيْرِ.',
      'الترتيب الصحيح هو: صَبَاحُ الْخَيْرِ.'
    ),
    estimatedSeconds: 25,
  },
  {
    id: 'aq-wr-a1-1',
    type: 'sentence-order',
    level: 'A1',
    difficulty: 2.4,
    dimension: 'writing',
    curriculumSkills: ['writing', 'grammar'],
    conceptKey: 'concept:nominal-sentence-order',
    objectiveIds: ['ar-l4-o1'],
    unitId: 'ar-u3',
    lessonId: 'ar-l4',
    prompt: T(
      'Arrange the words to build: "This house is large."',
      'رتّب الكلمات لتكوين جملة: هذا البيت كبير.'
    ),
    scrambledWords: ['كَبِيرٌ', 'هٰذَا', 'الْبَيْتُ'],
    correctOrder: ['هٰذَا', 'الْبَيْتُ', 'كَبِيرٌ'],
    explanation: T(
      'Subject phrase (هٰذَا الْبَيْتُ) comes before the indefinite predicate (كَبِيرٌ).',
      'الترتيب الصحيح: هٰذَا الْبَيْتُ كَبِيرٌ.'
    ),
    estimatedSeconds: 30,
  },
  {
    id: 'aq-wr-a2-1',
    type: 'sentence-construction',
    level: 'A2',
    difficulty: 3.3,
    dimension: 'writing',
    curriculumSkills: ['writing', 'vocabulary'],
    conceptKey: 'concept:write-simple-request',
    objectiveIds: ['ar-l5-o1'],
    unitId: 'ar-u4',
    lessonId: 'ar-l5',
    prompt: T(
      'Write a polite short Arabic sentence asking for coffee (use أريد and قهوة).',
      'اكتب جملة عربية قصيرة ومهذبة تطلب فيها قهوة (استخدم: أريد، قهوة).'
    ),
    correctAnswer: 'أريد قهوة من فضلك',
    acceptedAnswers: [
      'أُرِيدُ قَهْوَةً مِنْ فَضْلِكَ',
      'أريد قهوة من فضلك',
      'أريد قهوة',
      'من فضلك أريد قهوة',
    ],
    requiredKeywords: ['اريد', 'قهوة'],
    explanation: T(
      'A natural polite phrase is أُرِيدُ قَهْوَةً مِنْ فَضْلِكَ ("I would like coffee, please").',
      'مثال طبيعي: أريد قهوة من فضلك.'
    ),
    estimatedSeconds: 45,
  },
  {
    id: 'aq-wr-b1-1',
    type: 'sentence-order',
    level: 'B1',
    difficulty: 4.3,
    dimension: 'writing',
    curriculumSkills: ['writing', 'grammar'],
    conceptKey: 'concept:past-sentence-order',
    objectiveIds: ['bk1-l13-o1'],
    unitId: 'bk1-u13',
    lessonId: 'bk1-l13',
    prompt: T(
      'Arrange the words into a coherent Arabic sentence: "Yesterday I traveled to Cairo."',
      'رتّب الكلمات لتكوين جملة سليمة: سافرت إلى القاهرة أمس.'
    ),
    scrambledWords: ['أَمْسِ', 'الْقَاهِرَةِ', 'سَافَرْتُ', 'إِلَى'],
    correctOrder: ['سَافَرْتُ', 'إِلَى', 'الْقَاهِرَةِ', 'أَمْسِ'],
    explanation: T(
      'Standard Arabic verbal order places the verb first (سَافَرْتُ), then prepositional destination (إِلَى الْقَاهِرَةِ), then time (أَمْسِ).',
      'الترتيب الفصيح: سَافَرْتُ إِلَى الْقَاهِرَةِ أَمْسِ.'
    ),
    estimatedSeconds: 40,
  },
  {
    id: 'aq-wr-b2-1',
    type: 'short-written',
    level: 'B2',
    difficulty: 5.3,
    dimension: 'writing',
    curriculumSkills: ['writing', 'grammar'],
    conceptKey: 'concept:b2-opinion-connector',
    objectiveIds: [],
    prompt: T(
      'Write 1–2 Arabic sentences explaining why learning Arabic is useful for you (try using لأن because).',
      'اكتب جملة أو جملتين بالعربية توضح فيها سبب تعلمك اللغة العربية (استخدم: لأن).'
    ),
    requiredKeywords: ['لان', 'العربية'],
    explanation: T(
      'Rule-based check looks for coherent Arabic words including reason connector لِأَنَّ and الْعَرَبِيَّة; detailed style review would require a teacher or optional AI feedback.',
      'يُقاس الرد مبدئياً بوجود أداة التعليل (لأن) وكلمة (العربية)، والتقييم الأسلوبي التفصيلي يحتاج إلى مراجعة معلم.'
    ),
    estimatedSeconds: 60,
  },
  {
    id: 'aq-wr-c1-1',
    type: 'fill-blank',
    level: 'C1',
    difficulty: 6.1,
    dimension: 'writing',
    curriculumSkills: ['writing', 'grammar'],
    conceptKey: 'concept:c1-formal-connector',
    objectiveIds: [],
    prompt: T(
      'Fill in the formal discourse connector meaning "nevertheless / however" (غَيْرَ أَنَّ / مَعَ ذٰلِكَ).',
      'أكمل الجملة بأداة ربط رسمية تفيد الاستدراك (غير أن / مع ذلك).'
    ),
    blankSentence: 'كَانَ الْجَوُّ مَاطِراً، ___ الْحُضُورُ كَانَ كَبِيراً.',
    correctAnswer: 'مع ذلك',
    acceptedAnswers: ['مَعَ ذٰلِكَ', 'مع ذلك', 'غير أن', 'غَيْرَ أَنَّ', 'إلا أن', 'إِلَّا أَنَّ', 'لكن'],
    explanation: T(
      'Formal contrast connectors include مَعَ ذٰلِكَ، غَيْرَ أَنَّ، and إِلَّا أَنَّ.',
      'من أدوات الاستدراك الفصيحة: مع ذلك / غير أن / إلا أن.'
    ),
    estimatedSeconds: 35,
  },
  {
    id: 'aq-wr-c2-1',
    type: 'short-written',
    level: 'C2',
    difficulty: 7,
    dimension: 'writing',
    curriculumSkills: ['writing'],
    conceptKey: 'concept:c2-synthesis',
    objectiveIds: [],
    prompt: T(
      'Write a concise formal Arabic sentence recommending balanced daily study (include التوازن or الاستمرار).',
      'اكتب جملة فصيحة موجزة توصي فيها بالتوازن أو الاستمرار في الدراسة اليومية.'
    ),
    requiredKeywords: ['الاستمرار'],
    explanation: T(
      'Note: Open-ended C2 writing cannot be fully evaluated offline; this item provides a preliminary indicator only.',
      'ملاحظة: لا يمكن تقييم الكتابة الإبداعية لمستوى C2 آلياً بشكل كامل دون مراجعة معلم.'
    ),
    estimatedSeconds: 70,
  },

  // ───────────────────────── COMMUNICATION (7 items: A0–C1) ─────────────────────────
  {
    id: 'aq-com-a0-1',
    type: 'contextual-dialogue',
    level: 'A0',
    difficulty: 1.2,
    dimension: 'communication',
    curriculumSkills: ['communication-interaction', 'speaking'],
    conceptKey: 'concept:reply-how-are-you',
    objectiveIds: ['ar-l3-o2'],
    unitId: 'ar-u2',
    lessonId: 'ar-l3',
    prompt: T(
      'Choose the most natural polite reply.',
      'اختر الرد الطبيعي والأكثر تهذيباً.'
    ),
    contextLines: [
      { speaker: 'Tariq', text: 'مَرْحَباً، كَيْفَ حَالُكَ؟', translation: T('Hello, how are you?', 'مرحباً، كيف حالك؟') },
    ],
    options: [
      { id: 'a', text: 'أَنَا بِخَيْرٍ، شُكْراً.' },
      { id: 'b', text: 'إِلَى اللِّقَاءِ.' },
      { id: 'c', text: 'صَبَاحُ الْخَيْرِ.' },
    ],
    correctOptionId: 'a',
    explanation: T(
      'أَنَا بِخَيْرٍ، شُكْراً ("I am well, thank you") directly answers "How are you?".',
      'الرد المناسب على السؤال عن الحال هو: أنا بخير، شكراً.'
    ),
    estimatedSeconds: 20,
    teacherMeta: { suitableFormats: ['individual', 'pair', 'group'], rolePlaySetup: T('Swap roles and greet a partner.', 'تبادلا الأدوار لتحية الزميل.') },
  },
  {
    id: 'aq-com-a1-1',
    type: 'contextual-dialogue',
    level: 'A1',
    difficulty: 2.1,
    dimension: 'communication',
    curriculumSkills: ['communication-interaction', 'vocabulary'],
    conceptKey: 'concept:introducing-self',
    objectiveIds: ['bk1-l1-o1'],
    unitId: 'bk1-u1',
    lessonId: 'bk1-l1',
    prompt: T(
      'Someone asks where you are from. Choose the accurate answer.',
      'سألك شخص عن بلدك. اختر الإجابة الصحيحة.'
    ),
    contextLines: [
      { speaker: 'Omar', text: 'مِنْ أَيْنَ أَنْتَ؟', translation: T('Where are you from?', 'من أين أنت؟') },
    ],
    options: [
      { id: 'a', text: 'أَنَا مِنَ الْمَغْرِبِ.' },
      { id: 'b', text: 'اسْمِي عُمَرُ.' },
      { id: 'c', text: 'السَّاعَةُ الثَّالِثَةُ.' },
    ],
    correctOptionId: 'a',
    explanation: T(
      'مِنْ أَيْنَ أَنْتَ asks for origin/country, answered with أَنَا مِنْ ...',
      'السؤال (من أين أنت؟) يُجاب عنه بـ (أنا من ...).'
    ),
    estimatedSeconds: 25,
  },
  {
    id: 'aq-com-a2-1',
    type: 'contextual-dialogue',
    level: 'A2',
    difficulty: 3.2,
    dimension: 'communication',
    curriculumSkills: ['communication-interaction', 'vocabulary'],
    conceptKey: 'concept:shopping-price',
    objectiveIds: ['bk1-l9-o1'],
    unitId: 'bk1-u9',
    lessonId: 'bk1-l9',
    prompt: T(
      'At a bookstore, how do you politely ask for the price of a book?',
      'في المكتبة، كيف تسأل بأدب عن سعر الكتاب؟'
    ),
    options: [
      { id: 'a', text: 'بِكَمْ هٰذَا الْكِتَابُ مِنْ فَضْلِكَ؟' },
      { id: 'b', text: 'أَيْنَ تَنَامُ الْيَوْمَ؟' },
      { id: 'c', text: 'هٰذَا الطَّعَامُ بَارِدٌ.' },
    ],
    correctOptionId: 'a',
    explanation: T(
      'بِكَمْ ...؟ asks "How much does ... cost?"',
      'نستخدم (بكم...؟) للسؤال عن السعر.'
    ),
    estimatedSeconds: 25,
  },
  {
    id: 'aq-com-a2-2',
    type: 'contextual-dialogue',
    level: 'A2',
    difficulty: 3.5,
    dimension: 'communication',
    curriculumSkills: ['communication-interaction'],
    conceptKey: 'concept:directions-asking',
    objectiveIds: ['bk1-l13-o1'],
    unitId: 'bk1-u13',
    lessonId: 'bk1-l13',
    prompt: T(
      'Which phrase asks politely for directions to the station?',
      'أي عبارة تسأل بأدب عن الطريق إلى المحطة؟'
    ),
    options: [
      { id: 'a', text: 'عَفْواً، أَيْنَ تَقَعُ الْمَحَطَّةُ؟' },
      { id: 'b', text: 'أُرِيدُ شَاياً بِاللَّيْمُونِ.' },
      { id: 'c', text: 'مَا لَوْنُ قَمِيصِكَ؟' },
    ],
    correctOptionId: 'a',
    explanation: T(
      'عَفْواً (excuse me) + أَيْنَ تَقَعُ ...؟ (where is ... located?) is polite and natural.',
      'عبارة (عفواً، أين تقع المحطة؟) مهذبة وواضحة.'
    ),
    estimatedSeconds: 25,
  },
  {
    id: 'aq-com-b1-1',
    type: 'contextual-dialogue',
    level: 'B1',
    difficulty: 4.4,
    dimension: 'communication',
    curriculumSkills: ['communication-interaction', 'reading'],
    conceptKey: 'concept:formal-vs-informal-register',
    objectiveIds: ['bk1-l7-o1'],
    unitId: 'bk1-u7',
    lessonId: 'bk1-l7',
    prompt: T(
      'Choose the most appropriate message to confirm a class time with a teacher.',
      'اختر الرسالة الأنسب لتأكيد موعد الحصة مع الأستاذ.'
    ),
    options: [
      { id: 'a', text: 'أُسْتَاذِي الْكَرِيمَ، أَرْجُو تَأْكِيدَ مَوْعِدِ الدَّرْسِ يَوْمَ الْأَرْبِعَاءِ.' },
      { id: 'b', text: 'هَيْ! مَتَى الدَّرْسُ؟' },
      { id: 'c', text: 'لَا أُرِيدُ النَّوْمَ.' },
    ],
    correctOptionId: 'a',
    explanation: T(
      'Addressing a teacher in formal MSA uses respectful openers such as أُسْتَاذِي الْكَرِيمَ and أَرْجُو.',
      'الخطاب الرسمي مع المعلم يستخدم عبارات التقدير مثل (أستاذي الكريم، أرجو...).'
    ),
    estimatedSeconds: 30,
  },
  {
    id: 'aq-com-b2-1',
    type: 'contextual-dialogue',
    level: 'B2',
    difficulty: 5.4,
    dimension: 'communication',
    curriculumSkills: ['communication-interaction'],
    conceptKey: 'concept:polite-disagreement',
    objectiveIds: [],
    prompt: T(
      'In a discussion, which phrase politely introduces a differing viewpoint?',
      'في نقاش، أي عبارة تقدّم وجهة نظر مخالفة بأدب؟'
    ),
    options: [
      { id: 'a', text: 'أُقَدِّرُ رَأْيَكَ، غَيْرَ أَنَّنِي أَرَى أَنَّ هُنَاكَ زَاوِيَةً أُخْرَى.' },
      { id: 'b', text: 'كَلَامُكَ غَلَطٌ تَمَاماً!' },
      { id: 'c', text: 'صَبَاحُ النُّورِ.' },
    ],
    correctOptionId: 'a',
    explanation: T(
      'أُقَدِّرُ رَأْيَكَ، غَيْرَ أَنَّنِي أَرَى ("I appreciate your view, however I see...") maintains constructive tone.',
      'العبارة تحترم رأي الطرف الآخر ثم تعرض الرأي المقابل بلباقة.'
    ),
    estimatedSeconds: 35,
  },
  {
    id: 'aq-com-c1-1',
    type: 'contextual-dialogue',
    level: 'C1',
    difficulty: 6.3,
    dimension: 'communication',
    curriculumSkills: ['communication-interaction'],
    conceptKey: 'concept:c1-diplomatic-clarification',
    objectiveIds: [],
    prompt: T(
      'Which response diplomatically asks someone to clarify a complex proposal?',
      'أي رد يطلب بأسلوب مهني توضيح اقتراح معقّد؟'
    ),
    options: [
      { id: 'a', text: 'هَلْ يُمْكِنُكَ تَوْضِيحُ هٰذِهِ النُّقْطَةِ بِمِثَالٍ عَمَلِيٍّ حَتَّى تَتَّضِحَ الصُّورَةُ؟' },
      { id: 'b', text: 'مَا فَهِمْتُ شَيْئاً.' },
      { id: 'c', text: 'لَا أَهْتَمُّ بِذٰلِكَ.' },
    ],
    correctOptionId: 'a',
    explanation: T(
      'Professional Arabic frames clarification as a shared goal (حَتَّى تَتَّضِحَ الصُّورَةُ).',
      'صيغة (هل يمكنك توضيح... حتى تتضح الصورة) مهنية ولطيفة.'
    ),
    estimatedSeconds: 35,
  },
];
