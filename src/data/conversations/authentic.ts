import type { AuthenticConversation } from '../../types';

/**
 * Seed authentic real-world Arabic exchange examples demonstrating how the
 * curriculum model represents chat, Discord-style threads, and formal exchanges.
 * Note: Modern Standard Arabic (`msa` / `msa-simplified`) is explicitly distinguished
 * from colloquial varieties — no live Discord integration is implemented in this phase.
 */
export const AUTHENTIC_CONVERSATIONS: AuthenticConversation[] = [
  {
    id: 'auth-discord-study-1',
    level: 'A0',
    channelType: 'discord-thread',
    variety: 'msa-simplified',
    register: 'informal',
    title: {
      en: 'Study Server Check-in',
      fr: 'Échange rapide sur un salon d’étude',
      es: 'Saludo rápido en un grupo de estudio',
      ar: 'محادثة سريعة في مجموعة الدراسة',
    },
    context: {
      en: 'Two Arabic learners exchange a short greeting in a text study group before reviewing letters.',
      fr: 'Deux apprenants échangent un court salut avant de réviser l’alphabet.',
      es: 'Dos estudiantes se saludan brevemente antes de repasar el alfabeto.',
      ar: 'يتبادل متعلمان تحية قصيرة في مجموعة نصية قبل مراجعة الحروف.',
    },
    skillIds: ['reading', 'communication-interaction', 'vocabulary'],
    relatedLessonIds: ['ar-l3', 'bk1-l1'],
    messages: [
      {
        id: 'm1',
        speaker: 'Yusuf',
        roleLabel: 'Learner',
        text: 'السَّلَامُ عَلَيْكُمْ، كَيْفَ حَالُكُمْ الْيَوْمَ؟',
        transliteration: 'as-salāmu ʿalaykum, kayfa ḥālukum al-yawm?',
        translation: {
          en: 'Peace be upon you, how are you all today?',
          fr: 'La paix soit sur vous, comment allez-vous aujourd’hui ?',
          es: 'La paz sea con vosotros, ¿cómo estáis hoy?',
          ar: 'السلام عليكم، كيف حالكم اليوم؟',
        },
        timestampLabel: '18:02',
        keyVocabTerms: [
          {
            word: 'حَالُكُمْ',
            meaning: { en: 'your (plural) condition', ar: 'حالكم (للجمع)' },
            registerNote: { en: 'Standard polite plural form.', ar: 'صيغة جمع مهذبة.' },
          },
        ],
      },
      {
        id: 'm2',
        speaker: 'Mina',
        roleLabel: 'Learner',
        text: 'وَعَلَيْكُمُ السَّلَامُ! أَنَا بِخَيْرٍ، شُكْراً. وَأَنْتَ؟',
        transliteration: 'wa ʿalaykum as-salām! anā bikhayrin, shukran. wa anta?',
        translation: {
          en: 'And peace be upon you! I am well, thank you. And you?',
          fr: 'Et sur vous la paix ! Je vais bien, merci. Et toi ?',
          es: '¡Y contigo la paz! Estoy bien, gracias. ¿Y tú?',
          ar: 'وعليكم السلام! أنا بخير، شكراً. وأنت؟',
        },
        timestampLabel: '18:03',
      },
      {
        id: 'm3',
        speaker: 'Yusuf',
        roleLabel: 'Learner',
        text: 'بِخَيْرٍ وَالْحَمْدُ لِلّٰهِ. هَلْ نَبْدَأُ بِمُرَاجَعَةِ الْحُرُوفِ؟',
        transliteration: 'bikhayrin wal-ḥamdu lillāh. hal nabdaʾu bi-murājaʿati al-ḥurūf?',
        translation: {
          en: 'Well, praise be to God. Shall we start reviewing the letters?',
          fr: 'Bien, grâce à Dieu. Commençons-nous par réviser les lettres ?',
          es: 'Bien, gracias a Dios. ¿Empezamos repasando las letras?',
          ar: 'بخير والحمد لله. هل نبدأ بمراجعة الحروف؟',
        },
        timestampLabel: '18:04',
      },
    ],
    grammarNotes: [
      {
        en: 'Notice the plural pronoun suffix ـكُمْ (your, plural) when greeting a group vs. ـكَ / ـكِ for one person.',
        ar: 'لاحظ استخدام الضمير (ـكُمْ) عند مخاطبة مجموعة مقارنة بـ (ـكَ / ـكِ) للمفرد.',
      },
    ],
    expressionHighlights: [
      {
        expression: 'وَالْحَمْدُ لِلّٰهِ',
        meaning: { en: 'Praise be to God (common warm reply)', ar: 'عبارة شكر شائعة بعد السؤال عن الحال' },
        register: 'neutral',
      },
    ],
    responsePrompt: {
      en: 'Reply politely to Yusuf and say you are ready to practice.',
      ar: 'ردّ على يوسف بأدب وأخبره أنك مستعد للتدريب.',
    },
    contentStatus: 'complete',
  },
  {
    id: 'auth-chat-cafe-1',
    level: 'A2',
    channelType: 'chat-message',
    variety: 'msa-simplified',
    register: 'informal',
    title: {
      en: 'Quick Café Plan Message',
      fr: 'Message rapide pour un café',
      es: 'Mensaje rápido para quedar en un café',
      ar: 'رسالة سريعة للاتفاق على لقاء في المقهى',
    },
    context: {
      en: 'Two friends coordinate meeting time and drinks over a short messaging app exchange.',
      fr: 'Deux amis fixent l’heure et les boissons par message.',
      es: 'Dos amigos acuerdan la hora y las bebidas por mensaje.',
      ar: 'يتفق صديقان على موعد اللقاء والطلب عبر رسالة نصية.',
    },
    skillIds: ['reading', 'vocabulary', 'communication-interaction'],
    relatedLessonIds: ['ar-l5', 'bk1-l5', 'bk1-l8'],
    messages: [
      {
        id: 'c1',
        speaker: 'Karim',
        text: 'مَرْحَباً سَلْمَى، نَلْتَقِي فِي الْمَقْهَى السَّاعَةَ الْخَامِسَةَ؟',
        transliteration: 'marḥaban Salmā, naltaqī fī al-maqhā as-sāʿata al-khāmisa?',
        translation: {
          en: 'Hello Salma, shall we meet at the café at five o’clock?',
          fr: 'Salut Salma, on se retrouve au café à cinq heures ?',
          es: 'Hola Salma, ¿nos vemos en el café a las cinco?',
          ar: 'مرحباً سلمى، نلتقي في المقهى الساعة الخامسة؟',
        },
        timestampLabel: '14:15',
      },
      {
        id: 'c2',
        speaker: 'Salma',
        text: 'نَعَمْ، مُنَاسِبٌ! سَأَطْلُبُ قَهْوَةً وَكُوباً مِنَ الْمَاءِ.',
        transliteration: 'naʿam, munāsibun! sa-aṭlubu qahwatan wa kūban mina al-māʾ.',
        translation: {
          en: 'Yes, that works! I will order a coffee and a glass of water.',
          fr: 'Oui, ça me va ! Je commanderai un café et un verre d’eau.',
          es: '¡Sí, perfecto! Pediré un café y un vaso de agua.',
          ar: 'نعم، مناسب! سأطلب قهوة وكوباً من الماء.',
        },
        timestampLabel: '14:17',
      },
    ],
    grammarNotes: [
      {
        en: 'The prefix سَـ attaches directly to a present verb (سَأَطْلُبُ) to express the near future ("I will order").',
        ar: 'تتصل السين (سَـ) بالفعل المضارع للدلالة على المستقبل القريب.',
      },
    ],
    expressionHighlights: [
      {
        expression: 'مُنَاسِبٌ',
        meaning: { en: 'Suitable / That works!', ar: 'مناسب / موافق' },
        register: 'neutral',
      },
    ],
    responsePrompt: {
      en: 'Write a short reply accepting the time and mentioning what you would like to drink.',
      ar: 'اكتب رداً قصيراً توافق فيه على الموعد وتذكر مشروبك المفضل.',
    },
    contentStatus: 'complete',
  },
  {
    id: 'auth-email-course-1',
    level: 'B1',
    channelType: 'written-exchange',
    variety: 'msa',
    register: 'formal',
    title: {
      en: 'Formal Course Schedule Inquiry',
      fr: 'Demande formelle d’horaire de cours',
      es: 'Consulta formal sobre el horario del curso',
      ar: 'رسالة رسمية للاستفسار عن جدول الدراسة',
    },
    context: {
      en: 'A learner writes a polite formal note to an Arabic teacher confirming the weekly class schedule.',
      fr: 'Un apprenant écrit poliment à son enseignant pour confirmer l’horaire.',
      es: 'Un estudiante escribe formalmente a su profesor para confirmar el horario.',
      ar: 'يكتب متعلم رسالة مهذبة إلى الأستاذ لتأكيد جدول الحصص الأسبوعي.',
    },
    skillIds: ['reading', 'writing', 'grammar', 'communication-interaction'],
    relatedLessonIds: ['bk1-l7', 'bk1-l13'],
    messages: [
      {
        id: 'f1',
        speaker: 'Layla',
        roleLabel: 'Student',
        text: 'السَّيِّدُ الْأُسْتَاذُ الْمُحْتَرَمُ، أَرْجُو تَأْكِيدَ مَوْعِدِ دَرْسِ اللُّغَةِ الْعَرَبِيَّةِ يَوْمَ الْأَرْبِعَاءِ.',
        translation: {
          en: 'Respected teacher, could you please confirm the Arabic class time on Wednesday?',
          fr: 'Cher professeur, pourriez-vous confirmer l’horaire du cours d’arabe mercredi ?',
          es: 'Estimado profesor, ¿podría confirmar la hora de la clase de árabe el miércoles?',
          ar: 'الأستاذ المحترم، أرجو تأكيد موعد درس اللغة العربية يوم الأربعاء.',
        },
      },
      {
        id: 'f2',
        speaker: 'Ustadh Ahmad',
        roleLabel: 'Teacher',
        text: 'أَهْلاً يَا لَيْلَى، يَبْدَأُ الدَّرْسُ فِي السَّاعَةِ السَّادِسَةِ مَسَاءً كَالْمُعْتَادِ. نَتَمَنَّى لَكِ التَّوْفِيقَ.',
        translation: {
          en: 'Hello Layla, the class starts at 6:00 PM as usual. Wishing you all the best.',
          fr: 'Bonjour Layla, le cours commence à 18h comme d’habitude. Bonne continuation.',
          es: 'Hola Layla, la clase comienza a las 6:00 PM como de costumbre. Te deseamos éxito.',
          ar: 'أهلاً يا ليلى، يبدأ الدرس في الساعة السادسة مساءً كالمعتاد. نتمنى لك التوفيق.',
        },
      },
    ],
    grammarNotes: [
      {
        en: 'Formal written MSA uses polite openers (أَرْجُو) and closing wishes (نَتَمَنَّى لَكِ التَّوْفِيقَ).',
        ar: 'تستخدم المراسلات الرسمية عبارات مثل (أَرْجُو) و(نَتَمَنَّى لَكِ التَّوْفِيقَ).',
      },
    ],
    expressionHighlights: [
      {
        expression: 'كَالْمُعْتَادِ',
        meaning: { en: 'As usual', ar: 'كما هو معتاد' },
        register: 'formal',
      },
    ],
    responsePrompt: {
      en: 'Thank the teacher formally and confirm that you will attend on time.',
      ar: 'اشكر الأستاذ بأسلوب رسمي وأكّد حضورك في الموعد.',
    },
    contentStatus: 'complete',
  },
];
