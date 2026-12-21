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

  // ==================== ENGLISH (ar-to-en) ====================
  {
    id: 'read-en-1',
    direction: 'ar-to-en',
    level: 'A1',
    topic: 'Daily Life',
    title: 'A Quiet Morning in the Neighborhood',
    titleTranslation: 'صَبَاحٌ هَادِئٌ فِي الْحَيِّ',
    readingTimeMin: 3,
    illustrationKey: 'cafe',
    imageUrl: '/src/assets/images/reading_quiet_morning_1797803189967.jpg',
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
    id: 'read-en-3',
    direction: 'ar-to-en',
    level: 'A1',
    topic: 'Daily Life',
    title: 'Breakfast at the Kitchen Table',
    titleTranslation: 'وُجْبَةُ الْفُطُورِ عَلَى مَائِدَةِ الْمَطْبَخِ',
    readingTimeMin: 3,
    illustrationKey: 'breakfast',
    imageUrl: '/src/assets/images/reading_breakfast_1797803190216.jpg',
    paragraphs: [
      {
        target: 'Every morning at seven, my family meets around the kitchen table for breakfast.',
        translation: 'كُلَّ صَبَاحٍ فِي السَّاعَةِ السَّابِعَةِ، تَجْتَمِعُ عَائِلَتِي حَوْلَ طَاوِلَةِ الْمَطْبَخِ لِتَنَاوُلِ الْفُطُورِ.',
      },
      {
        target: 'We share warm fresh bread, olives, soft cheese, boiled eggs, and sliced tomatoes.',
        translation: 'نَتَشَارَكُ الْخُبْزَ الطَّازَجَ الدَّافِئَ، وَالزَّيْتُونَ، وَالْجُبْنَ الطَّرِيَّ، وَالْبَيْضَ الْمَسْلُوقَ، وَشَرَائِحَ الطَّمَاطِمِ.',
      },
      {
        target: 'My father pours hot mint tea, and we talk happily before leaving for work and school.',
        translation: 'يَصُبُّ أَبِي الشَّايَ السَّاخِنَ بِالنَّعْنَاعِ، وَنَتَحَدَّثُ بِسَعَادَةٍ قَبْلَ الْخُرُوجِ إِلَى الْعَمَلِ وَالْمَدْرَسَةِ.',
      },
    ],
    questions: [
      {
        id: 'rq-en-3-1',
        question: { en: 'Where does the family meet for breakfast?', ar: 'أين تجتمع العائلة لتناول الفطور؟' },
        options: [
          { id: 'a', text: 'Around the kitchen table' },
          { id: 'b', text: 'At the train station' },
          { id: 'c', text: 'Inside the library' },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Paragraph 1 states they meet around the kitchen table.',
          ar: 'الفقرة الأولى تذكر أنهم يجتمعون حول طاولة المطبخ.',
        },
      },
      {
        id: 'rq-en-3-2',
        question: { en: 'What drink does the father pour?', ar: 'أي مشروب يصبّه الأب؟' },
        options: [
          { id: 'a', text: 'Hot mint tea' },
          { id: 'b', text: 'Cold coffee' },
          { id: 'c', text: 'Apple juice' },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Paragraph 3 states: "My father pours hot mint tea."',
          ar: 'تذكر الفقرة الثالثة أن الأب يصبّ الشاي الساخن بالنعناع.',
        },
      },
    ],
    keyVocabIds: ['en-v-17', 'en-v-18', 'en-v-19', 'en-v-8'],
  },
  {
    id: 'read-en-4',
    direction: 'ar-to-en',
    level: 'A1',
    topic: 'School',
    title: 'A Bright Day at School',
    titleTranslation: 'يَوْمٌ مُشْرِقٌ فِي الْمَدْرَسَةِ',
    readingTimeMin: 3,
    illustrationKey: 'school',
    imageUrl: '/src/assets/images/reading_school_1797803188912.jpg',
    paragraphs: [
      {
        target: 'I walk to school with my friends at eight o’clock. My backpack holds my books, pencils, and notebook.',
        translation: 'أَمْشِي إِلَى الْمَدْرَسَةِ مَعَ أَصْدِقَائِي فِي السَّاعَةِ الثَّامِنَةِ. تَحْتَوِي حَقِيبَتِي عَلَى كُتُبِي وَأَقْلَامِي وَدَفْتَرِي.',
      },
      {
        target: 'Our classroom has tall windows and warm morning light. The teacher smiles and greets every student.',
        translation: 'فِي صَفِّنَا نَوَافِذُ عَالِيَةٌ وَضَوْءُ صَبَاحٍ دَافِئٌ. يَبْتَسِمُ الْمُعَلِّمُ وَيُلَقِّي التَّحِيَّةَ عَلَى كُلِّ طَالِبٍ.',
      },
      {
        target: 'First we practice English reading, and later we solve math problems together on the board.',
        translation: 'نَتَدَرَّبُ أَوَّلاً عَلَى قِرَاءَةِ الْإِنْجِلِيزِيَّةِ، ثُمَّ نَحُلُّ مَسَائِلَ الرِّيَاضِيَّاتِ مَعاً عَلَى السَّبُّورَةِ.',
      },
    ],
    questions: [
      {
        id: 'rq-en-4-1',
        question: { en: 'What is inside the student’s backpack?', ar: 'ماذا يوجد داخل حقيبة الطالب؟' },
        options: [
          { id: 'a', text: 'Books, pencils, and a notebook' },
          { id: 'b', text: 'Coffee and bread' },
          { id: 'c', text: 'A passport and ticket' },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Paragraph 1 lists books, pencils, and a notebook.',
          ar: 'الفقرة الأولى تذكر الكتب والأقلام والدفتر.',
        },
      },
      {
        id: 'rq-en-4-2',
        question: { en: 'What subject do they practice first?', ar: 'ما المادة التي يتدربون عليها أولاً؟' },
        options: [
          { id: 'a', text: 'English reading' },
          { id: 'b', text: 'Math' },
          { id: 'c', text: 'Cooking' },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Paragraph 3 begins: "First we practice English reading."',
          ar: 'تبدأ الفقرة الثالثة بأنهم يتدربون أولاً على قراءة الإنجليزية.',
        },
      },
    ],
    keyVocabIds: ['en-v-20', 'en-v-21', 'en-v-22', 'en-v-23'],
  },
  {
    id: 'read-en-5',
    direction: 'ar-to-en',
    level: 'A2',
    topic: 'Education',
    title: 'Studying at the City Library',
    titleTranslation: 'الدِّرَاسَةُ فِي مَكْتَبَةِ الْمَدِينَةِ',
    readingTimeMin: 4,
    illustrationKey: 'library',
    imageUrl: '/src/assets/images/reading_library_books_1797803191604.jpg',
    paragraphs: [
      {
        target: 'After school, I like to spend one peaceful hour in the city library near the park.',
        translation: 'بَعْدَ الْمَدْرَسَةِ، أُحِبُّ قَضَاءَ سَاعَةٍ هَادِئَةٍ فِي مَكْتَبَةِ الْمَدِينَةِ بِالْقُرْبِ مِنَ الْحَدِيقَةِ.',
      },
      {
        target: 'The wooden tables are quiet, and warm lamps shine on the open books. I read short stories and note new words in my notebook.',
        translation: 'الطَّاوِلَاتُ الْخَشَبِيَّةُ هَادِئَةٌ، وَالْمَصَابِيحُ الدَّافِئَةُ تُضِيءُ الْكُتُبَ الْمَفْتُوحَةَ. أَقْرَأُ قِصَصاً قَصِيرَةً وَأُدَوِّنُ الْكَلِمَاتِ الْجَدِيدَةَ فِي دَفْتَرِي.',
      },
    ],
    questions: [
      {
        id: 'rq-en-5-1',
        question: { en: 'What does the writer do with new words?', ar: 'ماذا يفعل الكاتب بالكلمات الجديدة؟' },
        options: [
          { id: 'a', text: 'Writes them down in a notebook' },
          { id: 'b', text: 'Leaves them at home' },
          { id: 'c', text: 'Reads them only once a year' },
        ],
        correctOptionId: 'a',
        explanation: {
          en: 'Paragraph 2 says: "I note new words in my notebook."',
          ar: 'تذكر الفقرة الثانية أنه يدوّن الكلمات الجديدة في دفتره.',
        },
      },
    ],
    keyVocabIds: ['en-v-10', 'en-v-22', 'en-v-5', 'en-v-14'],
  },
  {
    id: 'read-en-2',
    direction: 'ar-to-en',
    level: 'B1',
    topic: 'Travel',
    title: 'An Early Flight to London',
    titleTranslation: 'رِحْلَةٌ مُبَكِّرَةٌ إِلَى لَنْدَنَ',
    readingTimeMin: 4,
    illustrationKey: 'travel',
    imageUrl: '/src/assets/images/reading_old_market_1797803190203.jpg',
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
  ...BOOK1_READING_PASSAGES,
];
