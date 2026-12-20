import type { CurriculumUnit, Lesson } from '../../../types';
import { ENGLISH_PHONICS_CARDS } from './alphabet';

export const ENGLISH_UNITS: CurriculumUnit[] = [
  {
    id: 'en-u1',
    direction: 'ar-to-en',
    level: 'A0',
    stageNumber: 1,
    stageTitle: { en: 'Stage 1 · Sounds & Phonics', ar: 'المرحلة 1 · الحروف والأصوات' },
    title: { en: 'English Sounds for Arabic Speakers', ar: 'الأصوات الإنجليزية للناطقين بالعربية' },
    description: {
      en: 'Master key contrasts such as P/B, V/F, and vowel lengths that differ from Arabic.',
      ar: 'أتقن الفروق الصوتية المهمة مثل P/B و V/F والحروف المتحركة التي تختلف عن العربية.',
    },
    illustrationKey: 'alphabet',
    lessonIds: ['en-l1'],
  },
  {
    id: 'en-u2',
    direction: 'ar-to-en',
    level: 'A0',
    stageNumber: 2,
    stageTitle: { en: 'Stage 2 · First Words & Greetings', ar: 'المرحلة 2 · التحيات والكلمات الأولى' },
    title: { en: 'Introducing Yourself Naturally', ar: 'التعريف بالنفس بطريقة طبيعية' },
    description: {
      en: 'Learn everyday greetings, polite expressions, and the verb "to be".',
      ar: 'تعلّم التحيات اليومية وعبارات الأدب واستخدام فعل الكينونة (to be).',
    },
    illustrationKey: 'greeting',
    lessonIds: ['en-l2'],
  },
  {
    id: 'en-u3',
    direction: 'ar-to-en',
    level: 'A1',
    stageNumber: 3,
    stageTitle: { en: 'Stage 3 · Basic Grammar', ar: 'المرحلة 3 · القواعد الأساسية' },
    title: { en: 'Present Simple & Daily Routines', ar: 'المضارع البسيط والروتين اليومي' },
    description: {
      en: 'Talk about habits, work, and daily schedules with accurate verb agreement.',
      ar: 'تحدّث عن عاداتك اليومية وعملك مع ضبط صيغة الفعل مع he/she.',
    },
    illustrationKey: 'study',
    lessonIds: ['en-l3'],
  },
  {
    id: 'en-u4',
    direction: 'ar-to-en',
    level: 'A2',
    stageNumber: 4,
    stageTitle: { en: 'Stage 4 · Everyday Communication', ar: 'المرحلة 4 · التواصل اليومي' },
    title: { en: 'Travel, Places & Polite Requests', ar: 'السفر والأماكن والطلبات المهذبة' },
    description: {
      en: 'Use "Could I…?" and practical travel vocabulary at cafés, libraries, and airports.',
      ar: 'استخدم صيغ الطلب المهذبة ومفردات السفر والأماكن اليومية.',
    },
    illustrationKey: 'cafe',
    lessonIds: ['en-l4'],
  },
];

export const ENGLISH_LESSONS: Lesson[] = [
  {
    id: 'en-l1',
    direction: 'ar-to-en',
    level: 'A0',
    stageNumber: 1,
    unitId: 'en-u1',
    order: 1,
    title: { en: 'Key English Sounds & Spelling', ar: 'أساسيات الأصوات والتهجئة الإنجليزية' },
    subtitle: { en: 'Distinguish P/B, V/F, TH, SH, and CH clearly.', ar: 'ميّز بوضوح بين أصوات P/B و V/F و TH و SH و CH.' },
    durationMinutes: 10,
    xpReward: 40,
    objectives: [
      { en: 'Separate P from B and V from F accurately', ar: 'التمييز الدقيق بين P و B وبين V و F' },
      { en: 'Recognize digraphs TH, SH, and CH', ar: 'التعرف على التركيبات الصوتية TH و SH و CH' },
    ],
    illustrationKey: 'alphabet',
    sections: [
      {
        id: 'en-l1-s1',
        kind: 'intro',
        title: { en: 'Spelling Is Not Always Pronunciation', ar: 'التهجئة لا تطابق النطق دائماً' },
        body: {
          en: 'Unlike vocalized Arabic, English spelling does not always reveal the exact vowel sound. Learning common sound pairs early builds strong listening confidence.',
          ar: 'على عكس العربية المشكولة، لا تعكس التهجئة الإنجليزية النطق دائماً. تعلّم الأصوات المركبة والتمييز بين P/B و V/F يمنحك ثقة كبيرة في الاستماع والتحدث.',
        },
        tip: {
          en: 'Put your hand near your mouth: saying "park" releases a puff of air, while "bark" does not.',
          ar: 'ضع يدك أمام فمك عند نطق كلمة park: ستشعر بدفعة هواء خفيفة لا تظهر في bark.',
        },
      },
      {
        id: 'en-l1-s2',
        kind: 'visual-alphabet',
        title: { en: 'Essential Sound Cards', ar: 'بطاقات الأصوات الأساسية' },
        body: {
          en: 'Select any card to hear the example word spoken aloud.',
          ar: 'اضغط على أي بطاقة للاستماع إلى نطق الكلمة ومراجعة الملاحظة الصوتية.',
        },
        letters: ENGLISH_PHONICS_CARDS,
      },
    ],
    exercises: [
      {
        id: 'en-l1-e1',
        type: 'listen-select',
        prompt: { en: 'Listen and choose the word you hear', ar: 'استمع جيداً واختر الكلمة التي سمعتها' },
        audioText: 'Park',
        audioLang: 'en-US',
        options: [
          { id: 'a', text: 'Park', subtext: 'حَدِيقَةٌ' },
          { id: 'b', text: 'Book', subtext: 'كِتَابٌ' },
          { id: 'c', text: 'Visit', subtext: 'يَزُورُ' },
        ],
        correctOptionId: 'a',
        explanation: {
          en: '"Park" begins with the aspirated P sound.',
          ar: 'كلمة Park تبدأ بصوت P المهموس مع دفعة هواء خفيفة.',
        },
      },
      {
        id: 'en-l1-e2',
        type: 'matching',
        prompt: { en: 'Match each sound combination to its Arabic equivalent', ar: 'طابق كل تركيب صوتي بما يقابله في العربية' },
        matchingPairs: [
          { id: 'm1', left: 'SH (shop)', right: 'ش' },
          { id: 'm2', left: 'CH (chair)', right: 'تش' },
          { id: 'm3', left: 'TH (think)', right: 'ث' },
          { id: 'm4', left: 'W (water)', right: 'و' },
        ],
        explanation: {
          en: 'Knowing these four letter pairs lets you decode hundreds of English words right away.',
          ar: 'إتقان هذه التركيبات يساعدك على قراءة مئات الكلمات الإنجليزية بسهولة.',
        },
      },
    ],
    summary: {
      en: 'You learned the essential English sound contrasts that matter most for Arabic speakers.',
      ar: 'تعلّمت الآن أهم الفروق الصوتية الإنجليزية التي يحتاجها المتحدث بالعربية.',
    },
    nextLessonId: 'en-l2',
  },
  {
    id: 'en-l2',
    direction: 'ar-to-en',
    level: 'A0',
    stageNumber: 2,
    unitId: 'en-u2',
    order: 2,
    title: { en: 'Greetings & The Verb "To Be"', ar: 'التحيات وفعل الكينونة (To Be)' },
    subtitle: { en: 'Introduce yourself politely using am, is, and are.', ar: 'عرّف بنفسك بأسلوب مهذب باستخدام am و is و are.' },
    durationMinutes: 12,
    xpReward: 50,
    objectives: [
      { en: 'Use natural greetings throughout the day', ar: 'استخدام التحيات اليومية المناسبة' },
      { en: 'Match pronouns with am, is, and are accurately', ar: 'ربط الضمائر مع am و is و are بشكل صحيح' },
    ],
    illustrationKey: 'greeting',
    sections: [
      {
        id: 'en-l2-s1',
        kind: 'vocabulary',
        title: { en: 'Essential Greetings', ar: 'التحيات الأساسية' },
        body: { en: 'Tap any word to hear it spoken clearly.', ar: 'اضغط على أي عبارة للاستماع إلى نطقها أو حفظها في مفرداتك.' },
        vocabIds: ['en-v-1', 'en-v-2', 'en-v-3', 'en-v-4', 'en-v-5'],
      },
      {
        id: 'en-l2-s2',
        kind: 'grammar',
        title: { en: 'Why English Needs "am / is / are"', ar: 'لماذا تحتاج الإنجليزية إلى am / is / are؟' },
        body: {
          en: 'Unlike Arabic nominal sentences, English always requires a verb between the subject and description.',
          ar: 'على عكس الجملة الاسمية في العربية التي لا تحتاج فعل كينونة، يجب وضع (am / is / are) دائماً في الإنجليزية.',
        },
        grammarPoint: {
          title: { en: 'Verb To Be in the Present', ar: 'فعل الكينونة في المضارع' },
          summary: {
            en: 'Use am with I, is with he/she/it, and are with you/we/they.',
            ar: 'نستخدم am مع I، و is مع المفرد الغائب he/she/it، و are مع you/we/they.',
          },
          rule: 'I am  ·  He / She / It is  ·  You / We / They are',
          examples: [
            { target: 'I am a student.', transliteration: 'آي آم أَ ستيودنت', native: 'أَنَا طَالِبٌ.' },
            { target: 'She is a doctor.', transliteration: 'شي إز أَ دكتور', native: 'هِيَ طَبِيبَةٌ.' },
            { target: 'We are friends.', transliteration: 'وي آر فريندز', native: 'نَحْنُ أَصْدِقَاءُ.' },
          ],
          commonMistake: {
            en: 'Avoid dropping "is/am": say "I am happy", not "I happy".',
            ar: 'لا تحذف فعل الكينونة: قل I am happy وليس I happy.',
          },
        },
      },
    ],
    exercises: [
      {
        id: 'en-l2-e1',
        type: 'fill-blank',
        prompt: { en: 'Complete the sentence with the correct form of "to be"', ar: 'أكمل الجملة بالصيغة الصحيحة لفعل الكينونة' },
        blankSentence: 'She ___ a kind teacher.',
        correctAnswer: 'is',
        acceptedAnswers: ['is'],
        hint: { en: 'Subject is "She".', ar: 'الفاعل هو She (مفرد مؤنث).' },
        explanation: {
          en: 'Singular third-person pronouns (he, she, it) always take "is".',
          ar: 'مع الضمائر he / she / it نستخدم دائماً is.',
        },
      },
      {
        id: 'en-l2-e2',
        type: 'sentence-order',
        prompt: { en: 'Arrange the words to introduce yourself', ar: 'رتّب الكلمات لتكوين جملة تعريف صحيحة' },
        scrambledWords: ['to', 'Nice', 'you!', 'meet'],
        correctOrder: ['Nice', 'to', 'meet', 'you!'],
        explanation: {
          en: '"Nice to meet you!" is the standard friendly phrase when meeting someone for the first time.',
          ar: '"Nice to meet you!" هي العبارة الطبيعية عند لقاء شخص لأول مرة.',
        },
      },
      {
        id: 'en-l2-e3',
        type: 'conversation-completion',
        prompt: { en: 'Choose the most polite reply', ar: 'اختر الرد الأكثر لباقة' },
        contextLines: [
          { speaker: 'Daniel', text: 'Good morning! How are you today?', translation: 'صَبَاحُ الْخَيْرِ! كَيْفَ حَالُكَ الْيَوْمَ؟' },
        ],
        options: [
          { id: 'a', text: 'I am doing well, thank you!', subtext: 'أَنَا بِخَيْرٍ، شُكْراً لَكَ!' },
          { id: 'b', text: 'Excuse me, library.', subtext: 'عَفْواً، مَكْتَبَة.' },
          { id: 'c', text: 'See you last night.', subtext: 'عبارة غير صحيحة زمنياً.' },
        ],
        correctOptionId: 'a',
        explanation: {
          en: '"I am doing well, thank you!" is natural, warm, and grammatically complete.',
          ar: 'عبارة I am doing well, thank you! طبيعية ومهذبة وكاملة نحوياً.',
        },
      },
    ],
    summary: {
      en: 'You can now greet people naturally and build accurate present-tense sentences with am, is, and are.',
      ar: 'أصبحت الآن تتقن التحيات اليومية وتكوين الجمل باستخدام am و is و are.',
    },
    nextLessonId: 'en-l3',
  },
  {
    id: 'en-l3',
    direction: 'ar-to-en',
    level: 'A1',
    stageNumber: 3,
    unitId: 'en-u3',
    order: 3,
    title: { en: 'Present Simple & Daily Routines', ar: 'المضارع البسيط والروتين اليومي' },
    subtitle: { en: 'Describe habits and facts with accurate verb endings.', ar: 'صف عاداتك اليومية والحقائق مع ضبط نهاية الفعل.' },
    durationMinutes: 14,
    xpReward: 60,
    objectives: [
      { en: 'Form affirmative and negative present simple sentences', ar: 'تكوين جمل الإثبات والنفي في المضارع البسيط' },
      { en: 'Remember third-person -s with he, she, and it', ar: 'إضافة -s للفعل مع he / she / it' },
    ],
    illustrationKey: 'study',
    sections: [
      {
        id: 'en-l3-s1',
        kind: 'grammar',
        title: { en: 'Talking About Habits', ar: 'الحديث عن العادات اليومية' },
        body: {
          en: 'Use the present simple for routines, repeated actions, and general facts.',
          ar: 'نستخدم زمن المضارع البسيط للتعبير عن الروتين اليومي والأعمال المتكررة والحقائق العامة.',
        },
        grammarPoint: {
          title: { en: 'The Third-Person "-s" Rule', ar: 'قاعدة إضافة (s) مع المفرد الغائب' },
          summary: {
            en: 'Add -s or -es to verbs when the subject is he, she, or it.',
            ar: 'نضيف حرف s أو es لنهاية الفعل عندما يكون الفاعل he أو she أو it.',
          },
          rule: 'I work  ·  You work  ·  She works  ·  He studies',
          examples: [
            { target: 'I walk every morning.', transliteration: 'آي ووك إفري مورننغ', native: 'أَمْشِي كُلَّ صَبَاحٍ.' },
            { target: 'She drinks coffee without sugar.', transliteration: 'شي درينكس كوفي وِذاوت شوغر', native: 'هِيَ تَشْرَبُ الْقَهْوَةَ بِدُونِ سُكَّرٍ.' },
          ],
          commonMistake: {
            en: 'Do not keep the -s after "does / doesn’t": say "He doesn’t work", not "He doesn’t works".',
            ar: 'لا تُبقِ حرف s بعد does أو doesn’t: نقول He doesn’t work.',
          },
        },
      },
      {
        id: 'en-l3-s2',
        kind: 'vocabulary',
        title: { en: 'Routine & Family Words', ar: 'مفردات الروتين والعائلة' },
        body: { en: 'Save new words to practice them later in Daily Review.', ar: 'احفظ الكلمات الجديدة لتراجعها لاحقاً بنظام التكرار المتباعد.' },
        vocabIds: ['en-v-6', 'en-v-7', 'en-v-8', 'en-v-9', 'en-v-10'],
      },
    ],
    exercises: [
      {
        id: 'en-l3-e1',
        type: 'grammar',
        prompt: { en: 'Choose the correct verb form', ar: 'اختر صيغة الفعل الصحيحة' },
        options: [
          { id: 'a', text: 'He drink coffee every morning.' },
          { id: 'b', text: 'He drinks coffee every morning.' },
          { id: 'c', text: 'He drinking coffee every morning.' },
        ],
        correctOptionId: 'b',
        explanation: {
          en: 'With "he" in the present simple, add -s to the verb: "drinks".',
          ar: 'مع الفاعل He في المضارع البسيط نضيف s إلى الفعل لتصبح drinks.',
        },
      },
      {
        id: 'en-l3-e2',
        type: 'listen-write',
        prompt: { en: 'Listen and type the English word you hear', ar: 'استمع واكتب الكلمة الإنجليزية التي سمعتها' },
        audioText: 'Library',
        audioLang: 'en-US',
        correctAnswer: 'library',
        acceptedAnswers: ['library', 'Library'],
        hint: { en: 'A quiet place full of books.', ar: 'مكان هادئ مملوء بالكتب.' },
        explanation: {
          en: '"Library" (مَكْتَبَةٌ) is spelled l-i-b-r-a-r-y.',
          ar: 'كلمة library تعني مَكْتَبَةٌ.',
        },
      },
      {
        id: 'en-l3-e3',
        type: 'matching',
        prompt: { en: 'Match each English word to its Arabic meaning', ar: 'طابق الكلمة الإنجليزية بمعناها العربي' },
        matchingPairs: [
          { id: 'm1', left: 'Morning', right: 'صَبَاحٌ' },
          { id: 'm2', left: 'Family', right: 'عَائِلَةٌ' },
          { id: 'm3', left: 'Water', right: 'مَاءٌ' },
          { id: 'm4', left: 'Library', right: 'مَكْتَبَةٌ' },
        ],
        explanation: {
          en: 'All four words appear frequently in everyday conversations and reading passages.',
          ar: 'هذه الكلمات الأربع أساسية في المحادثات والقراءة اليومية.',
        },
      },
    ],
    summary: {
      en: 'You now form present simple sentences accurately for both yourself and others.',
      ar: 'أصبحت الآن قادراً على صياغة جمل المضارع البسيط بدقة.',
    },
    nextLessonId: 'en-l4',
  },
  {
    id: 'en-l4',
    direction: 'ar-to-en',
    level: 'A2',
    stageNumber: 4,
    unitId: 'en-u4',
    order: 4,
    title: { en: 'Travel & Polite Requests', ar: 'السفر والطلبات المهذبة' },
    subtitle: { en: 'Use "Could I have…?" and essential airport and café language.', ar: 'استخدم صيغ الطلب اللبق في المطار والمقهى.' },
    durationMinutes: 14,
    xpReward: 65,
    objectives: [
      { en: 'Make polite requests with "Could I…?"', ar: 'تقديم طلبات مهذبة باستخدام Could I' },
      { en: 'Use travel and workplace words in context', ar: 'توظيف مفردات السفر والعمل في سياقها' },
    ],
    illustrationKey: 'cafe',
    sections: [
      {
        id: 'en-l4-s1',
        kind: 'vocabulary',
        title: { en: 'Travel & Daily Vocabulary', ar: 'مفردات السفر والحياة اليومية' },
        body: { en: 'Listen carefully to syllable stress in longer words like "schedule" and "airport".', ar: 'انتبه لمواضع التشديد الصوتي في الكلمات الأطول.' },
        vocabIds: ['en-v-11', 'en-v-12', 'en-v-13', 'en-v-14', 'en-v-15'],
      },
      {
        id: 'en-l4-s2',
        kind: 'reading',
        title: { en: 'At the Train Station', ar: 'في محطة القطار' },
        body: { en: 'Click any word to see its meaning and save it.', ar: 'اضغط على أي كلمة لمعرفة معناها أو حفظها.' },
        passage: {
          text: 'Excuse me, could I have a ticket to the airport, please? My schedule is tight this morning.',
          translation: 'عَفْواً، هَلْ يُمْكِنُنِي الْحُصُولُ عَلَى تَذْكِرَةٍ إِلَى الْمَطَارِ مِنْ فَضْلِكَ؟ جَدْوَلِي مُزْدَحِمٌ هٰذَا الصَّبَاحَ.',
          audioText: 'Excuse me, could I have a ticket to the airport, please? My schedule is tight this morning.',
        },
      },
    ],
    exercises: [
      {
        id: 'en-l4-e1',
        type: 'multiple-choice',
        prompt: { en: 'Which request sounds most polite in a café or station?', ar: 'أي طلب يبدو أكثر تهذيباً؟' },
        options: [
          { id: 'a', text: 'Give me water now.' },
          { id: 'b', text: 'Could I have a glass of water, please?' },
          { id: 'c', text: 'Want water.' },
        ],
        correctOptionId: 'b',
        explanation: {
          en: '"Could I have…, please?" is polite, natural, and appropriate in every English-speaking setting.',
          ar: 'صيغة Could I have..., please? هي الأكثر لباقة واستخداماً في المواقف اليومية.',
        },
      },
      {
        id: 'en-l4-e2',
        type: 'pronunciation',
        prompt: { en: 'Listen and practice saying this travel question aloud', ar: 'استمع وتدرّب على نطق هذا السؤال' },
        targetText: 'Where is the airport, please?',
        audioText: 'Where is the airport, please?',
        audioLang: 'en-US',
        explanation: {
          en: 'Keep smooth linking between "where is" and end gently with a falling-rising polite tone on "please".',
          ar: 'اربط الكلمتين where is بسلاسة وانهِ السؤال بنبرة لطيفة على please.',
        },
      },
    ],
    summary: {
      en: 'You are ready to navigate stations, airports, and cafés confidently in polite English.',
      ar: 'أصبحت مستعداً للتواصل بثقة ولباقة في المحطات والمطارات والمقاهي.',
    },
  },
];
