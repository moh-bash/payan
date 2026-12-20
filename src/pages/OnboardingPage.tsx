import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import type { LearningDirection, LevelCode, UILanguage } from '../types';
import { BayanLogoMark } from '../components/illustrations/Illustrations';

const INTEREST_OPTIONS = [
  { id: 'everyday', en: 'Everyday conversation', ar: 'المحادثة اليومية' },
  { id: 'travel', en: 'Travel & culture', ar: 'السفر والثقافة' },
  { id: 'work', en: 'Work & career', ar: 'العمل والمهنة' },
  { id: 'reading', en: 'Reading & literature', ar: 'القراءة والأدب' },
  { id: 'food', en: 'Food & dining', ar: 'الطعام والمقاهي' },
  { id: 'education', en: 'Academic study', ar: 'الدراسة الأكاديمية' },
];

export const OnboardingPage: React.FC = () => {
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const navigate = useAppStore((s) => s.navigate);

  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState<LearningDirection>('en-to-ar');
  const [nativeLanguage, setNativeLanguage] = useState<UILanguage>('en');
  const [level, setLevel] = useState<LevelCode>('A0');
  const [dailyGoal, setDailyGoal] = useState(15);
  const [interests, setInterests] = useState<string[]>(['everyday', 'travel']);
  const [name, setName] = useState('');

  const handleSelectDirection = (dir: LearningDirection) => {
    setDirection(dir);
    setNativeLanguage(dir === 'ar-to-en' ? 'ar' : 'en');
  };

  const toggleInterest = (id: string) => {
    setInterests((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleFinish = async () => {
    await completeOnboarding({
      name,
      nativeLanguage,
      learningDirection: direction,
      currentLevel: level,
      dailyGoalMinutes: dailyGoal,
      interests: interests.length ? interests : ['everyday'],
    });
  };

  const isAr = nativeLanguage === 'ar';

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="min-h-screen bg-[var(--canvas)] flex flex-col">
      <header className="px-6 h-16 border-b border-[var(--border)] bg-[var(--surface)] flex items-center justify-between">
        <button type="button" onClick={() => navigate('landing')} className="flex items-center gap-2 cursor-pointer">
          <BayanLogoMark className="w-6 h-6" />
          <span className="font-display font-bold text-[var(--ink)]">{isAr ? 'بيان' : 'Bayān'}</span>
        </button>
        <span className="text-xs font-mono-data text-[var(--ink-muted)]">
          {step} / 4
        </span>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-xl rounded-xl border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-9">
          <div className="w-full h-1.5 rounded-full bg-[var(--surface-subtle)] mb-7 overflow-hidden">
            <div
              className="h-full bg-[var(--accent)] transition-all duration-200"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>

          {step === 1 && (
            <div>
              <h1 className="font-display text-2xl font-bold text-[var(--ink)]">
                {isAr ? 'ما اللغة التي تريد تعلّمها؟' : 'Which language would you like to learn?'}
              </h1>
              <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                {isAr
                  ? 'يمكنك التبديل بين المسارين لاحقاً دون فقدان تقدمك.'
                  : 'You can switch paths anytime later without losing your saved progress.'}
              </p>

              <div className="mt-6 grid gap-3">
                <button
                  type="button"
                  onClick={() => handleSelectDirection('en-to-ar')}
                  className={`p-5 rounded-xl border text-start transition-colors cursor-pointer ${
                    direction === 'en-to-ar'
                      ? 'border-[var(--brand)] bg-[var(--surface-subtle)]'
                      : 'border-[var(--border)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-base font-semibold text-[var(--ink)]">Learn Arabic (MSA)</span>
                    <span className="font-arabic text-xl font-semibold text-[var(--sage)]">اَلْعَرَبِيَّةُ</span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                    Interface in English · Vocalized Arabic with full diacritics
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectDirection('ar-to-en')}
                  className={`p-5 rounded-xl border text-start transition-colors cursor-pointer ${
                    direction === 'ar-to-en'
                      ? 'border-[var(--brand)] bg-[var(--surface-subtle)]'
                      : 'border-[var(--border)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-arabic text-base font-semibold text-[var(--ink)]">تَعَلَّمِ اللُّغَةَ الإنجليزية</span>
                    <span className="font-display text-base font-semibold text-[var(--sky)]">English</span>
                  </div>
                  <p className="mt-1 font-arabic text-xs text-[var(--ink-secondary)]">
                    واجهة عربية بالكامل · شروحات صوتية وقواعد مبسطة للناطقين بالعربية
                  </p>
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h1 className="font-display text-2xl font-bold text-[var(--ink)]">
                {isAr ? 'اختر مستواك الحالي' : 'Choose your starting level'}
              </h1>
              <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                {isAr
                  ? 'ابدأ من الصفر أو خذ اختبار تحديد المستوى الاختياري.'
                  : 'Start from absolute zero or take the optional quick placement check.'}
              </p>

              <div className="mt-6 grid gap-2.5">
                {([
                  { code: 'A0', en: 'Absolute beginner — I am starting from scratch', ar: 'مبتدئ تماماً — أبدأ من الصفر' },
                  { code: 'A1', en: 'Beginner — I know a few words and greetings', ar: 'مبتدئ — أعرف بعض التحيات والكلمات' },
                  { code: 'A2', en: 'Elementary — I can read simple sentences', ar: 'أساسي — أستطيع فهم جمل بسيطة' },
                  { code: 'B1', en: 'Intermediate — I can hold everyday conversations', ar: 'متوسط — أتحدث في المواقف اليومية' },
                ] as const).map((lvl) => (
                  <button
                    key={lvl.code}
                    type="button"
                    onClick={() => setLevel(lvl.code)}
                    className={`p-4 rounded-xl border text-start flex items-center justify-between gap-3 cursor-pointer ${
                      level === lvl.code
                        ? 'border-[var(--brand)] bg-[var(--surface-subtle)]'
                        : 'border-[var(--border)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div>
                      <span className="font-mono-data text-xs font-semibold text-[var(--accent)]">{lvl.code}</span>
                      <p className="text-sm font-medium text-[var(--ink)] mt-0.5">{isAr ? lvl.ar : lvl.en}</p>
                    </div>
                    {level === lvl.code && <Check className="w-4 h-4 text-[var(--sage)] shrink-0" />}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => navigate('placement')}
                className="mt-4 text-xs font-medium text-[var(--sky)] hover:underline cursor-pointer"
              >
                {isAr ? 'لا تعرف مستواك؟ خذ اختبار تحديد المستوى الاختياري ←' : 'Not sure? Take the optional placement test →'}
              </button>
            </div>
          )}

          {step === 3 && (
            <div>
              <h1 className="font-display text-2xl font-bold text-[var(--ink)]">
                {isAr ? 'هدفك اليومي واهتماماتك' : 'Daily target & interests'}
              </h1>
              <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                {isAr ? 'اختر وتيرة مريحة يمكنك الاستمرار عليها.' : 'Pick a calm pace you can sustain consistently.'}
              </p>

              <div className="mt-6 grid grid-cols-4 gap-2.5">
                {[10, 15, 25, 40].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setDailyGoal(m)}
                    className={`py-3 rounded-lg border text-sm font-medium font-mono-data cursor-pointer ${
                      dailyGoal === m
                        ? 'border-[var(--brand)] bg-[var(--brand)] text-[var(--brand-ink)]'
                        : 'border-[var(--border)] text-[var(--ink)] hover:bg-[var(--surface-subtle)]'
                    }`}
                  >
                    {m} {isAr ? 'د' : 'min'}
                  </button>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map((opt) => {
                  const active = interests.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleInterest(opt.id)}
                      className={`px-3.5 py-2 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                        active
                          ? 'border-[var(--sage)] bg-[var(--sage-soft)] text-[var(--sage)]'
                          : 'border-[var(--border)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      {isAr ? opt.ar : opt.en}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h1 className="font-display text-2xl font-bold text-[var(--ink)]">
                {isAr ? 'إنشاء ملفك المحلي' : 'Create your local profile'}
              </h1>
              <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                {isAr
                  ? 'يُحفظ هذا الملف محلياً على جهازك فقط. لا حاجة لبريد إلكتروني أو كلمة مرور.'
                  : 'Stored only on this device inside IndexedDB. No email or password required.'}
              </p>

              <label className="block mt-6">
                <span className="text-xs font-medium text-[var(--ink-secondary)]">
                  {isAr ? 'الاسم (اختياري)' : 'Your name (optional)'}
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isAr ? 'مثال: سارة' : 'e.g. Alex'}
                  className="mt-1.5 w-full px-4 py-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--canvas)] text-[var(--ink)] text-base focus:border-[var(--sky)] focus:outline-none"
                />
              </label>

              <div className="mt-6 rounded-lg bg-[var(--surface-subtle)] p-4 text-xs text-[var(--ink-secondary)] space-y-1.5">
                <p><strong className="text-[var(--ink)]">{isAr ? 'المسار:' : 'Path:'}</strong> {direction === 'en-to-ar' ? 'Learn Arabic (MSA)' : 'تعلّم الإنجليزية'}</p>
                <p><strong className="text-[var(--ink)]">{isAr ? 'المستوى:' : 'Level:'}</strong> {level}</p>
                <p><strong className="text-[var(--ink)]">{isAr ? 'الهدف اليومي:' : 'Daily goal:'}</strong> {dailyGoal} {isAr ? 'دقيقة' : 'minutes'}</p>
              </div>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between gap-4 pt-5 border-t border-[var(--border)]">
            <button
              type="button"
              onClick={() => (step > 1 ? setStep(step - 1) : navigate('landing'))}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
              <span>{isAr ? 'رجوع' : 'Back'}</span>
            </button>

            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[var(--brand)] text-[var(--brand-ink)] text-sm font-medium hover:bg-[var(--brand-hover)] cursor-pointer"
              >
                <span>{isAr ? 'التالي' : 'Continue'}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-lg bg-[var(--accent)] text-white text-sm font-semibold hover:bg-[var(--accent-hover)] cursor-pointer"
              >
                <span>{isAr ? 'ابدأ التعلم' : 'Start Learning'}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
