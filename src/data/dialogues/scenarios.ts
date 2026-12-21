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
  ...BOOK1_CONVERSATION_SCENARIOS,
];
