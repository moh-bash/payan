import type { UILanguage } from '../types';

export const UI_COPY: Record<UILanguage, {
  brandName: string;
  nav: {
    dashboard: string;
    path: string;
    vocabulary: string;
    review: string;
    reading: string;
    listening: string;
    conversations: string;
    aiTutor: string;
    progress: string;
    settings: string;
    search: string;
    about: string;
  };
  common: {
    continueLearning: string;
    startLearning: string;
    back: string;
    next: string;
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
    switchDirection: string;
    searchPlaceholder: string;
    verifiedCurriculum: string;
    aiGenerated: string;
    clickAnyWord: string;
  };
}> = {
  en: {
    brandName: 'Bayān',
    nav: {
      dashboard: 'Dashboard',
      path: 'Learning Path',
      vocabulary: 'Vocabulary',
      review: 'Daily Review',
      reading: 'Reading',
      listening: 'Listening',
      conversations: 'Conversations',
      aiTutor: 'AI Tutor',
      progress: 'Progress',
      settings: 'Settings',
      search: 'Search',
      about: 'About',
    },
    common: {
      continueLearning: 'Continue Learning',
      startLearning: 'Start Learning',
      back: 'Back',
      next: 'Continue',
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
      offlineNotice: 'Offline mode — all saved lessons and vocabulary continue to work locally.',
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
      switchDirection: 'Switch path',
      searchPlaceholder: 'Search lessons, words, readings, or dialogues…',
      verifiedCurriculum: 'Verified curriculum',
      aiGenerated: 'AI-generated — verify accuracy',
      clickAnyWord: 'Click any word to inspect its meaning, pronunciation, and save it.',
    },
  },
  ar: {
    brandName: 'بيان',
    nav: {
      dashboard: 'لوحة التعلم',
      path: 'المسار التعليمي',
      vocabulary: 'المفردات',
      review: 'المراجعة اليومية',
      reading: 'القراءة',
      listening: 'الاستماع',
      conversations: 'المحادثات',
      aiTutor: 'المساعد الذكي',
      progress: 'التقدم والإحصاءات',
      settings: 'الإعدادات',
      search: 'بحث',
      about: 'عن المنصة',
    },
    common: {
      continueLearning: 'متابعة التعلم',
      startLearning: 'ابدأ التعلم',
      back: 'رجوع',
      next: 'متابعة',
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
      switchDirection: 'تبديل المسار',
      searchPlaceholder: 'ابحث في الدروس أو المفردات أو القراءة أو المحادثات…',
      verifiedCurriculum: 'منهج موثق',
      aiGenerated: 'محتوى مولّد بالذكاء الاصطناعي — يُرجى التحقق من دقته',
      clickAnyWord: 'اضغط على أي كلمة لعرض معناها ونطقها وحفظها في مفرداتك.',
    },
  },
};
