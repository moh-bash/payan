import type { ReadingPassage } from '../../types';

export const READING_PASSAGES: ReadingPassage[] = [
  {
    id: 'read-ar-1',
    direction: 'en-to-ar',
    level: 'A1',
    topic: 'Daily Routine',
    title: 'صَبَاحٌ هَادِئٌ فِي الْمَدِينَةِ',
    titleTranslation: 'A Quiet Morning in the City',
    readingTimeMin: 3,
    illustrationKey: 'cafe',
    paragraphs: [
      {
        target: 'مَرْحَباً، اِسْمِي لَيْلَى. أَسْكُنُ فِي مَدِينَةٍ هَادِئَةٍ وَجَمِيلَةٍ قُرْبَ الْجَامِعَةِ.',
        translation: 'Hello, my name is Layla. I live in a quiet and beautiful city near the university.',
      },
      {
        target: 'كُلَّ صَبَاحٍ، أَشْرَبُ الْقَهْوَةَ فِي الْبَيْتِ وَأَقْرَأُ كِتَاباً مُفِيداً قَبْلَ الدَّرْسِ.',
        translation: 'Every morning, I drink coffee at home and read a useful book before class.',
      },
      {
        target: 'أَنَا أُحِبُّ تَعَلُّمَ اللُّغَةِ الْعَرَبِيَّةِ وَالْحَدِيثَ مَعَ صَدِيقِي فِي الْمَكْتَبَةِ.',
        translation: 'I love learning the Arabic language and talking with my friend in the library.',
      },
    ],
    questions: [
      {
        id: 'rq-ar-1-1',
        question: { en: 'Where does Layla live?', ar: 'أين تسكن ليلى؟' },
        options: [
          { id: 'a', text: 'In a quiet city near the university' },
          { id: 'b', text: 'Inside the airport' },
          { id: 'c', text: 'In a small village far away' },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'The first paragraph states: أَسْكُنُ فِي مَدِينَةٍ هَادِئَةٍ وَجَمِيلَةٍ قُرْبَ الْجَامِعَةِ.',
          ar: 'الفقرة الأولى تذكر أنها تسكن في مدينة هادئة قرب الجامعة.',
        },
      },
      {
        id: 'rq-ar-1-2',
        question: { en: 'What does Layla do every morning before class?', ar: 'ماذا تفعل ليلى كل صباح قبل الدرس؟' },
        options: [
          { id: 'a', text: 'She drinks coffee and reads a book' },
          { id: 'b', text: 'She goes to the market' },
          { id: 'c', text: 'She travels by train' },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Paragraph 2: أَشْرَبُ الْقَهْوَةَ فِي الْبَيْتِ وَأَقْرَأُ كِتَاباً مُفِيداً.',
          ar: 'الفقرة الثانية تذكر أنها تشرب القهوة وتقرأ كتاباً مفيداً.',
        },
      },
    ],
    keyVocabIds: ['ar-v-10', 'ar-v-14', 'ar-v-6', 'ar-v-20'],
  },
  {
    id: 'read-ar-2',
    direction: 'en-to-ar',
    level: 'A2',
    topic: 'Travel',
    title: 'زِيَارَةُ السُّوقِ الْقَدِيمِ',
    titleTranslation: 'Visiting the Old Market',
    readingTimeMin: 4,
    illustrationKey: 'travel',
    paragraphs: [
      {
        target: 'فِي يَوْمِ الْجُمُعَةِ، ذَهَبْتُ مَعَ صَدِيقِي إِلَى السُّوقِ الْقَدِيمِ فِي وَسَطِ الْمَدِينَةِ.',
        translation: 'On Friday, I went with my friend to the old market in the city center.',
      },
      {
        target: 'شَرِبْنَا الشَّايَ وَأَكَلْنَا خُبْزاً طَازَجاً، ثُمَّ اشْتَرَيْنَا كِتَاباً جَدِيداً لِلُّغَةِ الْعَرَبِيَّةِ.',
        translation: 'We drank tea and ate fresh bread, then we bought a new Arabic language book.',
      },
    ],
    questions: [
      {
        id: 'rq-ar-2-1',
        question: { en: 'What did they buy at the market?', ar: 'ماذا اشتريا من السوق؟' },
        options: [
          { id: 'a', text: 'A new Arabic language book' },
          { id: 'b', text: 'A train ticket' },
          { id: 'c', text: 'A blue pen' },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'The passage says: ثُمَّ اشْتَرَيْنَا كِتَاباً جَدِيداً لِلُّغَةِ الْعَرَبِيَّةِ.',
          ar: 'اشترى الصديقان كتاباً جديداً للغة العربية.',
        },
      },
    ],
    keyVocabIds: ['ar-v-19', 'ar-v-11', 'ar-v-16', 'ar-v-6'],
  },
  {
    id: 'read-en-1',
    direction: 'ar-to-en',
    level: 'A1',
    topic: 'Daily Routine',
    title: 'A Quiet Morning in the Neighborhood',
    titleTranslation: 'صَبَاحٌ هَادِئٌ فِي الْحَيِّ',
    readingTimeMin: 3,
    illustrationKey: 'cafe',
    paragraphs: [
      {
        target: 'My name is Omar, and I live in a quiet neighborhood near the city library.',
        translation: 'اسْمِي عُمَرُ، وَأَعِيشُ فِي حَيٍّ هَادِئٍ بِالْقُرْبِ مِنْ مَكْتَبَةِ الْمَدِينَةِ.',
      },
      {
        target: 'Every morning, I drink coffee at home and read a new book for twenty minutes.',
        translation: 'كُلَّ صَبَاحٍ، أَشْرَبُ الْقَهْوَةَ فِي الْمَنْزِلِ وَأَقْرَأُ كِتَاباً جَدِيداً لِمُدَّةِ عِشْرِينَ دَقِيقَةً.',
      },
      {
        target: 'I study English every day because I want to improve my speaking skills for work.',
        translation: 'أَدْرُسُ اللُّغَةَ الْإِنْجِلِيزِيَّةَ كُلَّ يَوْمٍ لِأَنَّنِي أُرِيدُ تَحْسِينَ مَهَارَاتِ التَّحَدُّثِ لِلْعَمَلِ.',
      },
    ],
    questions: [
      {
        id: 'rq-en-1-1',
        question: { en: 'Why does Omar study English every day?', ar: 'لماذا يدرس عمر الإنجليزية كل يوم؟' },
        options: [
          { id: 'a', text: 'To improve his speaking skills for work' },
          { id: 'b', text: 'To buy bread at the airport' },
          { id: 'c', text: 'Because the library is closed' },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Paragraph 3 explains he wants to improve his speaking skills for work.',
          ar: 'الفقرة الثالثة توضح أنه يريد تحسين مهارات التحدث من أجل العمل.',
        },
      },
      {
        id: 'rq-en-1-2',
        question: { en: 'How long does he read each morning?', ar: 'كم مدة قراءته كل صباح؟' },
        options: [
          { id: 'a', text: 'Twenty minutes' },
          { id: 'b', text: 'Two hours' },
          { id: 'c', text: 'Five minutes' },
        ],
        correctOptionId: 'a',
        explanation: {
          en: '"for twenty minutes" appears at the end of paragraph 2.',
          ar: 'ورد في الفقرة الثانية أنه يقرأ لمدة عشرين دقيقة.',
        },
      },
    ],
    keyVocabIds: ['en-v-15', 'en-v-10', 'en-v-14', 'en-v-7'],
  },
  {
    id: 'read-en-2',
    direction: 'ar-to-en',
    level: 'B1',
    topic: 'Work & Travel',
    title: 'An Early Flight to London',
    titleTranslation: 'رِحْلَةٌ مُبَكِّرَةٌ إِلَى لَنْدَنَ',
    readingTimeMin: 4,
    illustrationKey: 'travel',
    paragraphs: [
      {
        target: 'Although my schedule was full this week, I booked an early ticket and arrived at the airport two hours before departure.',
        translation: 'عَلَى الرَّغْمِ مِنْ أَنَّ جَدْوَلِي كَانَ مُمْتَلِئاً هٰذَا الْأُسْبُوعَ، حَجَزْتُ تَذْكِرَةً مُبَكِّرَةً وَوَصَلْتُ إِلَى الْمَطَارِ قَبْلَ الْإِقْلَاعِ بِسَاعَتَيْنِ.',
      },
      {
        target: 'The staff were friendly and helped me find the correct gate quickly. I felt calm and ready for the trip.',
        translation: 'كَانَ الْمُوَظَّفُونَ وَدُودِينَ وَسَاعَدُونِي فِي الْعُثُورِ عَلَى الْبَوَّابَةِ الصَّحِيحَةِ بِسُرْعَةٍ. شَعَرْتُ بِالْهُدُوءِ وَالِاسْتِعْدَادِ لِلرِّحْلَةِ.',
      },
    ],
    questions: [
      {
        id: 'rq-en-2-1',
        question: { en: 'What does "Although" introduce in the first sentence?', ar: 'ما وظيفة كلمة Although في الجملة الأولى؟' },
        options: [
          { id: 'a', text: 'A contrast between a full schedule and arriving early' },
          { id: 'b', text: 'A time of day' },
          { id: 'c', text: 'A polite request' },
        ],
        correctOptionId: 'a',
        explanation: {
          en: '"Although" signals contrast (عَلَى الرَّغْمِ مِنْ أَنَّ).',
          ar: 'كلمة Although تُستخدم للتعبير عن التناقض أو الاستدراك.',
        },
      },
    ],
    keyVocabIds: ['en-v-16', 'en-v-13', 'en-v-11', 'en-v-12'],
  },
];
