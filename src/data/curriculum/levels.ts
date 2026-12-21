import type { LevelCode, LevelDefinition } from '../../types';

/**
 * Arabic-adapted CEFR progression from Pre-A1 (A0) to Mastery (C2).
 * Levels A0–B1 contain active curriculum units; B2–C2 are transparently marked
 * as `planned` rather than populated with shallow placeholder lessons.
 */
export const ARABIC_LEVEL_ORDER: readonly LevelCode[] = [
  'A0',
  'A1',
  'A2',
  'B1',
  'B2',
  'C1',
  'C2',
];

export const ARABIC_LEVELS: LevelDefinition[] = [
  {
    code: 'A0',
    order: 0,
    cefrLabel: 'Pre-A1 / A0',
    title: {
      en: 'Absolute Beginner — Script & First Words',
      fr: 'Débutant absolu — Écriture et premiers mots',
      es: 'Principiante absoluto — Escritura y primeras palabras',
      ar: 'المبتدئ التأسيسي — الخط والكلمات الأولى',
    },
    description: {
      en: 'Build comfort with the right-to-left Arabic alphabet, joining shapes, short vowels (tashkīl), and essential polite greetings.',
      fr: 'Familiarisez-vous avec l’alphabet arabe de droite à gauche, les formes liées, les voyelles courtes (tashkīl) et les salutations de base.',
      es: 'Domina el alfabeto árabe de derecha a izquierda, la unión de letras, las vocales cortas (tashkīl) y los saludos esenciales.',
      ar: 'تأسيس مريح في الحروف العربية من اليمين إلى اليسار وأشكال اتصالها والحركات القصيرة والتحيات الأساسية.',
    },
    arabicFocus: [
      { en: '28 Arabic letters & four contextual forms', ar: 'الحروف الـ ٢٨ وأشكالها الأربعة حسب الموقع' },
      { en: 'Short vowels (fatḥa, kasra, ḍamma), sukūn, shadda', ar: 'الحركات القصيرة والسكون والشدة' },
      { en: 'Greetings, names, family & numbers 1–10', ar: 'التحيات والتعارف والأسرة والأعداد ١–١٠' },
    ],
    canDoDescriptors: [
      { en: 'Recognize all 28 Arabic letters and distinguish non-connecting letters.', ar: 'التعرف على جميع الحروف العربية الـ ٢٨ وتمييز الحروف غير المتصلة.' },
      { en: 'Read and pronounce short vocalized syllables and familiar everyday words.', ar: 'قراءة ونطق المقاطع والكلمات القصيرة المشكولة.' },
      { en: 'Greet someone, state your name, and ask how they are politely.', ar: 'إلقاء التحية وذكر الاسم والسؤال عن الحال بأدب.' },
    ],
    lifecycleStatus: 'partial',
    unitIds: ['ar-u1', 'ar-u2', 'bk1-u1', 'bk1-u2'],
  },
  {
    code: 'A1',
    order: 1,
    cefrLabel: 'A1',
    title: {
      en: 'Beginner — Sentences & Daily Life',
      fr: 'Débutant — Phrases et vie quotidienne',
      es: 'Principiante — Frases y vida cotidiana',
      ar: 'المبتدئ — الجمل والحياة اليومية',
    },
    description: {
      en: 'Form clear nominal sentences, express gender agreement, ask basic questions, and talk about home, food, routines, prayer, and study.',
      fr: 'Construisez des phrases nominales claires, accordez le genre et parlez de la maison, des repas, de la routine et des études.',
      es: 'Forma oraciones nominales claras, aplica concordancia de género y habla de la casa, la comida, la rutina y los estudios.',
      ar: 'تكوين الجمل الاسمية، ومطابقة التذكير والتأنيث، والحديث عن السكن والروتين والطعام والصلاة والدراسة.',
    },
    arabicFocus: [
      { en: 'Definite article (الـ), tāʾ marbūṭa (ة), and nominal sentences', ar: 'أداة التعريف والتاء المربوطة والجملة الاسمية' },
      { en: 'Basic pronouns, demonstratives (هٰذَا / هٰذِهِ), and simple questions', ar: 'الضمائر وأسماء الإشارة وأدوات الاستفهام' },
      { en: 'Common everyday nouns, adjectives, imperatives, and verb triplets', ar: 'الأسماء والصفات اليومية وفعل الأمر وتصريف الأفعال' },
    ],
    canDoDescriptors: [
      { en: 'Build simple nominal sentences describing people, rooms, and objects.', ar: 'بناء جمل اسمية بسيطة لوصف الأشخاص والأماكن والأشياء.' },
      { en: 'Understand short dialogues about housing, meals, and daily schedules.', ar: 'فهم حوارات قصيرة حول السكن والوجبات والجدول اليومي.' },
      { en: 'Ask and answer basic questions about quantity, location, and routine.', ar: 'طرح أسئلة بسيطة عن العدد والمكان والروتين والإجابة عنها.' },
    ],
    lifecycleStatus: 'partial',
    unitIds: ['ar-u3', 'bk1-u3', 'bk1-u4', 'bk1-u5', 'bk1-u6', 'bk1-u7'],
  },
  {
    code: 'A2',
    order: 2,
    cefrLabel: 'A2',
    title: {
      en: 'Elementary — Everyday Situations',
      fr: 'Élémentaire — Situations quotidiennes',
      es: 'Elemental — Situaciones cotidianas',
      ar: 'الأساسي — المواقف اليومية',
    },
    description: {
      en: 'Navigate practical situations including cafés, work, shopping, weather, and travel between cities using present verbs, iḍāfa, and time expressions.',
      fr: 'Évoluez dans des situations pratiques (café, travail, achats, météo, déplacements) avec le présent, l’iḍāfa et les expressions temporelles.',
      es: 'Desenvuélvete en situaciones prácticas (café, trabajo, compras, clima y viajes) con verbos en presente, iḍāfa y expresiones de tiempo.',
      ar: 'التواصل في المواقف اليومية مثل المقهى والعمل والتسوق والطقس والتنقل بين المدن باستخدام المضارع والإضافة.',
    },
    arabicFocus: [
      { en: 'Present-tense prefixes (أَـ / يَـ / تَـ) and practical café/work phrases', ar: 'حروف المضارعة وعبارات المقهى والعمل' },
      { en: 'Iḍāfa (possessive construct), prepositions of place, and hours 1–12', ar: 'الإضافة وظروف المكان والتعبير عن الساعة' },
      { en: 'Numbers 3–10 agreement, tens 20–80, and masculine/feminine colors', ar: 'العدد والمعدود ٣–١٠ والعقود والألوان' },
    ],
    canDoDescriptors: [
      { en: 'Order food and drinks politely and ask about prices and quantities.', ar: 'طلب الطعام والشراب بأدب والسؤال عن الأسعار والكميات.' },
      { en: 'Describe weather, seasons, colors, and simple comparisons between places.', ar: 'وصف الطقس والفصول والألوان والمقارنة البسيطة بين الأماكن.' },
      { en: 'Use common prepositions and iḍāfa phrases in short written messages.', ar: 'استخدام ظروف المكان والإضافة في رسائل قصيرة.' },
    ],
    lifecycleStatus: 'partial',
    unitIds: ['ar-u4', 'bk1-u8', 'bk1-u9', 'bk1-u10', 'bk1-u11'],
  },
  {
    code: 'B1',
    order: 3,
    cefrLabel: 'B1',
    title: {
      en: 'Intermediate — Connected Language & Stories',
      fr: 'Intermédiaire — Discours suivi et récits',
      es: 'Intermedio — Lenguaje conectado y relatos',
      ar: 'المتوسط — التعبير المترابط والقصص',
    },
    description: {
      en: 'Discuss hobbies, travel, Hajj & Umrah, health checkups, and holidays using dual forms, negated past verbs, larger numbers, and sun/moon letters.',
      fr: 'Parlez de loisirs, voyages, santé et fêtes avec le duel, la négation au passé, les grands nombres et les lettres solaires/lunaires.',
      es: 'Habla de aficiones, viajes, salud y fiestas usando el dual, la negación en pasado, números grandes y letras solares/lunares.',
      ar: 'مناقشة الهوايات والسفر والصحة والإجازات مع المثنى والنفي بـ (ما) والأعداد الكبيرة والحروف الشمسية والقمرية.',
    },
    arabicFocus: [
      { en: 'Dual forms (-انِ / -يْنِ), negated past (مَا), and adjective opposites', ar: 'المثنى (رفعاً ونصباً) والنفي بـ (ما) والأضداد' },
      { en: 'Travel, clinic, cultural, and Hijri calendar expressions', ar: 'مفردات السفر والصحة والثقافة والتقويم الهجري' },
      { en: 'Sun/Moon letter assimilation and short-vs-long vowel contrasts', ar: 'اللام الشمسية والقمرية ومقابلة الحركات القصيرة بالطويلة' },
    ],
    canDoDescriptors: [
      { en: 'Narrate past trips, weekend plans, and basic health visits clearly.', ar: 'سرد رحلات سابقة وخطط الإجازة ووصف الأعراض الصحية.' },
      { en: 'Read short structured passages and understand main ideas and details.', ar: 'قراءة نصوص قصيرة منظمة وفهم الأفكار الرئيسة والتفاصيل.' },
      { en: 'Participate in familiar everyday exchanges with appropriate register.', ar: 'المشاركة في حوارات يومية مألوفة بأسلوب مناسب.' },
    ],
    lifecycleStatus: 'partial',
    unitIds: ['bk1-u12', 'bk1-u13', 'bk1-u14', 'bk1-u15', 'bk1-u16'],
  },
  {
    code: 'B2',
    order: 4,
    cefrLabel: 'B2',
    title: {
      en: 'Upper Intermediate — Nuance & Argument',
      fr: 'Intermédiaire avancé — Nuances et argumentation',
      es: 'Intermedio alto — Matices y argumentación',
      ar: 'فوق المتوسط — الفروق الدقيقة والحجاج',
    },
    description: {
      en: 'Engage with longer articles, abstract topics, structured arguments, and differences between formal MSA and everyday informal registers.',
      fr: 'Abordez des textes plus longs, des sujets abstraits, des arguments structurés et les registres formel/informel.',
      es: 'Aborda textos más largos, temas abstractos, argumentos estructurados y registros formales e informales.',
      ar: 'قراءة نصوص أطول ومناقشة موضوعات مجردة وتقديم حجج منظمة والتمييز بين الفصحى والأساليب غير الرسمية.',
    },
    arabicFocus: [
      { en: 'Relative clauses (الَّذِي / الَّتِي) and discourse connectors', ar: 'الأسماء الموصولة وأدوات الربط النصي' },
      { en: 'Verb forms II–X and passive voice recognition', ar: 'الأفعال المزيدة (الأوزان) والمبني للمجهول' },
      { en: 'Formal vs. informal register switching in authentic exchanges', ar: 'التمييز بين الأسلوب الرسمي وغير الرسمي في الحوارات الحقيقية' },
    ],
    canDoDescriptors: [
      { en: 'Follow extended discussions and identify arguments and counter-arguments.', ar: 'متابعة نقاشات مطولة وتحديد الحجج والآراء المقابلة.' },
      { en: 'Write organized opinion paragraphs using accurate connectors.', ar: 'كتابة فقرات رأي منظمة باستخدام أدوات ربط دقيقة.' },
    ],
    lifecycleStatus: 'planned',
    unitIds: [],
    estimatedHoursNote: {
      en: 'Planned curriculum phase — no empty placeholder lessons published yet.',
      fr: 'Niveau planifié — aucune leçon factice n’est publiée pour le moment.',
      es: 'Nivel planificado — aún no se publican lecciones vacías.',
      ar: 'مرحلة مخطط لها — لا تُعرض دروس فارغة كدروس مكتملة.',
    },
  },
  {
    code: 'C1',
    order: 5,
    cefrLabel: 'C1',
    title: {
      en: 'Advanced — Academic & Professional Arabic',
      fr: 'Avancé — Arabe académique et professionnel',
      es: 'Avanzado — Árabe académico y profesional',
      ar: 'المتقدم — العربية الأكاديمية والمهنية',
    },
    description: {
      en: 'Interpret complex texts, idiomatic expressions, rhetorical nuances, and implied meaning across professional and academic contexts.',
      fr: 'Interprétez des textes complexes, des expressions idiomatiques, des nuances rhétoriques et des sens implicites.',
      es: 'Interpreta textos complejos, modismos, matices retóricos y significados implícitos en contextos profesionales y académicos.',
      ar: 'فهم النصوص المعقدة والتعابير الاصطلاحية والفروق البلاغية والمعاني الضمنية في السياقات المهنية والأكاديمية.',
    },
    arabicFocus: [
      { en: 'Advanced syntax, exception clauses, and nominalizations (maṣdar)', ar: 'التراكيب النحوية المتقدمة والاستثناء والمصادر' },
      { en: 'Idioms, collocations, and formal editorial style', ar: 'التعابير الاصطلاحية والمتلازمات اللفظية والأسلوب التحريري' },
    ],
    canDoDescriptors: [
      { en: 'Analyze demanding editorial and academic Arabic texts critically.', ar: 'تحليل النصوص الفكرية والأكاديمية العربية تحليلاً نقدياً.' },
      { en: 'Produce cohesive, nuanced essays and formal correspondence.', ar: 'إنتاج مقالات متماسكة ومراسلات رسمية دقيقة.' },
    ],
    lifecycleStatus: 'planned',
    unitIds: [],
    estimatedHoursNote: {
      en: 'Planned curriculum phase — awaiting full authored content.',
      fr: 'Niveau planifié — en attente de contenu rédigé complet.',
      es: 'Nivel planificado — pendiente de contenido completo.',
      ar: 'مرحلة مخطط لها — بانتظار إعداد المحتوى الكامل.',
    },
  },
  {
    code: 'C2',
    order: 6,
    cefrLabel: 'C2',
    title: {
      en: 'Mastery — Nuance, Rhetoric & Culture',
      fr: 'Maîtrise — Nuance, rhétorique et culture',
      es: 'Maestría — Matiz, retórica y cultura',
      ar: 'الإتقان — البلاغة والسياق الثقافي',
    },
    description: {
      en: 'Navigate highly sophisticated literary, media, and scholarly Arabic with precision in style, register, and cultural interpretation.',
      fr: 'Maîtrisez des textes littéraires, médiatiques et savants avec précision de style, de registre et de référence culturelle.',
      es: 'Domina textos literarios, mediáticos y académicos complejos con precisión estilística y comprensión cultural.',
      ar: 'إتقان النصوص الأدبية والإعلامية والفكرية بدقة أسلوبية وفهم عميق للسياق الثقافي والبلاغي.',
    },
    arabicFocus: [
      { en: 'Classical and modern rhetorical devices (balāgha)', ar: 'الأساليب البلاغية الكلاسيكية والحديثة' },
      { en: 'Subtle register control and cultural allusions', ar: 'التحكم الدقيق في المستوى اللغوي والإشارات الثقافية' },
    ],
    canDoDescriptors: [
      { en: 'Synthesize complex Arabic sources and express fine shades of meaning effortlessly.', ar: 'تلخيص مصادر عربية معقدة والتعبير عن أدق المعاني بطلاقة.' },
    ],
    lifecycleStatus: 'planned',
    unitIds: [],
    estimatedHoursNote: {
      en: 'Planned curriculum phase — reserved for advanced literary & rhetorical modules.',
      fr: 'Niveau planifié — réservé aux modules littéraires et rhétoriques avancés.',
      es: 'Nivel planificado — reservado para módulos literarios y retóricos avanzados.',
      ar: 'مرحلة مخطط لها — مخصصة لوحدات الأدب والبلاغة المتقدمة.',
    },
  },
];

export const LEVEL_INDEX: Record<LevelCode, number> = {
  A0: 0,
  A1: 1,
  A2: 2,
  B1: 3,
  B2: 4,
  C1: 5,
  C2: 6,
};
