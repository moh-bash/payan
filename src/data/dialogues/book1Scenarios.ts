import type { ConversationScenario, ListeningTrack } from '../../types';

export const BOOK1_LISTENING_TRACKS: ListeningTrack[] = [
  {
    id: 'bk1-lis-1',
    direction: 'en-to-ar',
    level: 'A0',
    topic: 'Greetings',
    title: { en: 'Unit 1: Introducing Yourself & Nationality', ar: 'الوحدة ١: التعارف والجنسية' },
    durationLabel: '0:42',
    kind: 'dialogue',
    lines: [
      { speaker: 'مُحَمَّد', text: 'السَّلَامُ عَلَيْكُمْ. مِنْ أَيْنَ أَنْتَ؟', translation: 'Peace be upon you. Where are you from?' },
      { speaker: 'شَرِيف', text: 'وَعَلَيْكُمُ السَّلَامُ. أَنَا مِنْ بَاكِسْتَانَ.', translation: 'And peace be upon you. I am from Pakistan.' },
      { speaker: 'مُحَمَّد', text: 'هَلْ أَنْتَ بَاكِسْتَانِيٌّ؟', translation: 'Are you Pakistani?' },
      { speaker: 'شَرِيف', text: 'نَعَمْ، أَنَا بَاكِسْتَانِيٌّ. وَمَا جِنْسِيَّتُكَ أَنْتَ؟', translation: 'Yes, I am Pakistani. And what is your nationality?' },
      { speaker: 'مُحَمَّد', text: 'أَنَا تُرْكِيٌّ. أَنَا مِنْ تُرْكِيَا. أَهْلاً وَسَهْلاً.', translation: 'I am Turkish. I am from Turkey. Welcome.' },
    ],
    questions: [
      {
        id: 'bk1-lq-1-1',
        question: { en: 'Where is Muhammad from?', ar: 'من أين محمد؟' },
        options: [
          { id: 'a', text: 'Turkey (تُرْكِيَا)' },
          { id: 'b', text: 'Pakistan (بَاكِسْتَان)' },
          { id: 'c', text: 'Egypt (مِصْر)' },
        ],
        correctOptionId: 'a',
        explanation: { en: 'Muhammad says: أَنَا تُرْكِيٌّ. أَنَا مِنْ تُرْكِيَا.', ar: 'قال محمد: أنا تركي، أنا من تركيا.' },
      },
    ],
  },
  {
    id: 'bk1-lis-3',
    direction: 'en-to-ar',
    level: 'A1',
    topic: 'Housing',
    title: { en: 'Unit 3: Renting an Apartment', ar: 'الوحدة ٣: استئجار شقة' },
    durationLabel: '0:45',
    kind: 'dialogue',
    lines: [
      { speaker: 'الْمُسْتَأْجِر', text: 'السَّلَامُ عَلَيْكُمْ. أُرِيدُ شَقَّةً، مِنْ فَضْلِكَ.', translation: 'Peace be upon you. I would like an apartment, please.' },
      { speaker: 'الْمُؤَجِّر', text: 'وَعَلَيْكُمُ السَّلَامُ. لَدَيْنَا شَقَّةٌ جَمِيلَةٌ.', translation: 'And peace be upon you. We have a beautiful apartment.' },
      { speaker: 'الْمُسْتَأْجِر', text: 'كَمْ غُرْفَةً فِي الشَّقَّةِ؟', translation: 'How many rooms are in the apartment?' },
      { speaker: 'الْمُؤَجِّر', text: 'فِي الشَّقَّةِ خَمْسُ غُرَفٍ. فِي الدَّوْرِ الْخَامِسِ.', translation: 'There are five rooms in the apartment. On the fifth floor.' },
    ],
    questions: [
      {
        id: 'bk1-lq-3-1',
        question: { en: 'Which floor is the apartment on?', ar: 'في أي دور الشقة؟' },
        options: [
          { id: 'a', text: 'Fifth floor (الدَّوْرُ الْخَامِسُ)' },
          { id: 'b', text: 'Third floor (الدَّوْرُ الثَّالِثُ)' },
          { id: 'c', text: 'First floor (الدَّوْرُ الْأَوَّلُ)' },
        ],
        correctOptionId: 'a',
        explanation: { en: 'The landlord says: فِي الدَّوْرِ الْخَامِسِ.', ar: 'الشقة في الدور الخامس.' },
      },
    ],
  },
  {
    id: 'bk1-lis-9',
    direction: 'en-to-ar',
    level: 'A2',
    topic: 'Shopping',
    title: { en: 'Unit 9: Buying a Shirt & Thawb', ar: 'الوحدة ٩: في محل الملابس' },
    durationLabel: '0:40',
    kind: 'dialogue',
    lines: [
      { speaker: 'الْمُشْتَرِي', text: 'أُرِيدُ قَمِيصاً أَبْيَضَ وَثَوْباً أَزْرَقَ، مِنْ فَضْلِكَ.', translation: 'I would like a white shirt and a blue thawb, please.' },
      { speaker: 'الْبَائِع', text: 'تَفَضَّلْ. الْقَمِيصُ بِعِشْرِينَ دِينَاراً، وَالثَّوْبُ بِثَلَاثِينَ دِينَاراً.', translation: 'Here you go. The shirt is twenty dinars, and the thawb is thirty dinars.' },
      { speaker: 'الْبَائِع', text: 'الْمَطْلُوبُ خَمْسُونَ دِينَاراً.', translation: 'The total due is fifty dinars.' },
    ],
    questions: [
      {
        id: 'bk1-lq-9-1',
        question: { en: 'What is the total price?', ar: 'كم المبلغ المطلوب؟' },
        options: [
          { id: 'a', text: '50 dinars (خَمْسُونَ دِينَاراً)' },
          { id: 'b', text: '30 dinars (ثَلَاثُونَ دِينَاراً)' },
          { id: 'c', text: '80 dinars (ثَمَانُونَ دِينَاراً)' },
        ],
        correctOptionId: 'a',
        explanation: { en: '20 + 30 = 50 dinars (خَمْسُونَ دِينَاراً).', ar: 'المطلوب خمسون ديناراً.' },
      },
    ],
  },
  {
    id: 'bk1-lis-13',
    direction: 'en-to-ar',
    level: 'B1',
    topic: 'Travel',
    title: { en: 'Unit 13: Confirming a Flight to Jeddah', ar: 'الوحدة ١٣: تأكيد الحجز إلى جدة' },
    durationLabel: '0:48',
    kind: 'dialogue',
    lines: [
      { speaker: 'الْمُسَافِر', text: 'لَدَيَّ حَجْزٌ إِلَى جُدَّةَ، وَأُرِيدُ تَأْكِيدَ الْحَجْزِ.', translation: 'I have a reservation to Jeddah, and I want to confirm it.' },
      { speaker: 'الْمُوَظَّف', text: 'هَلِ الْحَجْزُ عَلَى الْخُطُوطِ السُّعُودِيَّةِ؟ أَعْطِنِي التَّذَاكِرَ وَجَوَازَاتِ السَّفَرِ.', translation: 'Is the reservation on Saudi Airlines? Give me the tickets and passports.' },
      { speaker: 'الْمُوَظَّف', text: 'تُغَادِرُ الطَّائِرَةُ السَّاعَةَ الثَّالِثَةَ فَجْراً. أُحْضُرْ قَبْلَ سَاعَتَيْنِ. رِحْلَةً سَعِيدَةً.', translation: 'The plane departs at 3 a.m. Arrive two hours early. Have a pleasant trip.' },
    ],
    questions: [
      {
        id: 'bk1-lq-13-1',
        question: { en: 'When should the traveler arrive at the airport?', ar: 'متى يجب أن يحضر المسافر؟' },
        options: [
          { id: 'a', text: 'Two hours before departure' },
          { id: 'b', text: 'Thirty minutes before departure' },
          { id: 'c', text: 'The next evening' },
        ],
        correctOptionId: 'a',
        explanation: { en: 'The officer says: أُحْضُرْ قَبْلَ سَاعَتَيْنِ.', ar: 'يجب الحضور قبل ساعتين من المغادرة.' },
      },
    ],
  },
];

export const BOOK1_CONVERSATION_SCENARIOS: ConversationScenario[] = [
  {
    id: 'bk1-conv-housing',
    direction: 'en-to-ar',
    level: 'A1',
    topic: 'Housing',
    title: { en: 'Unit 3: Asking About an Apartment', ar: 'الوحدة ٣: الاستفسار عن شقة' },
    description: {
      en: 'Speak with a landlord to ask about the number of rooms and floor level.',
      ar: 'تحدث مع المؤجر واسأل عن عدد الغرف والطابق.',
    },
    illustrationKey: 'housing',
    objectives: [
      { en: 'Request an apartment politely using أُرِيدُ... مِنْ فَضْلِكَ', ar: 'طلب شقة بأسلوب مهذب' },
      { en: 'Ask for the room count with كَمْ غُرْفَةً؟', ar: 'السؤال عن عدد الغرف' },
    ],
    partnerName: 'Landlord (الْمُؤَجِّرُ)',
    learnerRole: 'Tenant',
    usefulVocab: [
      { word: 'شَقَّةٌ', translation: 'apartment', transliteration: 'shaqqa' },
      { word: 'غُرْفَةٌ', translation: 'room', transliteration: 'ghurfa' },
      { word: 'الدَّوْرُ الْخَامِسُ', translation: 'fifth floor', transliteration: 'ad-dawr al-khāmis' },
    ],
    turns: [
      {
        id: 'h1',
        speaker: 'partner',
        speakerName: 'Landlord',
        text: 'وَعَلَيْكُمُ السَّلَامُ. أَيَّ خِدْمَةٍ؟',
        translation: 'And peace be upon you. How may I help you?',
      },
      {
        id: 'h2',
        speaker: 'learner',
        speakerName: 'You',
        text: '',
        translation: 'Ask for an apartment politely.',
        suggestedReplies: [
          {
            id: 'hr1',
            text: 'أُرِيدُ شَقَّةً، مِنْ فَضْلِكَ.',
            translation: 'I would like an apartment, please.',
            isBest: true,
            feedback: { en: 'Exact textbook phrase from Unit 3 Dialogue 2!', ar: 'عبارة مطابقة للوحدة الثالثة!' },
          },
          {
            id: 'hr2',
            text: 'الْغَدَاءُ عَلَى الْمَائِدَةِ.',
            translation: 'Lunch is on the table.',
            isBest: false,
            feedback: { en: 'That belongs in Unit 5 (Food), not renting housing.', ar: 'هذه عبارة للطعام وليست لاستئجار شقة.' },
          },
        ],
      },
      {
        id: 'h3',
        speaker: 'partner',
        speakerName: 'Landlord',
        text: 'لَدَيْنَا شَقَّةٌ جَمِيلَةٌ فِي الدَّوْرِ الْخَامِسِ.',
        translation: 'We have a beautiful apartment on the fifth floor.',
      },
      {
        id: 'h4',
        speaker: 'learner',
        speakerName: 'You',
        text: '',
        translation: 'Ask how many rooms are inside.',
        suggestedReplies: [
          {
            id: 'hr3',
            text: 'كَمْ غُرْفَةً فِي الشَّقَّةِ؟',
            translation: 'How many rooms are in the apartment?',
            isBest: true,
            feedback: { en: 'Great use of كَمْ + singular accusative!', ar: 'استخدام ممتاز لـ (كم) الاستفهامية!' },
          },
          {
            id: 'hr4',
            text: 'مَا لَوْنُ الْحَقِيبَةِ؟',
            translation: 'What color is the suitcase?',
            isBest: false,
            feedback: { en: 'Try asking about the number of rooms using كَمْ.', ar: 'حاول السؤال عن عدد الغرف باستخدام كم.' },
          },
        ],
      },
    ],
  },
  {
    id: 'bk1-conv-health',
    direction: 'en-to-ar',
    level: 'B1',
    topic: 'Health',
    title: { en: 'Unit 15: Visiting the Clinic', ar: 'الوحدة ١٥: في العيادة الطبية' },
    description: {
      en: 'Explain your symptoms and appointment time to a clinic doctor.',
      ar: 'اشرح أعراضك وموعدك للطبيب.',
    },
    illustrationKey: 'health',
    objectives: [
      { en: 'Describe pain with أَشْعُرُ بِأَلَمٍ شَدِيدٍ فِي...', ar: 'وصف مكان الألم' },
      { en: 'Confirm your appointment time clearly', ar: 'توضيح وقت الموعد' },
    ],
    partnerName: 'Doctor (الطَّبِيبُ)',
    learnerRole: 'Patient',
    usefulVocab: [
      { word: 'مَوْعِدِي', translation: 'my appointment', transliteration: 'mawʿidī' },
      { word: 'أَلَمٌ شَدِيدٌ', translation: 'severe pain', transliteration: 'alam shadīd' },
      { word: 'شَفَاكَ اللَّهُ', translation: 'may God heal you', transliteration: 'shafāka Allāh' },
    ],
    turns: [
      {
        id: 'c1',
        speaker: 'partner',
        speakerName: 'Doctor',
        text: 'أَهْلاً بِكَ. بِمَ تَشْعُرُ؟',
        translation: 'Welcome. What are you feeling?',
      },
      {
        id: 'c2',
        speaker: 'learner',
        speakerName: 'You',
        text: '',
        translation: 'Say you feel severe pain in your teeth.',
        suggestedReplies: [
          {
            id: 'cr1',
            text: 'أَشْعُرُ بِأَلَمٍ شَدِيدٍ فِي أَسْنَانِي.',
            translation: 'I feel severe pain in my teeth.',
            isBest: true,
            feedback: { en: 'Natural, accurate medical expression from Unit 15!', ar: 'تعبير صحيح ودقيق من الوحدة الخامسة عشرة!' },
          },
          {
            id: 'cr2',
            text: 'السَّمَاءُ تُمْطِرُ الْآنَ.',
            translation: 'It is raining now.',
            isBest: false,
            feedback: { en: 'Describe your physical symptom using أَشْعُرُ بِأَلَمٍ.', ar: 'اذكر مكان الألم باستخدام أشعر بألم.' },
          },
        ],
      },
      {
        id: 'c3',
        speaker: 'partner',
        speakerName: 'Doctor',
        text: 'مَتَى مَوْعِدُكَ مَعَ طَبِيبِ الْأَسْنَانِ؟',
        translation: 'When is your appointment with the dentist?',
      },
      {
        id: 'c4',
        speaker: 'learner',
        speakerName: 'You',
        text: '',
        translation: 'State your appointment is at 10 o’clock.',
        suggestedReplies: [
          {
            id: 'cr3',
            text: 'مَوْعِدِي السَّاعَةَ الْعَاشِرَةَ.',
            translation: 'My appointment is at ten o’clock.',
            isBest: true,
            feedback: { en: 'Clear and grammatically spotless!', ar: 'جملة واضحة وصحيحة تماماً!' },
          },
          {
            id: 'cr4',
            text: 'هِوَايَتِي الْقِرَاءَةُ.',
            translation: 'My hobby is reading.',
            isBest: false,
            feedback: { en: 'Give the time using مَوْعِدِي السَّاعَةَ...', ar: 'أجب بوقت الموعد.' },
          },
        ],
      },
    ],
  },
];
