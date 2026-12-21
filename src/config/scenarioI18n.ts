import type { UILanguage } from '../types';
import type { ScenarioProgressStatus } from '../types/scenarios';

export interface ScenarioUIStrings {
  pageEyebrow: string;
  tabScenarios: string;
  tabFunctional: string;
  tabClassic: string;
  searchPlaceholder: string;
  allCategories: string;
  allLevels: string;
  recommendedTitle: string;
  resumeLabel: string;
  startLabel: string;
  practiceAgainLabel: string;
  openScenario: string;
  backToLibrary: string;
  largeText: string;
  standardText: string;
  showTranslation: string;
  hideTranslation: string;
  showTranslit: string;
  hideTranslit: string;
  showNotes: string;
  hideNotes: string;
  showSpoken: string;
  hideSpoken: string;
  dialogueTab: string;
  rolePlayTab: string;
  activitiesTab: string;
  resourcesTab: string;
  speakers: string;
  objectives: string;
  setting: string;
  durationMin: string;
  saveWord: string;
  wordSaved: string;
  usefulExpressions: string;
  grammarReferences: string;
  openVisualLab: string;
  relatedLessons: string;
  relatedCollections: string;
  rolePlayIntro: string;
  pickCharacter: string;
  allCharacters: string;
  yourTurnCue: string;
  noMicNote: string;
  markRolePlayDone: string;
  rolePlayDone: string;
  playFullDialogue: string;
  spokenNoteBadge: string;
  msaEquivalent: string;
  educationalDisclaimer: string;
  noMatches: string;
  categoriesHeading: string;
  statusLabels: Record<ScenarioProgressStatus, string>;
  reasonLabels: {
    resume: string;
    'needs-practice': string;
    'level-match': string;
    'prereq-ready': string;
    'explore-next': string;
  };
  checkAnswer: string;
  tryAgain: string;
  resetOrder: string;
  clearResponse: string;
  completeScenario: string;
  scenarioSaved: string;
  functionalIntro: string;
  quickCheck: string;
}

export const SCENARIO_UI: Record<UILanguage, ScenarioUIStrings> = {
  en: {
    pageEyebrow: 'Real-world Arabic communication · Solo or screen-shared practice',
    tabScenarios: 'Scenarios',
    tabFunctional: 'Functional Arabic',
    tabClassic: 'Quick Role-Play',
    searchPlaceholder: 'Search scenarios, places, or expressions…',
    allCategories: 'All categories',
    allLevels: 'All levels',
    recommendedTitle: 'Recommended next',
    resumeLabel: 'Resume',
    startLabel: 'Start scenario',
    practiceAgainLabel: 'Practice again',
    openScenario: 'Open scenario',
    backToLibrary: 'All scenarios',
    largeText: 'Large text',
    standardText: 'Standard view',
    showTranslation: 'Show meaning',
    hideTranslation: 'Hide meaning',
    showTranslit: 'Show translit.',
    hideTranslit: 'Hide translit.',
    showNotes: 'Show notes',
    hideNotes: 'Hide notes',
    showSpoken: 'Spoken notes',
    hideSpoken: 'Hide spoken',
    dialogueTab: 'Dialogue',
    rolePlayTab: 'Role-Play',
    activitiesTab: 'Activities',
    resourcesTab: 'Vocab & Grammar',
    speakers: 'Characters',
    objectives: 'Objectives',
    setting: 'Setting',
    durationMin: 'min',
    saveWord: 'Save',
    wordSaved: 'Saved',
    usefulExpressions: 'Useful expressions',
    grammarReferences: 'Grammar references',
    openVisualLab: 'Open Visual Lab',
    relatedLessons: 'Related lessons',
    relatedCollections: 'Vocabulary collections',
    rolePlayIntro:
      'Choose a character to highlight your lines — or share your screen so each person reads a different character aloud.',
    pickCharacter: 'Select a character to highlight',
    allCharacters: 'Show all equally',
    yourTurnCue: 'Your line',
    noMicNote:
      'Role-play runs locally without a microphone. Speech recognition is not required or simulated here — read aloud and reveal meanings when helpful.',
    markRolePlayDone: 'Mark role-play practiced',
    rolePlayDone: 'Role-play practiced',
    playFullDialogue: 'Play full dialogue',
    spokenNoteBadge: 'Spoken alternative',
    msaEquivalent: 'MSA equivalent',
    educationalDisclaimer:
      'Educational language dialogue only — not medical advice. For real health concerns, consult a qualified professional.',
    noMatches: 'No scenarios match your filters yet.',
    categoriesHeading: 'Communication categories',
    statusLabels: {
      'not-started': 'Not started',
      started: 'Started',
      'in-progress': 'In progress',
      completed: 'Completed',
      'needs-practice': 'Needs practice',
      'strong-performance': 'Strong performance',
    },
    reasonLabels: {
      resume: 'Continue where you left off',
      'needs-practice': 'Recommended review',
      'level-match': 'Matches your level',
      'prereq-ready': 'Ready after prior lessons',
      'explore-next': 'Explore next',
    },
    checkAnswer: 'Check answer',
    tryAgain: 'Try again',
    resetOrder: 'Reset order',
    clearResponse: 'Clear',
    completeScenario: 'Save scenario progress',
    scenarioSaved: 'Scenario progress saved locally.',
    functionalIntro:
      'Learn how to express real intentions in Arabic — politely, naturally, and with clear register distinctions.',
    quickCheck: 'Quick check',
  },
  fr: {
    pageEyebrow: 'Communication arabe concrète · Seul ou en écran partagé',
    tabScenarios: 'Scénarios',
    tabFunctional: 'Arabe fonctionnel',
    tabClassic: 'Jeu de rôle rapide',
    searchPlaceholder: 'Rechercher un scénario ou une expression…',
    allCategories: 'Toutes les catégories',
    allLevels: 'Tous les niveaux',
    recommendedTitle: 'Recommandé ensuite',
    resumeLabel: 'Reprendre',
    startLabel: 'Commencer',
    practiceAgainLabel: 'Repratiquer',
    openScenario: 'Ouvrir',
    backToLibrary: 'Tous les scénarios',
    largeText: 'Grand texte',
    standardText: 'Vue standard',
    showTranslation: 'Afficher le sens',
    hideTranslation: 'Masquer le sens',
    showTranslit: 'Translittération',
    hideTranslit: 'Masquer translitt.',
    showNotes: 'Afficher notes',
    hideNotes: 'Masquer notes',
    showSpoken: 'Variante parlée',
    hideSpoken: 'Masquer variante',
    dialogueTab: 'Dialogue',
    rolePlayTab: 'Jeu de rôle',
    activitiesTab: 'Activités',
    resourcesTab: 'Mots & Grammaire',
    speakers: 'Personnages',
    objectives: 'Objectifs',
    setting: 'Contexte',
    durationMin: 'min',
    saveWord: 'Enregistrer',
    wordSaved: 'Enregistré',
    usefulExpressions: 'Expressions utiles',
    grammarReferences: 'Repères grammaticaux',
    openVisualLab: 'Ouvrir le Labo visuel',
    relatedLessons: 'Leçons liées',
    relatedCollections: 'Collections de vocabulaire',
    rolePlayIntro:
      'Choisissez un personnage pour surligner vos répliques — ou partagez l’écran pour lire chacun un rôle à voix haute.',
    pickCharacter: 'Choisir un personnage',
    allCharacters: 'Tout afficher',
    yourTurnCue: 'Votre réplique',
    noMicNote:
      'Aucun micro requis. Aucune reconnaissance vocale n’est simulée : lisez à voix haute et affichez le sens au besoin.',
    markRolePlayDone: 'Marquer comme pratiqué',
    rolePlayDone: 'Jeu de rôle pratiqué',
    playFullDialogue: 'Lire le dialogue entier',
    spokenNoteBadge: 'Variante parlée',
    msaEquivalent: 'Équivalent arabe standard',
    educationalDisclaimer:
      'Dialogue éducatif uniquement — ne constitue pas un avis médical.',
    noMatches: 'Aucun scénario ne correspond à vos filtres.',
    categoriesHeading: 'Catégories de communication',
    statusLabels: {
      'not-started': 'Non commencé',
      started: 'Commencé',
      'in-progress': 'En cours',
      completed: 'Terminé',
      'needs-practice': 'À revoir',
      'strong-performance': 'Très bonne maîtrise',
    },
    reasonLabels: {
      resume: 'Reprendre là où vous étiez',
      'needs-practice': 'Révision conseillée',
      'level-match': 'Adapté à votre niveau',
      'prereq-ready': 'Prêt après les leçons',
      'explore-next': 'À découvrir',
    },
    checkAnswer: 'Vérifier',
    tryAgain: 'Réessayer',
    resetOrder: 'Réinitialiser',
    clearResponse: 'Effacer',
    completeScenario: 'Enregistrer le progrès',
    scenarioSaved: 'Progrès enregistré localement.',
    functionalIntro:
      'Apprenez à exprimer vos intentions en arabe avec politesse et registre adapté.',
    quickCheck: 'Vérification rapide',
  },
  es: {
    pageEyebrow: 'Comunicación árabe real · Individual o pantalla compartida',
    tabScenarios: 'Escenarios',
    tabFunctional: 'Árabe funcional',
    tabClassic: 'Rol rápido',
    searchPlaceholder: 'Buscar escenarios o expresiones…',
    allCategories: 'Todas las categorías',
    allLevels: 'Todos los niveles',
    recommendedTitle: 'Recomendado',
    resumeLabel: 'Continuar',
    startLabel: 'Iniciar',
    practiceAgainLabel: 'Practicar de nuevo',
    openScenario: 'Abrir',
    backToLibrary: 'Todos los escenarios',
    largeText: 'Texto grande',
    standardText: 'Vista normal',
    showTranslation: 'Ver significado',
    hideTranslation: 'Ocultar significado',
    showTranslit: 'Transliteración',
    hideTranslit: 'Ocultar translit.',
    showNotes: 'Ver notas',
    hideNotes: 'Ocultar notas',
    showSpoken: 'Nota coloquial',
    hideSpoken: 'Ocultar coloquial',
    dialogueTab: 'Diálogo',
    rolePlayTab: 'Role-play',
    activitiesTab: 'Actividades',
    resourcesTab: 'Vocabulario y gramática',
    speakers: 'Personajes',
    objectives: 'Objetivos',
    setting: 'Contexto',
    durationMin: 'min',
    saveWord: 'Guardar',
    wordSaved: 'Guardado',
    usefulExpressions: 'Expresiones útiles',
    grammarReferences: 'Referencias gramaticales',
    openVisualLab: 'Abrir Laboratorio visual',
    relatedLessons: 'Lecciones relacionadas',
    relatedCollections: 'Colecciones de vocabulario',
    rolePlayIntro:
      'Elige un personaje para resaltar tus líneas o comparte pantalla para que cada persona lea un papel en voz alta.',
    pickCharacter: 'Elegir personaje',
    allCharacters: 'Mostrar todos',
    yourTurnCue: 'Tu turno',
    noMicNote:
      'Funciona sin micrófono. No se simula reconocimiento de voz: lee en voz alta y muestra el significado cuando lo necesites.',
    markRolePlayDone: 'Marcar como practicado',
    rolePlayDone: 'Role-play practicado',
    playFullDialogue: 'Reproducir diálogo completo',
    spokenNoteBadge: 'Variante hablada',
    msaEquivalent: 'Equivalente estándar',
    educationalDisclaimer:
      'Diálogo educativo únicamente; no sustituye consejo médico profesional.',
    noMatches: 'Ningún escenario coincide con tus filtros.',
    categoriesHeading: 'Categorías de comunicación',
    statusLabels: {
      'not-started': 'Sin empezar',
      started: 'Iniciado',
      'in-progress': 'En curso',
      completed: 'Completado',
      'needs-practice': 'Necesita práctica',
      'strong-performance': 'Buen dominio',
    },
    reasonLabels: {
      resume: 'Continúa donde lo dejaste',
      'needs-practice': 'Repaso recomendado',
      'level-match': 'Acorde a tu nivel',
      'prereq-ready': 'Listo tras lecciones previas',
      'explore-next': 'Explorar después',
    },
    checkAnswer: 'Comprobar',
    tryAgain: 'Reintentar',
    resetOrder: 'Reiniciar orden',
    clearResponse: 'Limpiar',
    completeScenario: 'Guardar progreso',
    scenarioSaved: 'Progreso guardado localmente.',
    functionalIntro:
      'Aprende a expresar intenciones reales en árabe con cortesía y registro adecuado.',
    quickCheck: 'Prueba rápida',
  },
  ar: {
    pageEyebrow: 'التواصل العربي الواقعي · للتعلم الفردي أو عبر مشاركة الشاشة',
    tabScenarios: 'المواقف الواقعية',
    tabFunctional: 'العربية الوظيفية',
    tabClassic: 'محادثة سريعة',
    searchPlaceholder: 'ابحث عن موقف أو مكان أو عبارة…',
    allCategories: 'كل الفئات',
    allLevels: 'كل المستويات',
    recommendedTitle: 'مقترح لك الآن',
    resumeLabel: 'متابعة',
    startLabel: 'ابدأ الموقف',
    practiceAgainLabel: 'أعد التدريب',
    openScenario: 'فتح الموقف',
    backToLibrary: 'جميع المواقف',
    largeText: 'خط كبير',
    standardText: 'عرض عادي',
    showTranslation: 'إظهار المعنى',
    hideTranslation: 'إخفاء المعنى',
    showTranslit: 'النطق اللاتيني',
    hideTranslit: 'إخفاء النطق',
    showNotes: 'إظهار الملاحظات',
    hideNotes: 'إخفاء الملاحظات',
    showSpoken: 'بدائل عامية',
    hideSpoken: 'إخفاء العامية',
    dialogueTab: 'الحوار',
    rolePlayTab: 'تمثيل الأدوار',
    activitiesTab: 'الأنشطة',
    resourcesTab: 'المفردات والقواعد',
    speakers: 'الشخصيات',
    objectives: 'أهداف التعلم',
    setting: 'المكان والسياق',
    durationMin: 'دقيقة',
    saveWord: 'حفظ',
    wordSaved: 'محفوظة',
    usefulExpressions: 'عبارات مفيدة',
    grammarReferences: 'مراجع نحوية',
    openVisualLab: 'فتح المختبر البصري',
    relatedLessons: 'دروس مرتبطة',
    relatedCollections: 'مجموعات المفردات',
    rolePlayIntro:
      'اختر شخصية لإبراز أدوارها، أو شارك الشاشة ليقرأ كل شخص دور شخصية بصوت عالٍ.',
    pickCharacter: 'اختر شخصية لإبرازها',
    allCharacters: 'إظهار الجميع بالتساوي',
    yourTurnCue: 'دورك',
    noMicNote:
      'لا يتطلب تمثيل الأدوار ميكروفوناً، ولا يتم ادّعاء تقييم الصوت. اقرأ بصوت عالٍ وأظهر الترجمة عند الحاجة.',
    markRolePlayDone: 'تحديد تمثيل الأدوار كمُنجَز',
    rolePlayDone: 'تم التدريب على الأدوار',
    playFullDialogue: 'تشغيل الحوار كاملاً',
    spokenNoteBadge: 'بديل محكي',
    msaEquivalent: 'المقابل الفصيح',
    educationalDisclaimer:
      'محتوى تعليمي لغوي فقط وليس نصيحة طبية. للحالات الصحية يُرجى استشارة مختص.',
    noMatches: 'لا توجد مواقف مطابقة للبحث.',
    categoriesHeading: 'فئات التواصل',
    statusLabels: {
      'not-started': 'لم يبدأ',
      started: 'بدأ',
      'in-progress': 'قيد التقدم',
      completed: 'مكتمل',
      'needs-practice': 'يحتاج تدريب',
      'strong-performance': 'أداء قوي',
    },
    reasonLabels: {
      resume: 'أكمل من حيث توقفت',
      'needs-practice': 'مراجعة مقترحة',
      'level-match': 'مناسب لمستواك',
      'prereq-ready': 'جاهز بعد الدروس السابقة',
      'explore-next': 'للاستكشاف لاحقاً',
    },
    checkAnswer: 'تحقق من الإجابة',
    tryAgain: 'حاول مرة أخرى',
    resetOrder: 'إعادة الترتيب',
    clearResponse: 'مسح',
    completeScenario: 'حفظ التقدم',
    scenarioSaved: 'تم حفظ تقدم الموقف محلياً.',
    functionalIntro:
      'تعلّم التعبير عن مقاصدك في العربية بأدب ووضوح مع التمييز بين درجات الرسمية.',
    quickCheck: 'سؤال سريع',
  },
};
