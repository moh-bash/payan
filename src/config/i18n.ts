import type { LocalizedText, UILanguage } from '../types';

export const INTERFACE_LANGUAGES: Record<
  UILanguage,
  { code: UILanguage; nativeName: string; englishName: string; dir: 'ltr' | 'rtl'; locale: string; primary: boolean }
> = {
  en: {
    code: 'en',
    nativeName: 'English',
    englishName: 'English',
    dir: 'ltr',
    locale: 'en',
    primary: true,
  },
  fr: {
    code: 'fr',
    nativeName: 'Français',
    englishName: 'French',
    dir: 'ltr',
    locale: 'fr',
    primary: true,
  },
  es: {
    code: 'es',
    nativeName: 'Español',
    englishName: 'Spanish',
    dir: 'ltr',
    locale: 'es',
    primary: true,
  },
  ar: {
    code: 'ar',
    nativeName: 'العربية',
    englishName: 'Arabic',
    dir: 'rtl',
    locale: 'ar',
    primary: false,
  },
};

export function resolveLocalizedText(text: LocalizedText, lang: UILanguage): string {
  const candidate = text[lang];
  if (candidate && candidate.trim().length > 0) return candidate;
  return text.en || text.ar;
}

export function getInterfaceLocale(lang: UILanguage): string {
  return INTERFACE_LANGUAGES[lang]?.locale ?? 'en';
}

export interface UICopyDictionary {
  brandName: string;
  targetLabel: string;
  nav: {
    dashboard: string;
    path: string;
    vocabulary: string;
    review: string;
    reading: string;
    listening: string;
    conversations: string;
    studio: string;
    aiTutor: string;
    progress: string;
    settings: string;
    search: string;
    about: string;
    more: string;
  };
  groups: {
    learn: string;
    practice: string;
    workspace: string;
  };
  common: {
    continueLearning: string;
    startLearning: string;
    back: string;
    next: string;
    previous: string;
    finish: string;
    cancel: string;
    save: string;
    saved: string;
    delete: string;
    reset: string;
    close: string;
    retry: string;
    check: string;
    listen: string;
    slow: string;
    stop: string;
    offline: string;
    offlineNotice: string;
    installApp: string;
    showTranslation: string;
    hideTranslation: string;
    showDiacritics: string;
    noResults: string;
    minutes: string;
    lessons: string;
    words: string;
    dayStreak: string;
    xp: string;
    level: string;
    searchPlaceholder: string;
    verifiedCurriculum: string;
    aiGenerated: string;
    clickAnyWord: string;
    interfaceLanguage: string;
    allSections: string;
  };
}

export const UI_COPY: Record<UILanguage, UICopyDictionary> = {
  en: {
    brandName: 'Bayān',
    targetLabel: 'Modern Standard Arabic',
    nav: {
      dashboard: 'Dashboard',
      path: 'Learning Path',
      vocabulary: 'Vocabulary',
      review: 'Daily Review',
      reading: 'Reading',
      listening: 'Listening',
      conversations: 'Conversations',
      studio: 'Visual Lab',
      aiTutor: 'AI Tutor',
      progress: 'Progress',
      settings: 'Settings',
      search: 'Search',
      about: 'About',
      more: 'More',
    },
    groups: {
      learn: 'Learn',
      practice: 'Practice',
      workspace: 'Workspace',
    },
    common: {
      continueLearning: 'Continue Learning',
      startLearning: 'Start Learning',
      back: 'Back',
      next: 'Continue',
      previous: 'Previous',
      finish: 'Complete Lesson',
      cancel: 'Cancel',
      save: 'Save Word',
      saved: 'Saved',
      delete: 'Delete',
      reset: 'Reset',
      close: 'Close',
      retry: 'Try Again',
      check: 'Check Answer',
      listen: 'Listen',
      slow: 'Slow',
      stop: 'Stop',
      offline: 'Offline',
      offlineNotice: 'Offline mode — all saved Arabic lessons and vocabulary continue to work locally.',
      installApp: 'Install App',
      showTranslation: 'Show translation',
      hideTranslation: 'Hide translation',
      showDiacritics: 'Diacritics',
      noResults: 'No matching entries found.',
      minutes: 'min',
      lessons: 'lessons',
      words: 'words',
      dayStreak: 'day streak',
      xp: 'XP',
      level: 'Level',
      searchPlaceholder: 'Search Arabic lessons, words, readings, or dialogues…',
      verifiedCurriculum: 'Verified curriculum',
      aiGenerated: 'AI-generated — verify accuracy',
      clickAnyWord: 'Click any Arabic word to inspect its meaning, pronunciation, and save it.',
      interfaceLanguage: 'Interface language',
      allSections: 'All sections',
    },
  },
  fr: {
    brandName: 'Bayān',
    targetLabel: 'Arabe standard moderne',
    nav: {
      dashboard: 'Tableau de bord',
      path: 'Parcours',
      vocabulary: 'Vocabulaire',
      review: 'Révision du jour',
      reading: 'Lecture',
      listening: 'Écoute',
      conversations: 'Conversations',
      studio: 'Labo visuel',
      aiTutor: 'Tuteur IA',
      progress: 'Progrès',
      settings: 'Paramètres',
      search: 'Recherche',
      about: 'À propos',
      more: 'Plus',
    },
    groups: {
      learn: 'Apprendre',
      practice: 'Pratiquer',
      workspace: 'Espace',
    },
    common: {
      continueLearning: 'Continuer',
      startLearning: 'Commencer',
      back: 'Retour',
      next: 'Continuer',
      previous: 'Précédent',
      finish: 'Terminer la leçon',
      cancel: 'Annuler',
      save: 'Enregistrer',
      saved: 'Enregistré',
      delete: 'Supprimer',
      reset: 'Réinitialiser',
      close: 'Fermer',
      retry: 'Réessayer',
      check: 'Vérifier',
      listen: 'Écouter',
      slow: 'Lent',
      stop: 'Arrêter',
      offline: 'Hors ligne',
      offlineNotice: 'Mode hors ligne — vos leçons et votre vocabulaire arabe restent accessibles localement.',
      installApp: 'Installer',
      showTranslation: 'Afficher la traduction',
      hideTranslation: 'Masquer la traduction',
      showDiacritics: 'Voyelles (tashkīl)',
      noResults: 'Aucun résultat trouvé.',
      minutes: 'min',
      lessons: 'leçons',
      words: 'mots',
      dayStreak: 'jours de suite',
      xp: 'XP',
      level: 'Niveau',
      searchPlaceholder: 'Rechercher des leçons, mots, textes ou dialogues…',
      verifiedCurriculum: 'Programme vérifié',
      aiGenerated: 'Généré par IA — vérifier l’exactitude',
      clickAnyWord: 'Cliquez sur un mot arabe pour voir son sens, sa prononciation et l’enregistrer.',
      interfaceLanguage: 'Langue de l’interface',
      allSections: 'Toutes les sections',
    },
  },
  es: {
    brandName: 'Bayān',
    targetLabel: 'Árabe estándar moderno',
    nav: {
      dashboard: 'Panel',
      path: 'Ruta de estudio',
      vocabulary: 'Vocabulario',
      review: 'Repaso diario',
      reading: 'Lectura',
      listening: 'Escucha',
      conversations: 'Conversaciones',
      studio: 'Laboratorio visual',
      aiTutor: 'Tutor IA',
      progress: 'Progreso',
      settings: 'Ajustes',
      search: 'Buscar',
      about: 'Acerca de',
      more: 'Más',
    },
    groups: {
      learn: 'Aprender',
      practice: 'Practicar',
      workspace: 'Espacio',
    },
    common: {
      continueLearning: 'Continuar',
      startLearning: 'Empezar',
      back: 'Atrás',
      next: 'Continuar',
      previous: 'Anterior',
      finish: 'Completar lección',
      cancel: 'Cancelar',
      save: 'Guardar',
      saved: 'Guardado',
      delete: 'Eliminar',
      reset: 'Restablecer',
      close: 'Cerrar',
      retry: 'Reintentar',
      check: 'Comprobar',
      listen: 'Escuchar',
      slow: 'Lento',
      stop: 'Detener',
      offline: 'Sin conexión',
      offlineNotice: 'Modo sin conexión — tus lecciones y vocabulario árabe siguen funcionando localmente.',
      installApp: 'Instalar',
      showTranslation: 'Mostrar traducción',
      hideTranslation: 'Ocultar traducción',
      showDiacritics: 'Diacríticos (tashkīl)',
      noResults: 'No se encontraron resultados.',
      minutes: 'min',
      lessons: 'lecciones',
      words: 'palabras',
      dayStreak: 'días seguidos',
      xp: 'XP',
      level: 'Nivel',
      searchPlaceholder: 'Buscar lecciones, palabras, lecturas o diálogos…',
      verifiedCurriculum: 'Currículo verificado',
      aiGenerated: 'Generado por IA — verificar precisión',
      clickAnyWord: 'Haz clic en cualquier palabra árabe para ver su significado, pronunciación y guardarla.',
      interfaceLanguage: 'Idioma de la interfaz',
      allSections: 'Todas las secciones',
    },
  },
  ar: {
    brandName: 'بيان',
    targetLabel: 'اللغة العربية الفصحى',
    nav: {
      dashboard: 'لوحة التعلم',
      path: 'المسار التعليمي',
      vocabulary: 'المفردات',
      review: 'المراجعة اليومية',
      reading: 'القراءة',
      listening: 'الاستماع',
      conversations: 'المحادثات',
      studio: 'المختبر البصري',
      aiTutor: 'المساعد الذكي',
      progress: 'التقدم والإحصاءات',
      settings: 'الإعدادات',
      search: 'بحث',
      about: 'عن المنصة',
      more: 'المزيد',
    },
    groups: {
      learn: 'التعلّم',
      practice: 'الممارسة',
      workspace: 'المتابعة',
    },
    common: {
      continueLearning: 'متابعة التعلم',
      startLearning: 'ابدأ التعلم',
      back: 'رجوع',
      next: 'متابعة',
      previous: 'السابق',
      finish: 'إنهاء الدرس',
      cancel: 'إلغاء',
      save: 'حفظ الكلمة',
      saved: 'محفوظة',
      delete: 'حذف',
      reset: 'إعادة ضبط',
      close: 'إغلاق',
      retry: 'حاول مرة أخرى',
      check: 'تحقق من الإجابة',
      listen: 'استمع',
      slow: 'بطيء',
      stop: 'إيقاف',
      offline: 'غير متصل',
      offlineNotice: 'وضع عدم الاتصال — جميع الدروس المحفوظة والمفردات تعمل محلياً على جهازك.',
      installApp: 'تثبيت التطبيق',
      showTranslation: 'إظهار الترجمة',
      hideTranslation: 'إخفاء الترجمة',
      showDiacritics: 'التشكيل',
      noResults: 'لا توجد نتائج مطابقة.',
      minutes: 'دقيقة',
      lessons: 'دروس',
      words: 'كلمات',
      dayStreak: 'أيام متتالية',
      xp: 'نقطة',
      level: 'المستوى',
      searchPlaceholder: 'ابحث في الدروس أو المفردات أو القراءة أو المحادثات…',
      verifiedCurriculum: 'منهج موثق',
      aiGenerated: 'محتوى مولّد بالذكاء الاصطناعي — يُرجى التحقق من دقته',
      clickAnyWord: 'اضغط على أي كلمة عربية لعرض معناها ونطقها وحفظها في مفرداتك.',
      interfaceLanguage: 'لغة الواجهة',
      allSections: 'جميع الأقسام',
    },
  },
};
