import type { ScenarioCategoryMeta } from '../../types/scenarios';

export const SCENARIO_CATEGORIES: ScenarioCategoryMeta[] = [
  {
    id: 'everyday-life',
    title: {
      en: 'Everyday Life',
      fr: 'Vie quotidienne',
      es: 'Vida cotidiana',
      ar: 'الحياة اليومية',
    },
    description: {
      en: 'Greetings, introductions, family, routines, weather, hobbies, and making plans.',
      fr: 'Salutations, présentations, famille, routines, météo et projets.',
      es: 'Saludos, presentaciones, familia, rutinas, clima y planes.',
      ar: 'التحيات والتعارف والأسرة والروتين اليومي والطقس والهوايات.',
    },
    illustrationKey: 'greeting',
    exampleTopics: [
      { en: 'Greetings & introductions', ar: 'التحيات والتعارف' },
      { en: 'Daily routines & weather', ar: 'الروتين اليومي والطقس' },
      { en: 'Making & declining plans', ar: 'الدعوات والخطط' },
    ],
  },
  {
    id: 'shopping-services',
    title: {
      en: 'Shopping & Services',
      fr: 'Achats et services',
      es: 'Compras y servicios',
      ar: 'التسوق والخدمات',
    },
    description: {
      en: 'Groceries, prices, clothing sizes and colors, returns, and paying at the cashier.',
      fr: 'Courses, prix, tailles, couleurs, retours et paiement en caisse.',
      es: 'Compras, precios, tallas, colores, devoluciones y pago en caja.',
      ar: 'شراء البقالة والملابس والسؤال عن الأسعار والمقاسات والألوان والدفع.',
    },
    illustrationKey: 'shopping',
    exampleTopics: [
      { en: 'Asking prices & sizes', ar: 'الأسعار والمقاسات' },
      { en: 'Paying at the cashier', ar: 'الدفع عند الصندوق' },
      { en: 'Asking for help in a shop', ar: 'طلب المساعدة في المتجر' },
    ],
  },
  {
    id: 'food-restaurants',
    title: {
      en: 'Food & Restaurants',
      fr: 'Cuisine et restaurants',
      es: 'Comida y restaurantes',
      ar: 'الطعام والمطاعم',
    },
    description: {
      en: 'Ordering meals, asking about menus and ingredients, café visits, and asking for the bill.',
      fr: 'Commander un repas, demander la carte, les ingrédients et l’addition.',
      es: 'Pedir comida, consultar el menú, ingredientes y pedir la cuenta.',
      ar: 'طلب الطعام والسؤال عن القائمة والمكونات وزيارة المقهى وطلب الحساب.',
    },
    illustrationKey: 'food',
    exampleTopics: [
      { en: 'Ordering food & drinks', ar: 'طلب الطعام والمشروبات' },
      { en: 'Asking about ingredients', ar: 'السؤال عن المكونات' },
      { en: 'Asking for the bill', ar: 'طلب الحساب' },
    ],
  },
  {
    id: 'healthcare-hospital',
    title: {
      en: 'Healthcare & Hospital',
      fr: 'Santé et hôpital',
      es: 'Salud y hospital',
      ar: 'الصحة والمستشفى',
    },
    description: {
      en: 'Educational conversations for appointments, describing symptoms, and clinic visits.',
      fr: 'Dialogues éducatifs pour rendez-vous, symptômes et visites médicales.',
      es: 'Diálogos educativos para citas, síntomas y visitas médicas.',
      ar: 'محادثات تعليمية للمواعيد ووصف الأعراض وزيارة الطبيب والصيدلية.',
    },
    illustrationKey: 'health',
    exampleTopics: [
      { en: 'Describing symptoms', ar: 'وصف الأعراض' },
      { en: 'Doctor, nurse & patient', ar: 'الطبيب والممرضة والمريض' },
      { en: 'Appointments & instructions', ar: 'المواعيد والإرشادات' },
    ],
  },
  {
    id: 'travel-transportation',
    title: {
      en: 'Travel & Transportation',
      fr: 'Voyages et transports',
      es: 'Viajes y transporte',
      ar: 'السفر والمواصلات',
    },
    description: {
      en: 'Airports, passport control, directions, taxis, hotels, and departure schedules.',
      fr: 'Aéroport, passeport, directions, taxis, hôtels et horaires.',
      es: 'Aeropuerto, pasaportes, direcciones, taxis, hoteles y horarios.',
      ar: 'المطار والجوازات والسؤال عن الاتجاهات والمواصلات والفنادق.',
    },
    illustrationKey: 'travel',
    exampleTopics: [
      { en: 'Asking for directions', ar: 'السؤال عن الاتجاهات' },
      { en: 'Airport check-in & gates', ar: 'إجراءات المطار والبوابات' },
      { en: 'Taxis & public transit', ar: 'سيارة الأجرة والمواصلات' },
    ],
  },
  {
    id: 'education-university',
    title: {
      en: 'Education & University',
      fr: 'Éducation et université',
      es: 'Educación y universidad',
      ar: 'التعليم والجامعة',
    },
    description: {
      en: 'Talking with classmates, teachers, homework, schedules, and studying together.',
      fr: 'Camarades, enseignants, devoirs, emplois du temps et révisions.',
      es: 'Compañeros, profesores, tareas, horarios y estudio en grupo.',
      ar: 'الحديث مع الزملاء والأساتذة والواجبات والجداول الدراسية.',
    },
    illustrationKey: 'school',
    exampleTopics: [
      { en: 'Talking with classmates', ar: 'الحديث مع الزملاء' },
      { en: 'Asking about homework', ar: 'السؤال عن الواجب' },
      { en: 'Schedules & library study', ar: 'الجداول والمذاكرة' },
    ],
  },
  {
    id: 'work-professional',
    title: {
      en: 'Work & Professional',
      fr: 'Travail et vie professionnelle',
      es: 'Trabajo y comunicación profesional',
      ar: 'العمل والتواصل المهني',
    },
    description: {
      en: 'Introducing yourself at work, meetings, clarifying tasks, and polite requests.',
      fr: 'Présentations professionnelles, réunions, clarifications et demandes polies.',
      es: 'Presentaciones laborales, reuniones, aclaraciones y solicitudes.',
      ar: 'التعريف بالنفس في العمل والاجتماعات وتوضيح المهام والطلبات المهنية.',
    },
    illustrationKey: 'work',
    exampleTopics: [
      { en: 'Workplace introductions', ar: 'التعارف في العمل' },
      { en: 'Scheduling meetings', ar: 'تحديد الاجتماعات' },
      { en: 'Asking for clarification', ar: 'طلب التوضيح' },
    ],
  },
  {
    id: 'social-situations',
    title: {
      en: 'Social Situations',
      fr: 'Situations sociales',
      es: 'Situaciones sociales',
      ar: 'المواقف الاجتماعية',
    },
    description: {
      en: 'Welcoming guests, congratulating, apologizing, thanking, and polite disagreement.',
      fr: 'Accueillir des invités, féliciter, s’excuser et remercier.',
      es: 'Recibir invitados, felicitar, disculparse y agradecer.',
      ar: 'استقبال الضيوف والتهنئة والاعتذار والشكر والاتفاق والاختلاف بأدب.',
    },
    illustrationKey: 'family',
    exampleTopics: [
      { en: 'Welcoming guests', ar: 'الترحيب بالضيوف' },
      { en: 'Apologizing & thanking', ar: 'الاعتذار والشكر' },
      { en: 'Polite agreement & disagreement', ar: 'الاتفاق والاختلاف بأدب' },
    ],
  },
];
