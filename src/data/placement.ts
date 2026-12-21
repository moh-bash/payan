import type { PlacementQuestion } from '../types';

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: 'pl-ar-1',
    targetLanguage: 'ar',
    level: 'A0',
    prompt: {
      en: 'Which Arabic letter represents the "b" sound?',
      fr: 'Quelle lettre arabe représente le son « b » ?',
      es: '¿Qué letra árabe representa el sonido «b»?',
      ar: 'أي حرف يمثل صوت الباء؟',
    },
    options: [
      { id: 'a', text: 'ت' },
      { id: 'b', text: 'ب' },
      { id: 'c', text: 'ن' },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'ب has one dot below.',
      fr: 'ب porte un seul point en dessous.',
      es: 'ب tiene un solo punto debajo.',
      ar: 'الباء تحتها نقطة واحدة.',
    },
  },
  {
    id: 'pl-ar-2',
    targetLanguage: 'ar',
    level: 'A1',
    prompt: {
      en: 'What does صَبَاحُ الْخَيْرِ mean?',
      fr: 'Que signifie صَبَاحُ الْخَيْرِ ?',
      es: '¿Qué significa صَبَاحُ الْخَيْرِ?',
      ar: 'ما معنى صَبَاحُ الْخَيْرِ؟',
    },
    options: [
      { id: 'a', text: 'Good evening' },
      { id: 'b', text: 'Good morning' },
      { id: 'c', text: 'Thank you' },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'صَبَاحُ الْخَيْرِ means Good morning.',
      fr: 'صَبَاحُ الْخَيْرِ signifie « Bonjour » (le matin).',
      es: 'صَبَاحُ الْخَيْرِ significa «Buenos días».',
      ar: 'معناها صباح الخير.',
    },
  },
  {
    id: 'pl-ar-3',
    targetLanguage: 'ar',
    level: 'A1',
    prompt: {
      en: 'Choose the correct nominal sentence for "The city is quiet."',
      fr: 'Choisissez la phrase nominale correcte pour « La ville est calme. »',
      es: 'Elige la oración nominal correcta para «La ciudad está tranquila.»',
      ar: 'اختر الجملة الصحيحة',
    },
    options: [
      { id: 'a', text: 'الْمَدِينَةُ هَادِئٌ' },
      { id: 'b', text: 'الْمَدِينَةُ هَادِئَةٌ' },
      { id: 'c', text: 'الْمَدِينَةُ الْهَادِئَةُ' },
    ],
    correctOptionId: 'b',
    explanation: {
      en: 'Feminine subject takes a feminine indefinite predicate.',
      fr: 'Un sujet féminin prend un prédicat féminin indéfini.',
      es: 'Un sujeto femenino lleva un predicado femenino indefinido.',
      ar: 'الخبر يتطابق مع المبتدأ في التأنيث.',
    },
  },
  {
    id: 'pl-ar-4',
    targetLanguage: 'ar',
    level: 'A2',
    prompt: {
      en: 'If يَكْتُبُ means "he writes", how do you say "I write"?',
      fr: 'Si يَكْتُبُ signifie « il écrit », comment dit-on « j’écris » ?',
      es: 'Si يَكْتُبُ significa «él escribe», ¿cómo se dice «yo escribo»?',
      ar: 'كيف تقول "أنا أكتب"؟',
    },
    options: [
      { id: 'a', text: 'أَكْتُبُ' },
      { id: 'b', text: 'يَكْتُبُ' },
      { id: 'c', text: 'كِتَابٌ' },
    ],
    correctOptionId: 'a',
    explanation: {
      en: 'The prefix أَـ marks first-person singular in the present tense.',
      fr: 'Le préfixe أَـ marque la première personne du singulier au présent.',
      es: 'El prefijo أَـ marca la primera persona del singular en presente.',
      ar: 'الهمزة أَـ تدل على المتكلم.',
    },
  },
];
