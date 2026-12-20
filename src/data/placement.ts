import type { PlacementQuestion } from '../types';

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  // Arabic placement
  {
    id: 'pl-ar-1',
    direction: 'en-to-ar',
    level: 'A0',
    prompt: { en: 'Which Arabic letter represents the "b" sound?', ar: 'أي حرف يمثل صوت الباء؟' },
    options: [
      { id: 'a', text: 'ت' },
      { id: 'b', text: 'ب' },
      { id: 'c', text: 'ن' },
    ],
    correctOptionId: 'b',
    explanation: { en: 'ب has one dot below.', ar: 'الباء تحتها نقطة واحدة.' },
  },
  {
    id: 'pl-ar-2',
    direction: 'en-to-ar',
    level: 'A1',
    prompt: { en: 'What does صَبَاحُ الْخَيْرِ mean?', ar: 'ما معنى صَبَاحُ الْخَيْرِ؟' },
    options: [
      { id: 'a', text: 'Good evening' },
      { id: 'b', text: 'Good morning' },
      { id: 'c', text: 'Thank you' },
    ],
    correctOptionId: 'b',
    explanation: { en: 'صَبَاحُ الْخَيْرِ means Good morning.', ar: 'معناها صباح الخير.' },
  },
  {
    id: 'pl-ar-3',
    direction: 'en-to-ar',
    level: 'A1',
    prompt: { en: 'Choose the correct nominal sentence for "The city is quiet."', ar: 'اختر الجملة الصحيحة' },
    options: [
      { id: 'a', text: 'الْمَدِينَةُ هَادِئٌ' },
      { id: 'b', text: 'الْمَدِينَةُ هَادِئَةٌ' },
      { id: 'c', text: 'الْمَدِينَةُ الْهَادِئَةُ' },
    ],
    correctOptionId: 'b',
    explanation: { en: 'Feminine subject takes a feminine indefinite predicate.', ar: 'الخبر يتطابق مع المبتدأ في التأنيث.' },
  },
  {
    id: 'pl-ar-4',
    direction: 'en-to-ar',
    level: 'A2',
    prompt: { en: 'If يَكْتُبُ means "he writes", how do you say "I write"?', ar: 'كيف تقول "أنا أكتب"؟' },
    options: [
      { id: 'a', text: 'أَكْتُبُ' },
      { id: 'b', text: 'يَكْتُبُ' },
      { id: 'c', text: 'كِتَابٌ' },
    ],
    correctOptionId: 'a',
    explanation: { en: 'The prefix أَـ marks first-person singular in the present tense.', ar: 'الهمزة أَـ تدل على المتكلم.' },
  },
  // English placement
  {
    id: 'pl-en-1',
    direction: 'ar-to-en',
    level: 'A0',
    prompt: { en: 'Choose the correct form of "to be"', ar: 'اختر الصيغة الصحيحة لفعل الكينونة' },
    stimulus: 'I ___ a student.',
    options: [
      { id: 'a', text: 'is' },
      { id: 'b', text: 'am' },
      { id: 'c', text: 'are' },
    ],
    correctOptionId: 'b',
    explanation: { en: '"I" always pairs with "am".', ar: 'الضمير I يأخذ دائماً am.' },
  },
  {
    id: 'pl-en-2',
    direction: 'ar-to-en',
    level: 'A1',
    prompt: { en: 'Choose the correct present simple sentence', ar: 'اختر الجملة الصحيحة في المضارع البسيط' },
    options: [
      { id: 'a', text: 'She work in a library.' },
      { id: 'b', text: 'She works in a library.' },
      { id: 'c', text: 'She working in a library.' },
    ],
    correctOptionId: 'b',
    explanation: { en: 'Add -s to present simple verbs after he/she/it.', ar: 'نضيف s للفعل بعد he / she / it.' },
  },
  {
    id: 'pl-en-3',
    direction: 'ar-to-en',
    level: 'A2',
    prompt: { en: 'Which question is most polite at a café?', ar: 'أي سؤال أكثر لباقة في المقهى؟' },
    options: [
      { id: 'a', text: 'Could I have a coffee, please?' },
      { id: 'b', text: 'Bring coffee.' },
      { id: 'c', text: 'Coffee now.' },
    ],
    correctOptionId: 'a',
    explanation: { en: '"Could I have…, please?" is the standard polite request form.', ar: 'صيغة Could I have…, please? هي الأكثر تهذيباً.' },
  },
  {
    id: 'pl-en-4',
    direction: 'ar-to-en',
    level: 'B1',
    prompt: { en: 'Choose the best connector to show contrast', ar: 'اختر أداة الربط المناسبة للتناقض' },
    stimulus: '___ it rained, we enjoyed the walk.',
    options: [
      { id: 'a', text: 'Because' },
      { id: 'b', text: 'Although' },
      { id: 'c', text: 'Then' },
    ],
    correctOptionId: 'b',
    explanation: { en: '"Although" introduces a contrast (عَلَى الرَّغْمِ مِنْ أَنَّ).', ar: 'تُستخدم Although للدلالة على التناقض.' },
  },
];
