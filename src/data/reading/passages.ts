import type { ReadingPassage } from '../../types';
import { BOOK1_READING_PASSAGES } from './book1Passages';

export const READING_PASSAGES: ReadingPassage[] = [
  // ==================== ARABIC (en-to-ar) ====================
  {
    id: 'read-ar-1',
    direction: 'en-to-ar',
    level: 'A1',
    topic: 'Daily Life',
    title: 'صَبَاحٌ هَادِئٌ فِي الْمَدِينَةِ',
    titleTranslation: 'A Quiet Morning in the City',
    readingTimeMin: 3,
    illustrationKey: 'cafe',
    imageUrl: '/src/assets/images/reading_quiet_morning_1797803189967.jpg',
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
    id: 'read-ar-3',
    direction: 'en-to-ar',
    level: 'A1',
    topic: 'Daily Life',
    title: 'فُطُورٌ صَبَاحِيٌّ مَعَ الْعَائِلَةِ',
    titleTranslation: 'Breakfast with the Family',
    readingTimeMin: 3,
    illustrationKey: 'breakfast',
    imageUrl: '/src/assets/images/reading_breakfast_1797803190216.jpg',
    paragraphs: [
      {
        target: 'فِي السَّاعَةِ السَّابِعَةِ صَبَاحاً، نَجْلِسُ مَعاً حَوْلَ الْمَائِدَةِ لِتَنَاوُلِ الْفُطُورِ.',
        translation: 'At seven o’clock in the morning, we sit together around the table to have breakfast.',
      },
      {
        target: 'عَلَى الْمَائِدَةِ خُبْزٌ طَازَجٌ، وَزَيْتُونٌ، وَجُبْنٌ، وَبَيْضٌ دَافِئٌ، وَطَمَاطِمُ مَعَ الْخِيَارِ.',
        translation: 'On the table there is fresh bread, olives, cheese, warm eggs, and tomatoes with cucumber.',
      },
      {
        target: 'أَبِي يَشْرَبُ الشَّايَ بِالنَّعْنَاعِ، وَأَنَا أُحِبُّ الْفُطُورَ اللَّذِيذَ قَبْلَ بَدْءِ الْيَوْمِ.',
        translation: 'My father drinks mint tea, and I love a delicious breakfast before starting the day.',
      },
    ],
    questions: [
      {
        id: 'rq-ar-3-1',
        question: { en: 'What time does the family eat breakfast?', ar: 'في أي ساعة تتناول العائلة الفطور؟' },
        options: [
          { id: 'a', text: 'At seven in the morning' },
          { id: 'b', text: 'At nine at night' },
          { id: 'c', text: 'At twelve noon' },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'The opening sentence reads: فِي السَّاعَةِ السَّابِعَةِ صَبَاحاً.',
          ar: 'الجملة الأولى تذكر أن الفطور في الساعة السابعة صباحاً.',
        },
      },
      {
        id: 'rq-ar-3-2',
        question: { en: 'What does the father drink?', ar: 'ماذا يشرب الأب؟' },
        options: [
          { id: 'a', text: 'Mint tea' },
          { id: 'b', text: 'Orange juice' },
          { id: 'c', text: 'Cold water' },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Paragraph 3 states: أَبِي يَشْرَبُ الشَّايَ بِالنَّعْنَاعِ.',
          ar: 'الفقرة الثالثة تذكر أن الأب يشرب الشاي بالنعناع.',
        },
      },
    ],
    keyVocabIds: ['ar-v-21', 'ar-v-22', 'ar-v-23', 'ar-v-24', 'ar-v-11'],
  },
  {
    id: 'read-ar-4',
    direction: 'en-to-ar',
    level: 'A1',
    topic: 'School',
    title: 'يَوْمٌ جَمِيلٌ فِي الْمَدْرَسَةِ',
    titleTranslation: 'A Great Day at School',
    readingTimeMin: 3,
    illustrationKey: 'school',
    imageUrl: '/src/assets/images/reading_school_1797803188912.jpg',
    paragraphs: [
      {
        target: 'أَذْهَبُ إِلَى الْمَدْرَسَةِ فِي السَّاعَةِ الثَّامِنَةِ صَبَاحاً، وَأَحْمِلُ حَقِيبَتِي وَفِيهَا الْكُتُبُ وَالْأَقْلَامُ.',
        translation: 'I go to school at eight in the morning, carrying my bag with my books and pens inside.',
      },
      {
        target: 'صَفُّنَا مُشْرِقٌ وَهَادِئٌ، وَلَهُ نَوَافِذُ كَبِيرَةٌ تَدْخُلُ مِنْهَا الشَّمْسُ كُلَّ صَبَاحٍ.',
        translation: 'Our classroom is bright and quiet, with large windows where the sun enters every morning.',
      },
      {
        target: 'فِي الدَّرْسِ الْأَوَّلِ، نَقْرَأُ مَعَ الْمُعَلِّمَةِ ثُمَّ أَكْتُبُ الْكَلِمَاتِ الْجَدِيدَةَ فِي دَفْتَرِي.',
        translation: 'In the first lesson, we read with the teacher, and then I write the new words in my notebook.',
      },
    ],
    questions: [
      {
        id: 'rq-ar-4-1',
        question: { en: 'What does the student carry in the bag?', ar: 'ماذا يحمل الطالب في حقيبته؟' },
        options: [
          { id: 'a', text: 'Books and pens' },
          { id: 'b', text: 'Bread and olives' },
          { id: 'c', text: 'A train ticket' },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Paragraph 1 says: وَأَحْمِلُ حَقِيبَتِي وَفِيهَا الْكُتُبُ وَالْأَقْلَامُ.',
          ar: 'تذكر الفقرة الأولى أن الحقيبة فيها الكتب والأقلام.',
        },
      },
      {
        id: 'rq-ar-4-2',
        question: { en: 'What does the student write in the notebook?', ar: 'ماذا يكتب الطالب في دفتره؟' },
        options: [
          { id: 'a', text: 'The new words' },
          { id: 'b', text: 'A shopping list' },
          { id: 'c', text: 'A travel plan' },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Paragraph 3 states: أَكْتُبُ الْكَلِمَاتِ الْجَدِيدَةَ فِي دَفْتَرِي.',
          ar: 'توضح الفقرة الثالثة أنه يكتب الكلمات الجديدة في دفتره.',
        },
      },
    ],
    keyVocabIds: ['ar-v-25', 'ar-v-26', 'ar-v-27', 'ar-v-28', 'ar-v-13'],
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
    imageUrl: '/src/assets/images/reading_old_market_1797803190203.jpg',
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
    id: 'read-ar-5',
    direction: 'en-to-ar',
    level: 'A2',
    topic: 'Education',
    title: 'سَاعَةُ الْقِرَاءَةِ فِي الْمَكْتَبَةِ',
    titleTranslation: 'An Hour in the Library',
    readingTimeMin: 4,
    illustrationKey: 'library',
    imageUrl: '/src/assets/images/reading_library_books_1797803191604.jpg',
    paragraphs: [
      {
        target: 'بَعْدَ انْتِهَاءِ الدُّرُوسِ، أَذْهَبُ إِلَى الْمَكْتَبَةِ الْكَبِيرَةِ قُرْبَ الْمَدْرَسَةِ.',
        translation: 'After classes end, I go to the big library near the school.',
      },
      {
        target: 'الْمَكَانُ هَادِئٌ وَمُمْتَلِئٌ بِالْكُتُبِ الْمُفِيدَةِ. أَجْلِسُ عِنْدَ الطَّاوِلَةِ الْخَشَبِيَّةِ وَأَقْرَأُ قِصَّةً قَصِيرَةً.',
        translation: 'The place is quiet and full of useful books. I sit at the wooden table and read a short story.',
      },
      {
        target: 'الْقِرَاءَةُ كُلَّ يَوْمٍ تُسَاعِدُنِي عَلَى فَهْمِ الْعَرَبِيَّةِ وَكِتَابَةِ جُمَلٍ صَحِيحَةٍ.',
        translation: 'Reading every day helps me understand Arabic and write correct sentences.',
      },
    ],
    questions: [
      {
        id: 'rq-ar-5-1',
        question: { en: 'When does the narrator visit the library?', ar: 'متى يزور الكاتب المكتبة؟' },
        options: [
          { id: 'a', text: 'After classes end' },
          { id: 'b', text: 'Before breakfast' },
          { id: 'c', text: 'Late at midnight' },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'The passage opens with: بَعْدَ انْتِهَاءِ الدُّرُوسِ.',
          ar: 'تذكر الفقرة الأولى أنه يذهب بعد انتهاء الدروس.',
        },
      },
    ],
    keyVocabIds: ['ar-v-6', 'ar-v-20', 'ar-v-18', 'ar-v-25'],
  },

  ...BOOK1_READING_PASSAGES,
];
