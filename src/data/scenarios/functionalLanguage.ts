import type { FunctionalLanguageItem } from '../../types/scenarios';

export const FUNCTIONAL_ARABIC_ITEMS: FunctionalLanguageItem[] = [
  {
    id: 'introducing-yourself',
    title: { en: 'Introducing Yourself', fr: 'Se présenter', es: 'Presentarse', ar: 'التعريف بالنفس' },
    description: {
      en: 'Greet politely, give your name, and state where you are from or what you study.',
      fr: 'Saluer poliment, donner son nom et indiquer son origine ou ses études.',
      es: 'Saludar con cortesía, decir tu nombre y tu origen o estudios.',
      ar: 'التحية بأدب وذكر الاسم والبلد أو الدراسة.',
    },
    level: 'A0',
    registerNote: {
      en: 'Use السَّلَامُ عَلَيْكُمْ or مَرْحَباً for friendly settings; أَتَشَرَّفُ بِمَعْرِفَتِكَ sounds slightly more formal.',
      ar: 'استخدم «مرحباً» أو «السلام عليكم» للتعارف العام، و«أتشرّف بمعرفتك» للمواقف الأكثر رسمية.',
    },
    expressions: [
      {
        id: 'fi-intro-1',
        arabic: 'مَرْحَباً، اِسْمِي ... وَتَشَرَّفْنَا.',
        transliteration: 'marḥaban, ismī ... wa tasharrafnā.',
        translation: { en: 'Hello, my name is ... and pleased to meet you.', ar: 'مرحباً، اسمي ... وتشرّفنا.' },
        register: 'neutral',
      },
      {
        id: 'fi-intro-2',
        arabic: 'يُسْعِدُنِي التَّعَرُّفُ إِلَيْكَ.',
        transliteration: 'yusʿidunī at-taʿarrufu ilayka.',
        translation: { en: 'I am pleased to get to know you.', ar: 'يسعدني التعرّف إليك.' },
        register: 'formal',
      },
      {
        id: 'fi-intro-3',
        arabic: 'أَنَا مِنْ ... وَأَدْرُسُ اللُّغَةَ الْعَرَبِيَّةَ.',
        transliteration: 'anā min ... wa adrusu al-lughata al-ʿarabiyya.',
        translation: { en: 'I am from ... and I study Arabic.', ar: 'أنا من ... وأدرس اللغة العربية.' },
        register: 'neutral',
      },
    ],
    exampleExchange: {
      speakerA: 'مَرْحَباً، أَنَا سَامِي. مَا اسْمُكَ؟',
      speakerB: 'أَهْلاً يَا سَامِي، اِسْمِي طَارِقٌ. تَشَرَّفْنَا!',
      translation: { en: 'Hello, I am Sami. What is your name? — Welcome Sami, my name is Tariq. Pleased to meet you!', ar: 'مرحباً، أنا سامي. ما اسمك؟ — أهلاً يا سامي، اسمي طارق. تشرّفنا!' },
    },
    relatedVocabIds: ['ar-v-1', 'bk1-v-001', 'bk1-v-002'],
    relatedScenarioIds: ['sc-meet-first-time', 'sc-university-classmate'],
    quickCheck: {
      prompt: { en: 'Which phrase warmly introduces your name in MSA?', ar: 'أي عبارة تُستخدم للتعريف باسمك بلطف؟' },
      options: [
        { id: 'a', text: 'اِسْمِي لَيْلَى، تَشَرَّفْنَا.', feedback: { en: 'Clear, natural, and polite.', ar: 'واضحة وطبيعية ومهذبة.' } },
        { id: 'b', text: 'كَمْ ثَمَنُ هٰذَا؟', feedback: { en: 'That asks for a price, not an introduction.', ar: 'هذه للسؤال عن السعر.' } },
      ],
      correctOptionId: 'a',
      explanation: { en: 'Use اِسْمِي (my name is) followed by تَشَرَّفْنَا (pleased to meet you).', ar: 'نستخدم «اسمي» متبوعة بـ «تشرّفنا».' },
    },
  },
  {
    id: 'polite-request',
    title: { en: 'Making a Polite Request', fr: 'Faire une demande polie', es: 'Hacer una petición amable', ar: 'تقديم طلب بأدب' },
    description: {
      en: 'Compare key Arabic politeness markers depending on formality and situation.',
      fr: 'Comparer les formules de politesse selon le contexte.',
      es: 'Comparar las expresiones de cortesía según la situación.',
      ar: 'التمييز بين درجات الأدب والرسمية عند الطلب.',
    },
    level: 'A1',
    registerNote: {
      en: 'مِنْ فَضْلِكَ = standard "please" (neutral/polite); لَوْ سَمَحْتَ = "excuse me / if you permit" (warm everyday polite); هَلْ يُمْكِنُكَ مُسَاعَدَتِي؟ = formal full question "could you help me?".',
      ar: '«مِنْ فَضْلِكَ» للمعتاد المهذب، و«لَوْ سَمَحْتَ» للاستئذان اللطيف، و«هَلْ يُمْكِنُكَ مُسَاعَدَتِي؟» للسؤال المهذب الكامل.',
    },
    expressions: [
      {
        id: 'fi-pol-1',
        arabic: 'مِنْ فَضْلِكَ / مِنْ فَضْلِكِ',
        transliteration: 'min faḍlika / min faḍliki',
        translation: { en: 'Please (masc. / fem.)', ar: 'من فضلك (للمذكر / للمؤنث)' },
        register: 'polite',
        contextNote: { en: 'Universal everyday MSA "please" — attach -ka to a man, -ki to a woman.', ar: 'صيغة قياسية مهذبة في معظم المواقف.' },
      },
      {
        id: 'fi-pol-2',
        arabic: 'لَوْ سَمَحْتَ / لَوْ سَمَحْتِ',
        transliteration: 'law samaḥta / law samaḥti',
        translation: { en: 'Excuse me / If you would allow', ar: 'لو سمحت (للمذكر / للمؤنث)' },
        register: 'neutral',
        contextNote: { en: 'Ideal for getting someone’s attention in a shop, café, or street.', ar: 'مناسبة للفت الانتباه في المتجر أو المقهى أو الشارع.' },
        spokenAlternative: {
          dialect: 'Egyptian',
          text: 'لَوْ سَمَحْتْ، مُمْكِنْ؟',
          transliteration: 'law samaḥt, mumkin?',
          msaEquivalent: 'لَوْ سَمَحْتَ، هَلْ يُمْكِنُ؟',
          note: { en: 'Shortened conversational Egyptian usage; omit final vowel.', ar: 'صيغة مصرية يومية مختصرة.' },
        },
      },
      {
        id: 'fi-pol-3',
        arabic: 'هَلْ يُمْكِنُكَ مُسَاعَدَتِي، مِنْ فَضْلِكَ؟',
        transliteration: 'hal yumkinuka musāʿadatī, min faḍlika?',
        translation: { en: 'Could you please help me?', ar: 'هل يمكنك مساعدتي، من فضلك؟' },
        register: 'formal',
        contextNote: { en: 'Best for formal contexts such as offices, clinics, or airports.', ar: 'أنسب للمواقف الرسمية مثل المطار والعيادة والجامعة.' },
      },
    ],
    exampleExchange: {
      speakerA: 'لَوْ سَمَحْتَ، هَلْ يُمْكِنُكَ مُسَاعَدَتِي؟',
      speakerB: 'بِكُلِّ سُرُورٍ! كَيْفَ أَسْتَطِيعُ مُسَاعَدَتَكَ؟',
      translation: { en: 'Excuse me, could you help me? — With pleasure! How can I assist you?', ar: 'لو سمحت، هل يمكنك مساعدتي؟ — بكل سرور! كيف أستطيع مساعدتك؟' },
    },
    relatedVocabIds: ['ar-v-4', 'ar-v-5'],
    relatedScenarioIds: ['sc-order-restaurant', 'sc-asking-directions', 'sc-at-airport'],
    quickCheck: {
      prompt: { en: 'Which phrase is best when speaking politely to a female clerk at an airport?', ar: 'أي عبارة هي الأنسب عند التحدث بأدب مع موظفة في المطار؟' },
      options: [
        { id: 'a', text: 'هَلْ يُمْكِنُكِ مُسَاعَدَتِي، مِنْ فَضْلِكِ؟', feedback: { en: 'Matches formal context and feminine suffix ـكِ.', ar: 'مناسبة للسياق الرسمي وتخاطب المؤنث بـ (ـكِ).' } },
        { id: 'b', text: 'أَعْطِنِي الْجَوَازَ بِسُرْعَةٍ.', feedback: { en: 'Too direct and impolite in this situation.', ar: 'مباشرة أكثر من اللازم وغير مهذبة.' } },
      ],
      correctOptionId: 'a',
      explanation: { en: 'Adding هَلْ يُمْكِنُكِ and مِنْ فَضْلِكِ makes the request respectful and appropriate for a feminine addressee.', ar: 'تجمع بين الاحترام وصيغة المؤنث الصحيحة.' },
    },
  },
  {
    id: 'asking-for-information',
    title: { en: 'Asking for Information', fr: 'Demander des informations', es: 'Pedir información', ar: 'السؤال عن المعلومات' },
    description: {
      en: 'Ask where things are, what time something starts, or how much it costs.',
      fr: 'Demander un lieu, un horaire ou un prix.',
      es: 'Preguntar dónde está algo, a qué hora empieza o cuánto cuesta.',
      ar: 'السؤال عن المكان والوقت والسعر بوضوح.',
    },
    level: 'A1',
    registerNote: {
      en: 'Start with أَيْنَ (where), مَتَى (when), كَمْ (how much/many), or هَلْ (is/does) for direct questions.',
      ar: 'ابدأ بـ «أين» للمكان، و«متى» للوقت، و«كم» للسعر أو العدد.',
    },
    expressions: [
      { id: 'fi-info-1', arabic: 'أَيْنَ ... مِنْ فَضْلِكَ؟', transliteration: 'ayna ... min faḍlika?', translation: { en: 'Where is ... please?', ar: 'أين ... من فضلك؟' }, register: 'polite' },
      { id: 'fi-info-2', arabic: 'كَمْ ثَمَنُ هٰذَا؟', transliteration: 'kam thamanu hādhā?', translation: { en: 'How much does this cost?', ar: 'كم ثمن هذا؟' }, register: 'neutral' },
      { id: 'fi-info-3', arabic: 'مَتَى يَبْدَأُ ...؟', transliteration: 'matā yabdaʾu ...?', translation: { en: 'When does ... start?', ar: 'متى يبدأ ...؟' }, register: 'neutral' },
    ],
    exampleExchange: {
      speakerA: 'لَوْ سَمَحْتَ، أَيْنَ مَحَطَّةُ الْقِطَارِ؟',
      speakerB: 'سِرْ إِلَى الْأَمَامِ ثُمَّ انْعَطِفْ يَمِيناً.',
      translation: { en: 'Excuse me, where is the train station? — Go straight ahead, then turn right.', ar: 'لو سمحت، أين محطة القطار؟ — سر إلى الأمام ثم انعطف يميناً.' },
    },
    relatedVocabIds: ['bk1-v-050', 'bk1-v-062'],
    relatedScenarioIds: ['sc-asking-directions', 'sc-shopping-store'],
    quickCheck: {
      prompt: { en: 'You want to know the price of a shirt. What do you ask?', ar: 'تريد معرفة سعر القميص. ماذا تسأل؟' },
      options: [
        { id: 'a', text: 'كَمْ ثَمَنُ هٰذَا الْقَمِيصِ؟', feedback: { en: 'Natural way to ask for a price.', ar: 'سؤال صحيح وطبيعي عن السعر.' } },
        { id: 'b', text: 'مِنْ أَيْنَ أَنْتَ؟', feedback: { en: 'That asks where someone is from.', ar: 'هذا السؤال عن البلد.' } },
      ],
      correctOptionId: 'a',
      explanation: { en: 'كَمْ ثَمَنُ means "what is the price of".', ar: '«كم ثمن» تعني ما سعر.' },
    },
  },
  {
    id: 'requesting-help',
    title: { en: 'Requesting Help', fr: 'Demander de l’aide', es: 'Pedir ayuda', ar: 'طلب المساعدة' },
    description: {
      en: 'Politely ask for assistance when lost, shopping, or filling out a form.',
      fr: 'Demander de l’aide poliment en déplacement ou dans un magasin.',
      es: 'Pedir ayuda con educación si estás perdido o en una tienda.',
      ar: 'طلب المساعدة عند الحاجة بأسلوب لطيف وواضح.',
    },
    level: 'A1',
    registerNote: {
      en: 'Pair أَحْتَاجُ إِلَى مُسَاعَدَةٍ (I need help) with مِنْ فَضْلِكَ to sound courteous.',
      ar: 'اربط «أحتاج إلى مساعدة» بـ «من فضلك» ليكون الطلب ألطف.',
    },
    expressions: [
      { id: 'fi-hlp-1', arabic: 'أَحْتَاجُ إِلَى مُسَاعَدَةٍ، مِنْ فَضْلِكَ.', transliteration: 'aḥtāju ilā musāʿadatin, min faḍlika.', translation: { en: 'I need help, please.', ar: 'أحتاج إلى مساعدة، من فضلك.' }, register: 'polite' },
      { id: 'fi-hlp-2', arabic: 'عَفْواً، هَلْ لَدَيْكَ دَقِيقَةٌ؟', transliteration: 'ʿafwan, hal ladayka daqīqa?', translation: { en: 'Excuse me, do you have a minute?', ar: 'عفواً، هل لديك دقيقة؟' }, register: 'polite' },
    ],
    exampleExchange: {
      speakerA: 'عَفْواً، أَحْتَاجُ إِلَى مُسَاعَدَةٍ فِي إِيجَادِ الْمَقَاسِ.',
      speakerB: 'تَفَضَّلْ، مَا مَقَاسُكَ؟',
      translation: { en: 'Excuse me, I need help finding the size. — Of course, what is your size?', ar: 'عفواً، أحتاج إلى مساعدة في إيجاد المقاس. — تفضّل، ما مقاسك؟' },
    },
    relatedVocabIds: ['ar-v-5'],
    relatedScenarioIds: ['sc-shopping-store', 'sc-at-airport'],
    quickCheck: {
      prompt: { en: 'How do you politely ask a stranger for a minute of their time?', ar: 'كيف تستأذن بلطف من شخص لتأخذ دقيقة من وقته؟' },
      options: [
        { id: 'a', text: 'عَفْواً، هَلْ لَدَيْكَ دَقِيقَةٌ؟', feedback: { en: 'Polite and respectful opener.', ar: 'افتتاحية مهذبة ومناسبة.' } },
        { id: 'b', text: 'أُرِيدُ ذٰلِكَ الْآنَ.', feedback: { en: 'Sounds impatient and overly blunt.', ar: 'تبدو متسرّعة وغير لطيفة.' } },
      ],
      correctOptionId: 'a',
      explanation: { en: 'عَفْواً + هَلْ لَدَيْكَ دَقِيقَةٌ? is respectful in any setting.', ar: 'عبارة «عفواً، هل لديك دقيقة؟» محترمة في جميع المواقف.' },
    },
  },
  {
    id: 'asking-to-repeat',
    title: { en: 'Asking Someone to Repeat', fr: 'Demander de répéter', es: 'Pedir que repitan', ar: 'طلب إعادة الكلام' },
    description: {
      en: 'Keep conversations going comfortably when someone speaks quickly or uses a new word.',
      fr: 'Demander poliment de répéter ou de parler plus lentement.',
      es: 'Pedir con cortesía que repitan o hablen más despacio.',
      ar: 'إبقاء المحادثة مستمرة بلطف عند عدم سماع أو فهم كلمة.',
    },
    level: 'A1',
    registerNote: {
      en: 'Very practical phrase for learners — native speakers appreciate hearing it clearly.',
      ar: 'عبارة عملية جداً للمتعلمين وتُحترم في الحوار اليومي.',
    },
    expressions: [
      { id: 'fi-rep-1', arabic: 'عَفْواً، هَلْ يُمْكِنُكَ الْإِعَادَةُ؟', transliteration: 'ʿafwan, hal yumkinuka al-iʿāda?', translation: { en: 'Excuse me, could you repeat that?', ar: 'عفواً، هل يمكنك الإعادة؟' }, register: 'polite' },
      { id: 'fi-rep-2', arabic: 'مِنْ فَضْلِكَ، تَحَدَّثْ بِبُطْءٍ أَكْثَرَ.', transliteration: 'min faḍlika, taḥaddath bi-buṭʾin akthar.', translation: { en: 'Please speak more slowly.', ar: 'من فضلك، تحدّث ببطء أكثر.' }, register: 'polite' },
      { id: 'fi-rep-3', arabic: 'لَمْ أَفْهَمْ هٰذِهِ الْكَلِمَةَ، مَا مَعْنَاهَا؟', transliteration: 'lam afham hādhihi al-kalima, mā maʿnāhā?', translation: { en: 'I did not understand this word, what does it mean?', ar: 'لم أفهم هذه الكلمة، ما معناها؟' }, register: 'neutral' },
    ],
    exampleExchange: {
      speakerA: 'تُغَادِرُ الْحَافِلَةُ عِنْدَ الرَّبْعِ.',
      speakerB: 'عَفْواً، هَلْ يُمْكِنُكَ الْإِعَادَةُ بِبُطْءٍ؟',
      translation: { en: 'The bus leaves at quarter past. — Excuse me, could you repeat that slowly?', ar: 'تغادر الحافلة عند الربع. — عفواً، هل يمكنك الإعادة ببطء؟' },
    },
    relatedVocabIds: ['ar-v-5'],
    relatedScenarioIds: ['sc-at-airport', 'sc-asking-directions'],
    quickCheck: {
      prompt: { en: 'Someone speaks too quickly. What is the clearest polite request?', ar: 'تحدّث أحدهم بسرعة. ما الطلب الأنسب؟' },
      options: [
        { id: 'a', text: 'مِنْ فَضْلِكَ، تَحَدَّثْ بِبُطْءٍ أَكْثَرَ.', feedback: { en: 'Clear and polite.', ar: 'واضحة ومهذبة.' } },
        { id: 'b', text: 'الْجَوُّ جَمِيلٌ الْيَوْمَ.', feedback: { en: 'Changes the topic to the weather.', ar: 'تغيّر الموضوع إلى الطقس.' } },
      ],
      correctOptionId: 'a',
      explanation: { en: 'بِبُطْءٍ means "slowly".', ar: '«ببطء» تعني بشكل أبطأ.' },
    },
  },
  {
    id: 'agreeing-politely',
    title: { en: 'Expressing Agreement', fr: 'Exprimer son accord', es: 'Expresar acuerdo', ar: 'التعبير عن الموافقة' },
    description: {
      en: 'Agree naturally in plans, discussions, or teamwork.',
      fr: 'Donner son accord naturellement.',
      es: 'Mostrar acuerdo con naturalidad.',
      ar: 'الموافقة بأسلوب طبيعي في الخطط والحوارات.',
    },
    level: 'A2',
    registerNote: {
      en: 'فِكْرَةٌ جَيِّدَةٌ is warm and everyday; أَتَّفِقُ مَعَكَ تَمَاماً is great for discussions and work.',
      ar: '«فكرة طيبة/جيدة» للمواقف اليومية، و«أتفق معك تماماً» للنقاشات.',
    },
    expressions: [
      { id: 'fi-agr-1', arabic: 'فِكْرَةٌ طَيِّبَةٌ!', transliteration: 'fikra ṭayyiba!', translation: { en: 'Good idea!', ar: 'فكرة طيبة!' }, register: 'neutral' },
      { id: 'fi-agr-2', arabic: 'أَتَّفِقُ مَعَكَ تَمَاماً.', transliteration: 'attafiqu maʿaka tamāman.', translation: { en: 'I completely agree with you.', ar: 'أتفق معك تماماً.' }, register: 'formal' },
      { id: 'fi-agr-3', arabic: 'بِالتَّأْكِيدِ، مُنَاسِبٌ لِي.', transliteration: 'bi-t-taʾkīdi, munāsibun lī.', translation: { en: 'Certainly, that works for me.', ar: 'بالتأكيد، مناسب لي.' }, register: 'polite' },
    ],
    exampleExchange: {
      speakerA: 'مَا رَأْيُكَ أَنْ نَدْرُسَ فِي الْمَكْتَبَةِ؟',
      speakerB: 'فِكْرَةٌ طَيِّبَةٌ! مُنَاسِبٌ لِي.',
      translation: { en: 'What do you think about studying in the library? — Good idea! That works for me.', ar: 'ما رأيك أن ندرس في المكتبة؟ — فكرة طيبة! مناسب لي.' },
    },
    relatedVocabIds: ['bk1-v-037'],
    relatedScenarioIds: ['sc-university-classmate'],
    quickCheck: {
      prompt: { en: 'Which reply politely agrees with a meeting time?', ar: 'أي رد يعبر عن الموافقة على موعد؟' },
      options: [
        { id: 'a', text: 'بِالتَّأْكِيدِ، مُنَاسِبٌ لِي.', feedback: { en: 'Natural confirmation.', ar: 'تأكيد طبيعي ومناسب.' } },
        { id: 'b', text: 'لَمْ أَسْمَعْ جَيِّداً.', feedback: { en: 'That says you did not hear well.', ar: 'هذا يعني أنك لم تسمع جيداً.' } },
      ],
      correctOptionId: 'a',
      explanation: { en: 'مُنَاسِبٌ لِي means "suitable for me / works for me".', ar: '«مناسب لي» تعني يلائمني.' },
    },
  },
  {
    id: 'disagreeing-politely',
    title: { en: 'Disagreeing Politely', fr: 'Exprimer un désaccord poliment', es: 'Expresar desacuerdo con cortesía', ar: 'الاختلاف بأدب' },
    description: {
      en: 'Express a different view respectfully without sounding harsh.',
      fr: 'Présenter un point de vue différent avec respect.',
      es: 'Mostrar una opinión diferente con respeto.',
      ar: 'عرض رأي مختلف باحترام ولباقة.',
    },
    level: 'B1',
    registerNote: {
      en: 'Softening phrases like أَحْتَرِمُ رَأْيَكَ وَلٰكِنْ... ("I respect your view, however...") make disagreements diplomatic.',
      ar: 'ابدأ بعبارة احترام قبل ذكر الرأي المختلف مثل «أحترم رأيك، ولكن...».',
    },
    expressions: [
      { id: 'fi-dis-1', arabic: 'أَحْتَرِمُ رَأْيَكَ، وَلٰكِنِّي أَرَى أَنَّ ...', transliteration: 'aḥtarimu raʾyaka, wa lākinnī arā anna ...', translation: { en: 'I respect your opinion, however I think that ...', ar: 'أحترم رأيك، ولكنني أرى أن ...' }, register: 'formal' },
      { id: 'fi-dis-2', arabic: 'رُبَّمَا، وَلٰكِنْ يُمْكِنُنَا تَجْرِبَةُ ...', transliteration: 'rubbamā, wa lākin yumkinunā tajribatu ...', translation: { en: 'Maybe, yet we could try ...', ar: 'ربما، ولكن يمكننا تجربة ...' }, register: 'neutral' },
    ],
    exampleExchange: {
      speakerA: 'لِنَلْتَقِ السَّاعَةَ السَّابِعَةَ صَبَاحاً.',
      speakerB: 'أَحْتَرِمُ اقْتِرَاحَكَ، وَلٰكِنْ هَلْ يُمْكِنُنَا اللِّقَاءُ بَعْدَ الظُّهْرِ؟',
      translation: { en: 'Let us meet at 7 AM. — I respect your suggestion, but could we meet in the afternoon?', ar: 'لنلتقِ الساعة السابعة صباحاً. — أحترم اقتراحك، ولكن هل يمكننا اللقاء بعد الظهر؟' },
    },
    relatedVocabIds: ['ar-v-16'],
    relatedScenarioIds: ['sc-university-classmate'],
    quickCheck: {
      prompt: { en: 'How do you soften a disagreement politely?', ar: 'كيف تخفّف نبرة الاختلاف بأدب؟' },
      options: [
        { id: 'a', text: 'أَحْتَرِمُ رَأْيَكَ، وَلٰكِنَّ لَدَيَّ فِكْرَةٌ أُخْرَى.', feedback: { en: 'Respectful and constructive.', ar: 'محترمة وبنّاءة.' } },
        { id: 'b', text: 'هٰذَا خَطَأٌ تَمَاماً.', feedback: { en: 'Too blunt for polite disagreement.', ar: 'مباشرة وحادة أكثر من اللازم.' } },
      ],
      correctOptionId: 'a',
      explanation: { en: 'Pairing respect (أَحْتَرِمُ رَأْيَكَ) with a gentle alternative keeps communication open.', ar: 'البدء بالاحترام يحافظ على الحوار الهادئ.' },
    },
  },
  {
    id: 'apologizing',
    title: { en: 'Apologizing', fr: 'S’excuser', es: 'Disculparse', ar: 'الاعتذار' },
    description: {
      en: 'Apologize for small interruptions, delays, or misunderstandings.',
      fr: 'S’excuser pour un retard, une interruption ou un malentendu.',
      es: 'Pedir disculpas por un retraso o un malentendido.',
      ar: 'الاعتذار عن التأخير أو المقاطعة أو الخطأ.',
    },
    level: 'A1',
    registerNote: {
      en: 'عَفْواً is light ("excuse me"); آسِفٌ/آسِفَةٌ is personal ("I am sorry"); أَعْتَذِرُ is more formal.',
      ar: '«عفواً» للاستئذان، و«آسف/آسفة» للاعتذار الشخصي، و«أعتذر» للرسمي.',
    },
    expressions: [
      { id: 'fi-apo-1', arabic: 'آسِفٌ عَلَى التَّأْخِيرِ. / آسِفَةٌ عَلَى التَّأْخِيرِ.', transliteration: 'āsif / āsifa ʿalā at-taʾkhīr.', translation: { en: 'Sorry for being late. (m./f.)', ar: 'آسف / آسفة على التأخير.' }, register: 'neutral' },
      { id: 'fi-apo-2', arabic: 'أَعْتَذِرُ، لَمْ أَقْصِدْ ذٰلِكَ.', transliteration: 'aʿtadhiru, lam aqṣid dhālik.', translation: { en: 'I apologize, I did not mean that.', ar: 'أعتذر، لم أقصد ذلك.' }, register: 'formal' },
    ],
    exampleExchange: {
      speakerA: 'آسِفٌ عَلَى التَّأْخِيرِ، كَانَ الطَّرِيقُ مُزْدَحِماً.',
      speakerB: 'لَا بَأْسَ، أَهْلاً بِكَ!',
      translation: { en: 'Sorry for the delay, the road was crowded. — No problem, welcome!', ar: 'آسف على التأخير، كان الطريق مزدحماً. — لا بأس، أهلاً بك!' },
    },
    relatedVocabIds: ['ar-v-5'],
    relatedScenarioIds: ['sc-university-classmate', 'sc-visiting-doctor'],
    quickCheck: {
      prompt: { en: 'Which phrase replies warmly to an apology?', ar: 'أي عبارة تُستخدم لقبول الاعتذار بلطف؟' },
      options: [
        { id: 'a', text: 'لَا بَأْسَ.', feedback: { en: 'Natural way to say "no problem / it is fine".', ar: 'رد طبيعي يعني «لا مشكلة».' } },
        { id: 'b', text: 'أُرِيدُ الْحِسَابَ.', feedback: { en: 'That asks for the restaurant bill.', ar: 'هذه لطلب الحساب.' } },
      ],
      correctOptionId: 'a',
      explanation: { en: 'لَا بَأْسَ reassures the speaker warmly.', ar: '«لا بأس» تطمئن المتحدث بلطف.' },
    },
  },
  {
    id: 'thanking',
    title: { en: 'Thanking Someone', fr: 'Remercier', es: 'Agradecer', ar: 'الشكر' },
    description: {
      en: 'Express gratitude with different levels of warmth and formality.',
      fr: 'Exprimer sa gratitude selon le contexte.',
      es: 'Expresar agradecimiento según la formalidad.',
      ar: 'التعبير عن الشكر بدرجات متنوعة من الدفء والرسمية.',
    },
    level: 'A0',
    registerNote: {
      en: 'Use شُكْراً جَزِيلاً for sincere thanks, and reply with عَفْواً ("you are welcome") or وَلَا يَهُمُّكَ.',
      ar: 'نستخدم «شكراً جزيلاً» للامتنان، ونرد بـ «عفواً».',
    },
    expressions: [
      { id: 'fi-thx-1', arabic: 'شُكْراً جَزِيلاً لَكَ / لَكِ.', transliteration: 'shukran jazīlan laka / laki.', translation: { en: 'Thank you very much.', ar: 'شكراً جزيلاً لك.' }, register: 'polite' },
      { id: 'fi-thx-2', arabic: 'أَشْكُرُكَ عَلَى مُسَاعَدَتِكَ.', transliteration: 'ashkuruka ʿalā musāʿadatika.', translation: { en: 'I thank you for your help.', ar: 'أشكرك على مساعدتك.' }, register: 'formal' },
      { id: 'fi-thx-3', arabic: 'عَفْواً، عَلَى الرَّحْبِ وَالسَّعَةِ.', transliteration: 'ʿafwan, ʿalā ar-raḥbi was-saʿa.', translation: { en: 'You are most welcome.', ar: 'عفواً، على الرحب والسعة.' }, register: 'formal' },
    ],
    exampleExchange: {
      speakerA: 'شُكْراً جَزِيلاً عَلَى وَقْتِكَ.',
      speakerB: 'عَفْواً، أَيَّ خِدْمَةٍ!',
      translation: { en: 'Thank you very much for your time. — You are welcome, happy to help!', ar: 'شكراً جزيلاً على وقتك. — عفواً، أي خدمة!' },
    },
    relatedVocabIds: ['ar-v-4', 'ar-v-5'],
    relatedScenarioIds: ['sc-order-restaurant', 'sc-visiting-doctor', 'sc-shopping-store'],
    quickCheck: {
      prompt: { en: 'What is a natural reply to شُكْراً جَزِيلاً?', ar: 'ما الرد الطبيعي على «شكراً جزيلاً»؟' },
      options: [
        { id: 'a', text: 'عَفْواً!', feedback: { en: 'Standard warm "you are welcome".', ar: 'رد قياسي ولطيف.' } },
        { id: 'b', text: 'مَتَى تَصِلُ؟', feedback: { en: 'Asks "when do you arrive?".', ar: 'سؤال عن وقت الوصول.' } },
      ],
      correctOptionId: 'a',
      explanation: { en: 'عَفْواً works both as "excuse me" and "you are welcome".', ar: '«عفواً» تُستخدم للرد على الشكر والاستئذان.' },
    },
  },
  {
    id: 'making-suggestions',
    title: { en: 'Making Suggestions', fr: 'Faire des propositions', es: 'Hacer sugerencias', ar: 'تقديم الاقتراحات' },
    description: {
      en: 'Suggest meeting times, places, or shared activities.',
      fr: 'Proposer un horaire, un lieu ou une activité.',
      es: 'Proponer una hora, lugar o actividad.',
      ar: 'اقتراح موعد أو مكان أو نشاط مشترك.',
    },
    level: 'A2',
    registerNote: {
      en: 'مَا رَأْيُكَ أَنْ ...؟ invites the other person’s opinion politely.',
      ar: '«ما رأيك أن...؟» أسلوب لطيف لإشراك الطرف الآخر في القرار.',
    },
    expressions: [
      { id: 'fi-sug-1', arabic: 'مَا رَأْيُكَ أَنْ نَشْرَبَ قَهْوَةً؟', transliteration: 'mā raʾyuka an nashraba qahwa?', translation: { en: 'What do you think about having coffee?', ar: 'ما رأيك أن نشرب قهوة؟' }, register: 'neutral' },
      { id: 'fi-sug-2', arabic: 'أَقْتَرِحُ أَنْ نَبْدَأَ السَّاعَةَ الْخَامِسَةَ.', transliteration: 'aqtariḥu an nabdaʾa as-sāʿata al-khāmisa.', translation: { en: 'I suggest we start at five o’clock.', ar: 'أقترح أن نبدأ الساعة الخامسة.' }, register: 'formal' },
    ],
    exampleExchange: {
      speakerA: 'مَا رَأْيُكَ أَنْ نُرَاجِعَ الدَّرْسَ غَداً؟',
      speakerB: 'فِكْرَةٌ طَيِّبَةٌ!',
      translation: { en: 'What do you think about reviewing the lesson tomorrow? — Good idea!', ar: 'ما رأيك أن نراجع الدرس غداً؟ — فكرة طيبة!' },
    },
    relatedVocabIds: ['ar-v-10', 'bk1-v-037'],
    relatedScenarioIds: ['sc-university-classmate'],
    quickCheck: {
      prompt: { en: 'Which pattern politely introduces a suggestion?', ar: 'أي أسلوب يُستخدم لتقديم اقتراح بلطف؟' },
      options: [
        { id: 'a', text: 'مَا رَأْيُكَ أَنْ ...؟', feedback: { en: 'Natural and collaborative.', ar: 'طبيعية وتشاركية.' } },
        { id: 'b', text: 'أَيْنَ الْجَوَازُ؟', feedback: { en: 'Asks where the passport is.', ar: 'تسأل عن مكان الجواز.' } },
      ],
      correctOptionId: 'a',
      explanation: { en: 'Follow مَا رَأْيُكَ أَنْ with a present-tense verb.', ar: 'تُتبع «ما رأيك أن» بفعل مضارع.' },
    },
  },
  {
    id: 'accepting-declining',
    title: { en: 'Accepting & Declining', fr: 'Accepter et refuser poliment', es: 'Aceptar y rechazar con cortesía', ar: 'القبول والاعتذار اللطيف' },
    description: {
      en: 'Accept invitations warmly or decline politely without awkwardness.',
      fr: 'Accepter chaleureusement ou refuser poliment une invitation.',
      es: 'Aceptar o declinar invitaciones con amabilidad.',
      ar: 'قبول الدعوات أو الاعتذار عنها بلباقة.',
    },
    level: 'A2',
    registerNote: {
      en: 'In Arabic, declining politely usually combines thanks (شُكْراً) + brief reason or apology (أَعْتَذِرُ).',
      ar: 'يجمع الرفض اللطيف في العربية بين الشكر والاعتذار أو ذكر السبب باختصار.',
    },
    expressions: [
      { id: 'fi-acc-1', arabic: 'بِكُلِّ سُرُورٍ، سَأَحْضُرُ.', transliteration: 'bi-kulli surūr, sa-aḥḍuru.', translation: { en: 'With pleasure, I will attend.', ar: 'بكل سرور، سأحضر.' }, register: 'polite' },
      { id: 'fi-acc-2', arabic: 'شُكْراً عَلَى الدَّعْوَةِ، أَعْتَذِرُ لِأَنَّنِي مَشْغُولٌ الْيَوْمَ.', transliteration: 'shukran ʿalā ad-daʿwa, aʿtadhiru li-annanī mashghūlun al-yawm.', translation: { en: 'Thank you for the invitation; I apologize as I am busy today.', ar: 'شكراً على الدعوة، أعتذر لأنني مشغول اليوم.' }, register: 'polite' },
    ],
    exampleExchange: {
      speakerA: 'هَلْ تَأْتِي مَعَنَا إِلَى الْمَطْعَمِ؟',
      speakerB: 'شُكْراً، أَعْتَذِرُ الْيَوْمَ. رُبَّمَا غَداً!',
      translation: { en: 'Are you coming with us to the restaurant? — Thanks, I apologize today. Maybe tomorrow!', ar: 'هل تأتي معنا إلى المطعم؟ — شكراً، أعتذر اليوم. ربما غداً!' },
    },
    relatedVocabIds: ['ar-v-4'],
    relatedScenarioIds: ['sc-order-restaurant', 'sc-university-classmate'],
    quickCheck: {
      prompt: { en: 'What makes declining an invitation sound polite in Arabic?', ar: 'ما الذي يجعل الاعتذار عن الدعوة مهذباً؟' },
      options: [
        { id: 'a', text: 'شُكْراً عَلَى الدَّعْوَةِ، أَعْتَذِرُ الْيَوْمَ.', feedback: { en: 'Warm thanks paired with a gentle apology.', ar: 'جمع بين الشكر والاعتذار اللطيف.' } },
        { id: 'b', text: 'لَا.', feedback: { en: 'A bare "no" feels abrupt.', ar: '«لا» وحدها تبدو حادة.' } },
      ],
      correctOptionId: 'a',
      explanation: { en: 'Thank the speaker first before declining.', ar: 'اشكر الداعي أولاً قبل الاعتذار.' },
    },
  },
  {
    id: 'explaining-problem',
    title: { en: 'Explaining a Problem', fr: 'Expliquer un problème', es: 'Explicar un problema', ar: 'شرح مشكلة' },
    description: {
      en: 'State simply what went wrong at a store, airport, or clinic so others can help.',
      fr: 'Décrire simplement un souci dans un magasin, à l’aéroport ou en clinique.',
      es: 'Explicar con sencillez qué pasó en una tienda, aeropuerto o clínica.',
      ar: 'توضيح المشكلة بعبارات بسيطة للحصول على المساعدة.',
    },
    level: 'B1',
    registerNote: {
      en: 'Use لَدَيَّ مُشْكِلَةٌ فِي ... (I have a problem with ...) followed by a concise detail.',
      ar: 'ابدأ بـ «لديّ مشكلة في...» ثم وضّح التفاصيل باختصار.',
    },
    expressions: [
      { id: 'fi-prb-1', arabic: 'لَدَيَّ مُشْكِلَةٌ فِي ...', transliteration: 'ladayya mushkilatun fī ...', translation: { en: 'I have a problem with ...', ar: 'لديّ مشكلة في ...' }, register: 'neutral' },
      { id: 'fi-prb-2', arabic: 'لَمْ أَجِدْ حَقِيبَتِي.', transliteration: 'lam ajid ḥaqībatī.', translation: { en: 'I could not find my suitcase.', ar: 'لم أجد حقيبتي.' }, register: 'neutral' },
      { id: 'fi-prb-3', arabic: 'أَشْعُرُ بِأَلَمٍ هُنَا.', transliteration: 'ashʿuru bi-alamin hunā.', translation: { en: 'I feel pain here.', ar: 'أشعر بألم هنا.' }, register: 'neutral' },
    ],
    exampleExchange: {
      speakerA: 'لَوْ سَمَحْتَ، لَدَيَّ مُشْكِلَةٌ فِي بَطَاقَةِ الصُّعُودِ.',
      speakerB: 'لَا تَقْلَقْ، دَعْنِي أَتَحَقَّقُ مِنَ الْحَجْزِ.',
      translation: { en: 'Excuse me, I have a problem with the boarding pass. — Do not worry, let me check the booking.', ar: 'لو سمحت، لديّ مشكلة في بطاقة الصعود. — لا تقلق، دعني أتحقق من الحجز.' },
    },
    relatedVocabIds: ['bk1-v-069', 'bk1-v-076'],
    relatedScenarioIds: ['sc-at-airport', 'sc-visiting-doctor', 'sc-doctor-nurse-patient'],
    quickCheck: {
      prompt: { en: 'How do you politely introduce an issue at a service desk?', ar: 'كيف تقدّم مشكلة بأدب عند مكتب الخدمة؟' },
      options: [
        { id: 'a', text: 'لَوْ سَمَحْتَ، لَدَيَّ مُشْكِلَةٌ فِي الْحَجْزِ.', feedback: { en: 'Clear, polite, and actionable.', ar: 'واضحة ومهذبة وسهلة الحل.' } },
        { id: 'b', text: 'مَا اسْمُكَ؟', feedback: { en: 'Does not explain the problem.', ar: 'لا تشرح المشكلة.' } },
      ],
      correctOptionId: 'a',
      explanation: { en: 'لَدَيَّ مُشْكِلَةٌ فِي frames any issue concisely.', ar: '«لديّ مشكلة في» أسلوب واضح لعرض المشكلة.' },
    },
  },
];
