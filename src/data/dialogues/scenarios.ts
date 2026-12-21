import type { ConversationScenario, ListeningTrack } from '../../types';
import { BOOK1_CONVERSATION_SCENARIOS, BOOK1_LISTENING_TRACKS } from './book1Scenarios';

export const LISTENING_TRACKS: ListeningTrack[] = [
  {
    id: 'lis-ar-1',
    direction: 'en-to-ar',
    level: 'A0',
    topic: 'Greetings',
    title: { en: 'Morning Greetings at Work', ar: 'تحيات الصباح في العمل' },
    durationLabel: '0:35',
    kind: 'dialogue',
    lines: [
      { speaker: 'Nadia', text: 'صَبَاحُ الْخَيْرِ يَا أَحْمَدُ، كَيْفَ حَالُكَ؟', translation: 'Good morning Ahmed, how are you?' },
      { speaker: 'Ahmed', text: 'صَبَاحُ النُّورِ يَا نَادِيَةُ، أَنَا بِخَيْرٍ، شُكْراً لَكِ.', translation: 'Good morning Nadia, I am well, thank you.' },
      { speaker: 'Nadia', text: 'هَلْ تُرِيدُ قَهْوَةً أَوْ مَاءً؟', translation: 'Would you like coffee or water?' },
      { speaker: 'Ahmed', text: 'قَهْوَةً، مِنْ فَضْلِكِ.', translation: 'Coffee, please.' },
    ],
    questions: [
      {
        id: 'lq-ar-1-1',
        question: { en: 'What does Ahmed choose to drink?', ar: 'ماذا اختار أحمد أن يشرب؟' },
        options: [
          { id: 'a', text: 'Coffee (قَهْوَةً)' },
          { id: 'b', text: 'Water (مَاءً)' },
          { id: 'c', text: 'Milk (حَلِيباً)' },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Ahmed replies: قَهْوَةً، مِنْ فَضْلِكِ (Coffee, please).',
          ar: 'أجاب أحمد: قَهْوَةً، مِنْ فَضْلِكِ.',
        },
      },
    ],
  },
  {
    id: 'lis-en-1',
    direction: 'ar-to-en',
    level: 'A1',
    topic: 'Café',
    title: { en: 'Ordering Coffee & Bread', ar: 'طلب القهوة والخبز' },
    durationLabel: '0:40',
    kind: 'dialogue',
    lines: [
      { speaker: 'Barista', text: 'Good morning! Welcome to Bayān Café. What can I get for you?', translation: 'صَبَاحُ الْخَيْرِ! مَرْحَباً بِكُمْ فِي مَقْهَى بَيَان. مَاذَا تَرْغَبُ؟' },
      { speaker: 'Karim', text: 'Hello! Could I have a coffee and a glass of water, please?', translation: 'مَرْحَباً! هَلْ يُمْكِنُنِي الْحُصُولُ عَلَى قَهْوَةٍ وَكُوبِ مَاءٍ مِنْ فَضْلِكَ؟' },
      { speaker: 'Barista', text: 'Of course! Anything else today?', translation: 'بِالتَّأْكِيدِ! هَلْ هُنَاكَ أَيُّ شَيْءٍ آخَرَ الْيَوْمَ؟' },
      { speaker: 'Karim', text: 'No, thank you very much.', translation: 'لَا، شُكْراً جَزِيلاً.' },
    ],
    questions: [
      {
        id: 'lq-en-1-1',
        question: { en: 'What did Karim order?', ar: 'ماذا طلب كريم؟' },
        options: [
          { id: 'a', text: 'A coffee and a glass of water' },
          { id: 'b', text: 'Two teas and bread' },
          { id: 'c', text: 'Only water' },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Karim clearly asks for "a coffee and a glass of water, please".',
          ar: 'طلب كريم قهوة وكوباً من الماء.',
        },
      },
    ],
  },
  {
    id: 'lis-en-2',
    direction: 'ar-to-en',
    level: 'A2',
    topic: 'Travel',
    title: { en: 'Finding the Airport Gate', ar: 'الوصول إلى بوابة المطار' },
    durationLabel: '0:35',
    kind: 'sentences',
    lines: [
      { text: 'Excuse me, where is the train to the airport?', translation: 'عَفْواً، أَيْنَ الْقِطَارُ الْمُتَّجِهُ إِلَى الْمَطَارِ؟' },
      { text: 'The next train leaves in ten minutes from platform three.', translation: 'يُغَادِرُ الْقِطَارُ التَّالِي خِلَالَ عَشْرِ دَقَائِقَ مِنَ الرَّصِيفِ رَقْمِ ثَلَاثَة.' },
      { text: 'Thank you for your help!', translation: 'شُكْراً عَلَى مُسَاعَدَتِكَ!' },
    ],
    questions: [
      {
        id: 'lq-en-2-1',
        question: { en: 'Which platform does the airport train leave from?', ar: 'من أي رصيف يغادر قطار المطار؟' },
        options: [
          { id: 'a', text: 'Platform 3' },
          { id: 'b', text: 'Platform 1' },
          { id: 'c', text: 'Platform 10' },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'The announcement states "leaves in ten minutes from platform three".',
          ar: 'يغادر القطار من الرصيف رقم ثلاثة.',
        },
      },
    ],
  },
  ...BOOK1_LISTENING_TRACKS,
];

export const CONVERSATION_SCENARIOS: ConversationScenario[] = [
  {
    id: 'conv-ar-1',
    direction: 'en-to-ar',
    level: 'A0',
    topic: 'Meeting Someone',
    title: { en: 'First Meeting at the Library', ar: 'أول لقاء في المكتبة' },
    description: {
      en: 'Greet a classmate politely, share your name, and say where you study.',
      ar: 'حيّ زميلك وعرّف باسمك ومكان دراستك.',
    },
    illustrationKey: 'greeting',
    objectives: [
      { en: 'Respond warmly to a greeting', ar: 'الرد بلطف على التحية' },
      { en: 'Introduce your name using اِسْمِي', ar: 'التعريف باسمك' },
    ],
    partnerName: 'Rami (رَامِي)',
    learnerRole: 'New Student',
    usefulVocab: [
      { word: 'مَرْحَباً', translation: 'Hello', transliteration: 'marḥaban' },
      { word: 'اِسْمِي', translation: 'My name is', transliteration: 'ismī' },
      { word: 'تَشَرَّفْنَا', translation: 'Pleased to meet you', transliteration: 'tasharrafnā' },
    ],
    turns: [
      {
        id: 't1',
        speaker: 'partner',
        speakerName: 'Rami',
        text: 'مَرْحَباً! أَنَا رَامِي. مَا اسْمُكَ؟',
        translation: 'Hello! I am Rami. What is your name?',
        transliteration: 'Marḥaban! Anā Rāmī. Mā ismuka?',
      },
      {
        id: 't2',
        speaker: 'learner',
        speakerName: 'You',
        text: '',
        translation: 'Introduce yourself politely.',
        suggestedReplies: [
          {
            id: 'r1',
            text: 'أَهْلاً يَا رَامِي! اِسْمِي سَامِي، تَشَرَّفْنَا.',
            translation: 'Welcome Rami! My name is Sami, pleased to meet you.',
            isBest: true,
            feedback: { en: 'Natural, warm, and grammatically spot-on!', ar: 'رد طبيعي ومهذب وصحيح نحوياً.' },
          },
          {
            id: 'r2',
            text: 'أُرِيدُ قَهْوَةً وَخُبْزاً.',
            translation: 'I want coffee and bread.',
            isBest: false,
            feedback: { en: 'That is useful at a café, not when someone asks your name.', ar: 'هذه العبارة للمقهى وليست للتعارف.' },
          },
        ],
      },
      {
        id: 't3',
        speaker: 'partner',
        speakerName: 'Rami',
        text: 'تَشَرَّفْنَا يَا سَامِي! هَلْ تَدْرُسُ فِي الْجَامِعَةِ؟',
        translation: 'Pleased to meet you Sami! Do you study at the university?',
        transliteration: 'Tasharrafnā yā Sāmī! Hal tadrusu fī al-jāmiʿati?',
      },
      {
        id: 't4',
        speaker: 'learner',
        speakerName: 'You',
        text: '',
        translation: 'Confirm and mention Arabic.',
        suggestedReplies: [
          {
            id: 'r3',
            text: 'نَعَمْ، أَدْرُسُ اللُّغَةَ الْعَرَبِيَّةَ كُلَّ يَوْمٍ.',
            translation: 'Yes, I study the Arabic language every day.',
            isBest: true,
            feedback: { en: 'Excellent use of نَعَمْ and the first-person verb أَدْرُسُ.', ar: 'استخدام ممتاز لـ نَعَمْ والفعل أَدْرُسُ.' },
          },
          {
            id: 'r4',
            text: 'شُكْراً، السُّوقُ كَبِيرٌ.',
            translation: 'Thank you, the market is big.',
            isBest: false,
            feedback: { en: 'Try answering the yes/no question with نَعَمْ or لَا.', ar: 'حاول الإجابة بـ نَعَمْ أو لَا.' },
          },
        ],
      },
    ],
  },
  {
    id: 'conv-en-1',
    direction: 'ar-to-en',
    level: 'A1',
    topic: 'At a Café',
    title: { en: 'Ordering at a Coffee Shop', ar: 'الطلب في المقهى' },
    description: {
      en: 'Practice ordering politely, asking about the menu, and thanking the staff.',
      ar: 'تدرّب على الطلب بلباقة والسؤال عن القائمة وشكر الموظف.',
    },
    illustrationKey: 'cafe',
    objectives: [
      { en: 'Order drinks using "Could I have…?"', ar: 'طلب المشروبات باستخدام Could I have' },
      { en: 'Close the exchange politely', ar: 'إنهاء المحادثة بأدب' },
    ],
    partnerName: 'Maya (Barista)',
    learnerRole: 'Customer',
    usefulVocab: [
      { word: 'Could I have…', translation: 'هَلْ يُمْكِنُنِي الْحُصُولُ عَلَى…', transliteration: 'كود آي هاف' },
      { word: 'Menu', translation: 'قَائِمَةُ الطَّعَامِ', transliteration: 'مينيو' },
      { word: 'Please', translation: 'مِنْ فَضْلِكَ', transliteration: 'بليز' },
    ],
    turns: [
      {
        id: 't1',
        speaker: 'partner',
        speakerName: 'Maya',
        text: 'Good morning! What can I get for you today?',
        translation: 'صَبَاحُ الْخَيْرِ! مَاذَا يُمْكِنُنِي أَنْ أُقَدِّمَ لَكَ الْيَوْمَ؟',
      },
      {
        id: 't2',
        speaker: 'learner',
        speakerName: 'You',
        text: '',
        translation: 'اطلب قهوة أو ماءً بأسلوب مهذب.',
        suggestedReplies: [
          {
            id: 'r1',
            text: 'Could I have a coffee and a glass of water, please?',
            translation: 'هَلْ يُمْكِنُنِي الْحُصُولُ عَلَى قَهْوَةٍ وَكُوبِ مَاءٍ مِنْ فَضْلِكِ؟',
            isBest: true,
            feedback: { en: 'Polite and natural phrasing!', ar: 'أسلوب لبق وطبيعي جداً في الإنجليزية!' },
          },
          {
            id: 'r2',
            text: 'Give coffee now.',
            translation: 'أعطني قهوة الآن.',
            isBest: false,
            feedback: { en: 'Too direct. Add "Could I have… please?" for politeness.', ar: 'العبارة مباشرة جداً؛ أضف Could I have و please.' },
          },
        ],
      },
      {
        id: 't3',
        speaker: 'partner',
        speakerName: 'Maya',
        text: 'Of course! Anything else with that?',
        translation: 'بِالتَّأْكِيدِ! هَلْ تُرِيدُ أَيَّ شَيْءٍ آخَرَ؟',
      },
      {
        id: 't4',
        speaker: 'learner',
        speakerName: 'You',
        text: '',
        translation: 'اشكرها بلطف وأغلق الطلب.',
        suggestedReplies: [
          {
            id: 'r3',
            text: 'No, that is all. Thank you so much!',
            translation: 'لَا، هٰذَا كُلُّ شَيْءٍ. شُكْراً جَزِيلاً!',
            isBest: true,
            feedback: { en: 'Warm, concise, and natural.', ar: 'رد لطيف ومختصر وطبيعي.' },
          },
          {
            id: 'r4',
            text: 'Where is the airport?',
            translation: 'أين المطار؟',
            isBest: false,
            feedback: { en: 'That changes the topic suddenly. Respond to "Anything else?" first.', ar: 'هذه إجابة غير متصلة بسؤالها.' },
          },
        ],
      },
    ],
  },
  ...BOOK1_CONVERSATION_SCENARIOS,
];
