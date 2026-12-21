import type { ReadingPassage } from '../../types';

export const BOOK1_READING_PASSAGES: ReadingPassage[] = [
  {
    id: 'bk1-read-housing',
    direction: 'en-to-ar',
    level: 'A1',
    topic: 'Housing',
    title: 'شَقَّةُ أَحْمَدَ فِي حَيِّ الْمَطَارِ',
    titleTranslation: 'Ahmed’s Apartment in the Airport District (Unit 3)',
    readingTimeMin: 3,
    illustrationKey: 'housing',
    paragraphs: [
      {
        target: 'يَسْكُنُ أَحْمَدُ فِي شَقَّةٍ جَمِيلَةٍ فِي حَيِّ الْمَطَارِ، فِي الدَّوْرِ الثَّالِثِ.',
        translation: 'Ahmed lives in a beautiful apartment in the airport district, on the third floor.',
      },
      {
        target: 'فِي الشَّقَّةِ خَمْسُ غُرَفٍ: غُرْفَةُ النَّوْمِ، وَغُرْفَةُ الْجُلُوسِ، وَالْمَطْبَخُ، وَالْحَمَّامُ، وَغُرْفَةُ الْقِرَاءَةِ.',
        translation: 'In the apartment there are five rooms: the bedroom, living room, kitchen, bathroom, and reading room.',
      },
      {
        target: 'فِي غُرْفَةِ الْجُلُوسِ أَرِيكَةٌ وَسَجَّادَةٌ، وَفِي الْمَطْبَخِ فُرْنٌ وَثَلَّاجَةٌ.',
        translation: 'In the living room there is a sofa and a rug, and in the kitchen there is an oven and a refrigerator.',
      },
    ],
    questions: [
      {
        id: 'bk1-rq-h1',
        question: { en: 'Which floor does Ahmed live on?', ar: 'في أي دور يسكن أحمد؟' },
        options: [
          { id: 'a', text: 'The third floor' },
          { id: 'b', text: 'The fifth floor' },
          { id: 'c', text: 'The first floor' },
        ],
        correctOptionId: 'a',
        explanation: { en: 'Paragraph 1 states: فِي الدَّوْرِ الثَّالِثِ.', ar: 'يسكن أحمد في الدور الثالث.' },
      },
    ],
    keyVocabIds: ['bk1-v-014', 'bk1-v-015', 'bk1-v-017', 'bk1-v-018'],
  },
  {
    id: 'bk1-read-weather',
    direction: 'en-to-ar',
    level: 'A2',
    topic: 'Weather',
    title: 'الْفُصُولُ الْأَرْبَعَةُ وَالْجَوُّ',
    titleTranslation: 'The Four Seasons & Weather (Unit 10)',
    readingTimeMin: 4,
    illustrationKey: 'weather',
    paragraphs: [
      {
        target: 'فِي فَصْلِ الرَّبِيعِ يَذْهَبُ حَازِمٌ إِلَى الْبَرِّ وَيُحْضِرُ الْخَيْمَةَ وَالسَّجَّادَةَ وَالطَّعَامَ.',
        translation: 'In spring Hazim goes to the countryside and brings the tent, rug, and food.',
      },
      {
        target: 'فِي فَصْلِ الْخَرِيفِ تُمْطِرُ السَّمَاءُ، وَفِي الشِّتَاءِ تَكُونُ دَرَجَةُ الْحَرَارَةِ فِي لَنْدَنَ تَحْتَ الصِّفْرِ.',
        translation: 'In autumn the sky rains, and in winter the temperature in London is below zero.',
      },
      {
        target: 'أَمَّا فِي الرِّيَاضِ فَكَانَ الْجَوُّ حَارّاً وَالْآنَ مُعْتَدِلٌ.',
        translation: 'As for Riyadh, the weather was hot and now it is mild.',
      },
    ],
    questions: [
      {
        id: 'bk1-rq-w1',
        question: { en: 'Where does Hazim go in spring?', ar: 'أين يذهب حازم في فصل الربيع؟' },
        options: [
          { id: 'a', text: 'To the countryside/desert (الْبَرّ)' },
          { id: 'b', text: 'To the airport (الْمَطَار)' },
          { id: 'c', text: 'To the hospital (الْمُسْتَشْفَى)' },
        ],
        correctOptionId: 'a',
        explanation: { en: 'The text states: يَذْهَبُ حَازِمٌ إِلَى الْبَرِّ.', ar: 'يذهب حازم إلى البر.' },
      },
    ],
    keyVocabIds: ['bk1-v-054', 'bk1-v-055', 'bk1-v-057', 'bk1-v-058'],
  },
  {
    id: 'bk1-read-eids',
    direction: 'en-to-ar',
    level: 'B1',
    topic: 'Vacation',
    title: 'عِيدَانِ فِي الْإِسْلَامِ',
    titleTranslation: 'Two Eids in Islam (Unit 16)',
    readingTimeMin: 4,
    illustrationKey: 'vacation',
    paragraphs: [
      {
        target: 'فِي الْإِسْلَامِ عِيدَانِ: عِيدُ الْفِطْرِ وَعِيدُ الْأَضْحَى.',
        translation: 'In Islam there are two Eids: Eid al-Fitr and Eid al-Adha.',
      },
      {
        target: 'يَأْتِي عِيدُ الْفِطْرِ فِي الْيَوْمِ الْأَوَّلِ مِنْ شَوَّالٍ بَعْدَ رَمَضَانَ، وَيُعْطِي الْمُسْلِمُونَ زَكَاةَ الْفِطْرِ.',
        translation: 'Eid al-Fitr comes on the first day of Shawwāl after Ramadan, and Muslims give Zakat al-Fitr.',
      },
      {
        target: 'وَيَأْتِي عِيدُ الْأَضْحَى فِي الْيَوْمِ الْعَاشِرِ مِنْ ذِي الْحِجَّةِ، فَنَزُورُ الْأَهْلَ وَالْأَصْدِقَاءَ وَنَشْعُرُ بِالسُّرُورِ.',
        translation: 'Eid al-Adha comes on the tenth day of Dhū al-Ḥijjah, so we visit family and friends and feel joy.',
      },
    ],
    questions: [
      {
        id: 'bk1-rq-e1',
        question: { en: 'When is Eid al-Fitr celebrated?', ar: 'متى يأتي عيد الفطر؟' },
        options: [
          { id: 'a', text: 'First day of Shawwāl' },
          { id: 'b', text: 'Tenth day of Dhū al-Ḥijjah' },
          { id: 'c', text: 'First day of Muḥarram' },
        ],
        correctOptionId: 'a',
        explanation: { en: 'Paragraph 2: فِي الْيَوْمِ الْأَوَّلِ مِنْ شَوَّالٍ.', ar: 'يأتي عيد الفطر في أول يوم من شوال.' },
      },
    ],
    keyVocabIds: ['bk1-v-080', 'bk1-v-081', 'bk1-v-090'],
  },
];
