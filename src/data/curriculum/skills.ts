import type { CurriculumSkillId, LearningSkill, SkillTaxonomyEntry } from '../../types';

/**
 * Reusable 9-skill taxonomy for BAYĀN Arabic learning.
 */
export const CURRICULUM_SKILLS: Record<CurriculumSkillId, SkillTaxonomyEntry> = {
  reading: {
    id: 'reading',
    label: {
      en: 'Reading',
      fr: 'Lecture',
      es: 'Lectura',
      ar: 'القراءة',
    },
    description: {
      en: 'Decoding Arabic script, understanding sentences, passages, and main ideas.',
      fr: 'Déchiffrer l’écriture arabe et comprendre phrases, textes et idées principales.',
      es: 'Decodificar la escritura árabe y comprender frases, textos e ideas principales.',
      ar: 'فكّ رموز الخط العربي وفهم الجمل والنصوص والأفكار الرئيسة.',
    },
    legacySkillMap: 'reading',
  },
  listening: {
    id: 'listening',
    label: {
      en: 'Listening',
      fr: 'Écoute',
      es: 'Escucha',
      ar: 'الاستماع',
    },
    description: {
      en: 'Recognizing Arabic sounds, words, and meaning in spoken phrases and dialogues.',
      fr: 'Reconnaître les sons, mots et sens en arabe parlé et en dialogue.',
      es: 'Reconocer sonidos, palabras y significados en frases y diálogos hablados.',
      ar: 'تمييز الأصوات والكلمات وفهم المعاني في العبارات والحوارات المسموعة.',
    },
    legacySkillMap: 'listening',
  },
  speaking: {
    id: 'speaking',
    label: {
      en: 'Speaking',
      fr: 'Expression orale',
      es: 'Expresión oral',
      ar: 'التحدّث',
    },
    description: {
      en: 'Producing clear Arabic greetings, answers, and everyday spoken exchanges.',
      fr: 'Produire des salutations, réponses et échanges oraux clairs en arabe.',
      es: 'Producir saludos, respuestas e intercambios orales claros en árabe.',
      ar: 'إنتاج التحيات والإجابات والتواصل الشفهي الواضح بالعربية.',
    },
    legacySkillMap: 'speaking',
  },
  writing: {
    id: 'writing',
    label: {
      en: 'Writing',
      fr: 'Écriture',
      es: 'Escritura',
      ar: 'الكتابة',
    },
    description: {
      en: 'Typing or forming Arabic words, answers, and short coherent sentences.',
      fr: 'Écrire des mots, réponses et courtes phrases cohérentes en arabe.',
      es: 'Escribir palabras, respuestas y frases cortas coherentes en árabe.',
      ar: 'كتابة الكلمات والإجابات وتكوين جمل قصيرة متماسكة.',
    },
    legacySkillMap: 'syntax',
  },
  vocabulary: {
    id: 'vocabulary',
    label: {
      en: 'Vocabulary',
      fr: 'Vocabulaire',
      es: 'Vocabulario',
      ar: 'المفردات',
    },
    description: {
      en: 'Building active recall of high-frequency Arabic words and expressions.',
      fr: 'Construire un rappel actif des mots et expressions arabes fréquents.',
      es: 'Construir memoria activa de palabras y expresiones árabes frecuentes.',
      ar: 'بناء حصيلة نشطة من الكلمات والتعابير العربية الشائعة.',
    },
    legacySkillMap: 'vocabulary',
  },
  grammar: {
    id: 'grammar',
    label: {
      en: 'Grammar',
      fr: 'Grammaire',
      es: 'Gramática',
      ar: 'القواعد',
    },
    description: {
      en: 'Applying Arabic sentence patterns, gender agreement, pronouns, and verb forms.',
      fr: 'Appliquer les structures de phrase, accords, pronoms et formes verbales.',
      es: 'Aplicar estructuras de oración, concordancia, pronombres y formas verbales.',
      ar: 'تطبيق تراكيب الجمل والتطابق والضمائر وصيغ الأفعال.',
    },
    legacySkillMap: 'grammar',
  },
  pronunciation: {
    id: 'pronunciation',
    label: {
      en: 'Pronunciation',
      fr: 'Prononciation',
      es: 'Pronunciación',
      ar: 'النطق',
    },
    description: {
      en: 'Articulating emphatic consonants, gutturals, and short vs. long vowel length.',
      fr: 'Articuler les consonnes emphatiques, gutturales et longueurs vocaliques.',
      es: 'Articular consonantes enfáticas, guturales y longitudes vocálicas.',
      ar: 'إخراج الحروف المفخمة والحلقية وضبط طول الحركات القصيرة والطويلة.',
    },
    legacySkillMap: 'speaking',
  },
  'script-spelling': {
    id: 'script-spelling',
    label: {
      en: 'Script & Spelling',
      fr: 'Graphie et orthographe',
      es: 'Escritura y ortografía',
      ar: 'الخط والإملاء',
    },
    description: {
      en: 'Mastering letter shapes, connecting rules, dots, hamza, and tashkīl marks.',
      fr: 'Maîtriser les formes des lettres, liaisons, points, hamza et tashkīl.',
      es: 'Dominar formas de letras, uniones, puntos, hamza y tashkīl.',
      ar: 'إتقان أشكال الحروف وقواعد الوصل والنقاط والهمزة والتشكيل.',
    },
    legacySkillMap: 'script',
  },
  'communication-interaction': {
    id: 'communication-interaction',
    label: {
      en: 'Communication & Interaction',
      fr: 'Communication et interaction',
      es: 'Comunicación e interacción',
      ar: 'التواصل والتفاعل',
    },
    description: {
      en: 'Choosing natural, polite, register-appropriate replies in real exchanges.',
      fr: 'Choisir des réponses naturelles et adaptées au registre dans l’échange.',
      es: 'Elegir respuestas naturales y adecuadas al registro en intercambios reales.',
      ar: 'اختيار الردود الطبيعية والمهذبة المناسبة للسياق في المواقف الحقيقية.',
    },
    legacySkillMap: 'reading',
  },
};

export const ALL_CURRICULUM_SKILL_IDS = Object.keys(CURRICULUM_SKILLS) as CurriculumSkillId[];

export function mapExerciseTypeToCurriculumSkills(exerciseType: string): CurriculumSkillId[] {
  switch (exerciseType) {
    case 'listen-select':
      return ['listening', 'vocabulary'];
    case 'listen-write':
      return ['listening', 'script-spelling'];
    case 'pronunciation':
      return ['pronunciation', 'speaking'];
    case 'grammar':
      return ['grammar'];
    case 'sentence-order':
      return ['grammar', 'writing'];
    case 'conversation-completion':
      return ['communication-interaction', 'reading'];
    case 'writing':
      return ['writing', 'script-spelling'];
    case 'translate':
      return ['vocabulary', 'writing'];
    case 'fill-blank':
      return ['grammar', 'vocabulary'];
    case 'matching':
    case 'multiple-choice':
    default:
      return ['vocabulary', 'reading'];
  }
}

export function mapLegacySkillToCurriculumSkill(skill: LearningSkill): CurriculumSkillId {
  switch (skill) {
    case 'script':
      return 'script-spelling';
    case 'syntax':
      return 'writing';
    case 'reading':
    case 'listening':
    case 'speaking':
    case 'vocabulary':
    case 'grammar':
    default:
      return skill;
  }
}
