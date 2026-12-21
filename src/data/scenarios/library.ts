import type { CommunicationScenario } from '../../types/scenarios';
import { SCENARIOS_PART_A } from './libraryPartA';
import { SCENARIOS_PART_B } from './libraryPartB';

export { SCENARIO_CATEGORIES } from './categories';
export { FUNCTIONAL_ARABIC_ITEMS } from './functionalLanguage';

/**
 * Complete initial library of real-world Arabic communication scenarios (Phase 6).
 * New scenarios can be appended here (or in new part files) without changing UI components.
 */
export const COMMUNICATION_SCENARIOS: CommunicationScenario[] = [
  ...SCENARIOS_PART_A,
  ...SCENARIOS_PART_B,
];

/**
 * Reusable authoring template for adding future scenarios.
 */
export const SCENARIO_TEMPLATE: Omit<CommunicationScenario, 'id'> = {
  title: { en: 'New Scenario Title', ar: 'عنوان الموقف الجديد' },
  shortDescription: { en: 'One-sentence summary.', ar: 'وصف مختصر من جملة واحدة.' },
  category: 'everyday-life',
  level: 'A1',
  prerequisites: [],
  objectives: [{ en: 'Describe the main communicative goal', ar: 'وصف الهدف التواصلي الرئيسي' }],
  estimatedMinutes: 8,
  setting: { en: 'Where the exchange takes place.', ar: 'مكان الحوار.' },
  context: { en: 'Brief context before reading.', ar: 'سياق موجز قبل القراءة.' },
  illustrationKey: 'greeting',
  variety: 'msa-simplified',
  register: 'neutral',
  skillIds: ['reading', 'listening', 'speaking', 'communication-interaction'],
  characters: [
    { id: 'speaker-a', name: 'Speaker A', nameAr: 'المتحدث أ', role: { en: 'Role A', ar: 'دور أ' }, accent: 'teal' },
    { id: 'speaker-b', name: 'Speaker B', nameAr: 'المتحدث ب', role: { en: 'Role B', ar: 'دور ب' }, accent: 'terracotta' },
  ],
  turns: [
    {
      id: 't1',
      characterId: 'speaker-a',
      text: 'السَّلَامُ عَلَيْكُمْ',
      translation: { en: 'Peace be upon you', ar: 'السلام عليكم' },
    },
    {
      id: 't2',
      characterId: 'speaker-b',
      text: 'وَعَلَيْكُمُ السَّلَامُ',
      translation: { en: 'And peace be upon you', ar: 'وعليكم السلام' },
    },
  ],
  vocabIds: [],
  usefulExpressions: [],
  grammarRefs: [],
  relatedLessonIds: [],
  relatedCollectionIds: [],
  activities: [
    {
      id: 'act-1',
      kind: 'comprehension',
      title: { en: 'Quick check', ar: 'سؤال فهم' },
      prompt: { en: 'What happened first?', ar: 'ماذا حدث أولاً؟' },
      questionFocus: 'what-happened',
      options: [
        { id: 'a', text: 'They greeted each other', feedback: { en: 'Correct!', ar: 'صحيح!' } },
        { id: 'b', text: 'They left immediately', feedback: { en: 'Try again.', ar: 'حاول مجدداً.' } },
      ],
      correctOptionId: 'a',
      explanation: { en: 'Greetings open polite conversations.', ar: 'التحية تبدأ الحوار المهذب.' },
    },
  ],
  assessmentCriteria: {
    minimumPassScore: 65,
    strongPerformanceScore: 85,
    requiredActivityCount: 1,
    criteriaNote: { en: 'Complete required activity.', ar: 'أكمل النشاط المطلوب.' },
  },
  contentStatus: 'draft',
};
