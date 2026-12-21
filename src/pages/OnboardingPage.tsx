import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { INTERFACE_LANGUAGES, UI_COPY } from '../config/i18n';
import { useAppStore } from '../stores/useAppStore';
import type { LevelCode, UILanguage } from '../types';
import { BayanLogoMark } from '../components/illustrations/Illustrations';

const INTEREST_OPTIONS: { id: string; en: string; fr: string; es: string; ar: string }[] = [
  { id: 'everyday', en: 'Everyday conversation', fr: 'Conversation quotidienne', es: 'Conversación diaria', ar: 'المحادثة اليومية' },
  { id: 'travel', en: 'Travel & culture', fr: 'Voyage et culture', es: 'Viajes y cultura', ar: 'السفر والثقافة' },
  { id: 'work', en: 'Work & career', fr: 'Travail et carrière', es: 'Trabajo y carrera', ar: 'العمل والمهنة' },
  { id: 'reading', en: 'Reading & literature', fr: 'Lecture et littérature', es: 'Lectura y literatura', ar: 'القراءة والأدب' },
  { id: 'food', en: 'Food & dining', fr: 'Cuisine et cafés', es: 'Comida y cafés', ar: 'الطعام والمقاهي' },
  { id: 'education', en: 'Academic study', fr: 'Études académiques', es: 'Estudio académico', ar: 'الدراسة الأكاديمية' },
];

const LEVEL_OPTIONS: { code: LevelCode; en: string; fr: string; es: string; ar: string }[] = [
  { code: 'A0', en: 'Absolute beginner — I am starting from scratch', fr: 'Grand débutant — je pars de zéro', es: 'Principiante absoluto — empiezo desde cero', ar: 'مبتدئ تماماً — أبدأ من الصفر' },
  { code: 'A1', en: 'Beginner — I know a few words and greetings', fr: 'Débutant — je connais quelques salutations', es: 'Principiante — conozco algunas palabras y saludos', ar: 'مبتدئ — أعرف بعض التحيات والكلمات' },
  { code: 'A2', en: 'Elementary — I can read simple sentences', fr: 'Élémentaire — je lis des phrases simples', es: 'Elemental — puedo leer frases sencillas', ar: 'أساسي — أستطيع فهم جمل بسيطة' },
  { code: 'B1', en: 'Intermediate — I can hold everyday conversations', fr: 'Intermédiaire — je tiens des discussions courantes', es: 'Intermedio — mantengo conversaciones diarias', ar: 'متوسط — أتحدث في المواقف اليومية' },
];

const ONBOARDING_COPY: Record<
  UILanguage,
  {
    step1Title: string;
    step1Sub: string;
    step2Title: string;
    step2Sub: string;
    placementLink: string;
    step3Title: string;
    step3Sub: string;
    step4Title: string;
    step4Sub: string;
    nameLabel: string;
    namePlaceholder: string;
    targetLabel: string;
    interfaceLabel: string;
    levelLabel: string;
    goalLabel: string;
    primaryBadge: string;
    rtlNote: string;
  }
> = {
  en: {
    step1Title: 'Choose your interface language',
    step1Sub: 'You are learning Modern Standard Arabic. Pick the language you prefer for menus and explanations.',
    step2Title: 'Choose your Arabic starting level',
    step2Sub: 'Start from absolute zero or take the optional quick placement check.',
    placementLink: 'Not sure? Take the optional Arabic placement test →',
    step3Title: 'Daily target & interests',
    step3Sub: 'Pick a calm pace you can sustain consistently.',
    step4Title: 'Create your local profile',
    step4Sub: 'Stored only on this device inside IndexedDB. No email or password required.',
    nameLabel: 'Your name (optional)',
    namePlaceholder: 'e.g. Alex',
    targetLabel: 'Target language:',
    interfaceLabel: 'Interface language:',
    levelLabel: 'Starting level:',
    goalLabel: 'Daily goal:',
    primaryBadge: 'Supported',
    rtlNote: 'Arabic RTL interface option',
  },
  fr: {
    step1Title: 'Choisissez la langue de l’interface',
    step1Sub: 'Vous apprenez l’arabe standard moderne. Choisissez la langue des menus et des explications.',
    step2Title: 'Choisissez votre niveau d’arabe',
    step2Sub: 'Commencez de zéro ou passez le test de positionnement facultatif.',
    placementLink: 'Incertain ? Passer le test de niveau d’arabe →',
    step3Title: 'Objectif quotidien et centres d’intérêt',
    step3Sub: 'Choisissez un rythme régulier et confortable.',
    step4Title: 'Créez votre profil local',
    step4Sub: 'Enregistré uniquement sur cet appareil dans IndexedDB. Aucun compte requis.',
    nameLabel: 'Votre prénom (optionnel)',
    namePlaceholder: 'ex. Camille',
    targetLabel: 'Langue étudiée :',
    interfaceLabel: 'Interface :',
    levelLabel: 'Niveau de départ :',
    goalLabel: 'Objectif quotidien :',
    primaryBadge: 'Interface',
    rtlNote: 'Option d’interface arabe (RTL)',
  },
  es: {
    step1Title: 'Elige el idioma de la interfaz',
    step1Sub: 'Estudias árabe estándar moderno. Selecciona el idioma para menús y explicaciones.',
    step2Title: 'Elige tu nivel inicial de árabe',
    step2Sub: 'Empieza desde cero o realiza la prueba rápida opcional de nivel.',
    placementLink: '¿No estás seguro? Haz la prueba opcional de árabe →',
    step3Title: 'Meta diaria e intereses',
    step3Sub: 'Elige un ritmo tranquilo que puedas mantener.',
    step4Title: 'Crea tu perfil local',
    step4Sub: 'Se guarda solo en este dispositivo en IndexedDB. Sin correo ni contraseña.',
    nameLabel: 'Tu nombre (opcional)',
    namePlaceholder: 'ej. Sofía',
    targetLabel: 'Idioma objetivo:',
    interfaceLabel: 'Interfaz:',
    levelLabel: 'Nivel inicial:',
    goalLabel: 'Meta diaria:',
    primaryBadge: 'Interfaz',
    rtlNote: 'Opción de interfaz en árabe (RTL)',
  },
  ar: {
    step1Title: 'اختر لغة الواجهة',
    step1Sub: 'أنت تتعلم اللغة العربية الفصحى. اختر لغة القوائم والشروحات التي تفضّلها.',
    step2Title: 'اختر مستواك الحالي في العربية',
    step2Sub: 'ابدأ من الصفر أو خذ اختبار تحديد المستوى الاختياري.',
    placementLink: 'لا تعرف مستواك؟ خذ اختبار تحديد المستوى الاختياري ←',
    step3Title: 'هدفك اليومي واهتماماتك',
    step3Sub: 'اختر وتيرة مريحة يمكنك الاستمرار عليها.',
    step4Title: 'إنشاء ملفك المحلي',
    step4Sub: 'يُحفظ هذا الملف محلياً على جهازك فقط. لا حاجة لبريد إلكتروني أو كلمة مرور.',
    nameLabel: 'الاسم (اختياري)',
    namePlaceholder: 'مثال: سارة',
    targetLabel: 'اللغة المستهدفة:',
    interfaceLabel: 'لغة الواجهة:',
    levelLabel: 'المستوى:',
    goalLabel: 'الهدف اليومي:',
    primaryBadge: 'متاح',
    rtlNote: 'واجهة عربية كاملة (RTL)',
  },
};

const INTERFACE_ORDER: UILanguage[] = ['en', 'fr', 'es', 'ar'];

export const OnboardingPage: React.FC = () => {
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const navigate = useAppStore((s) => s.navigate);

  const [step, setStep] = useState(1);
  const [nativeLanguage, setNativeLanguage] = useState<UILanguage>('en');
  const [level, setLevel] = useState<LevelCode>('A0');
  const [dailyGoal, setDailyGoal] = useState(15);
  const [interests, setInterests] = useState<string[]>(['everyday', 'travel']);
  const [name, setName] = useState('');

  const langMeta = INTERFACE_LANGUAGES[nativeLanguage];
  const uiCopy = UI_COPY[nativeLanguage];
  const t = ONBOARDING_COPY[nativeLanguage];

  const toggleInterest = (id: string) => {
    setInterests((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleFinish = async () => {
    await completeOnboarding({
      name,
      nativeLanguage,
      currentLevel: level,
      dailyGoalMinutes: dailyGoal,
      interests: interests.length ? interests : ['everyday'],
    });
  };

  return (
    <div dir={langMeta.dir} className="min-h-screen bg-[var(--canvas)] flex flex-col">
      <header className="px-6 h-16 border-b border-[var(--border)] bg-[var(--surface)] flex items-center justify-between">
        <button type="button" onClick={() => navigate('landing')} className="flex items-center gap-2 cursor-pointer">
          <BayanLogoMark className="w-6 h-6" />
          <span className="font-display font-bold text-[var(--ink)]">{uiCopy.brandName}</span>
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
              <p className="text-xs font-semibold text-[var(--sage)] mb-1.5">
                {uiCopy.targetLabel} · اَلْعَرَبِيَّةُ
              </p>
              <h1 className="font-display text-2xl font-bold text-[var(--ink)]">
                {t.step1Title}
              </h1>
              <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                {t.step1Sub}
              </p>

              <div className="mt-6 grid sm:grid-cols-2 gap-3">
                {INTERFACE_ORDER.map((code) => {
                  const meta = INTERFACE_LANGUAGES[code];
                  const active = nativeLanguage === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setNativeLanguage(code)}
                      className={`p-4 rounded-xl border text-start transition-colors cursor-pointer ${
                        active
                          ? 'border-[var(--brand)] bg-[var(--surface-subtle)]'
                          : 'border-[var(--border)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-base font-semibold text-[var(--ink)] ${code === 'ar' ? 'font-arabic' : 'font-display'}`}>
                          {meta.nativeName}
                        </span>
                        <span className="font-mono-data text-[11px] uppercase text-[var(--ink-muted)]">
                          {code}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                        {meta.primary ? meta.englishName : t.rtlNote}
                      </p>
                    </button>
                  );
                })}
              </div>
              {nativeLanguage === 'fr' || nativeLanguage === 'es' ? (
                <p className="mt-4 text-xs text-[var(--ink-muted)]">
                  {nativeLanguage === 'fr'
                    ? 'Les menus sont en français. Certaines gloses détaillées du programme s’affichent temporairement en anglais.'
                    : 'Los menús están en español. Algunas glosas detalladas del currículo se muestran temporalmente en inglés.'}
                </p>
              ) : null}
            </div>
          )}

          {step === 2 && (
            <div>
              <h1 className="font-display text-2xl font-bold text-[var(--ink)]">
                {t.step2Title}
              </h1>
              <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                {t.step2Sub}
              </p>

              <div className="mt-6 grid gap-2.5">
                {LEVEL_OPTIONS.map((lvl) => (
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
                      <p className="text-sm font-medium text-[var(--ink)] mt-0.5">{lvl[nativeLanguage]}</p>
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
                {t.placementLink}
              </button>
            </div>
          )}

          {step === 3 && (
            <div>
              <h1 className="font-display text-2xl font-bold text-[var(--ink)]">
                {t.step3Title}
              </h1>
              <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                {t.step3Sub}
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
                    {m} {uiCopy.common.minutes}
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
                      {opt[nativeLanguage]}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h1 className="font-display text-2xl font-bold text-[var(--ink)]">
                {t.step4Title}
              </h1>
              <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                {t.step4Sub}
              </p>

              <label className="block mt-6">
                <span className="text-xs font-medium text-[var(--ink-secondary)]">
                  {t.nameLabel}
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.namePlaceholder}
                  className="mt-1.5 w-full px-4 py-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--canvas)] text-[var(--ink)] text-base focus:border-[var(--sky)] focus:outline-none"
                />
              </label>

              <div className="mt-6 rounded-lg bg-[var(--surface-subtle)] p-4 text-xs text-[var(--ink-secondary)] space-y-1.5">
                <p><strong className="text-[var(--ink)]">{t.targetLabel}</strong> {uiCopy.targetLabel}</p>
                <p><strong className="text-[var(--ink)]">{t.interfaceLabel}</strong> {langMeta.nativeName}</p>
                <p><strong className="text-[var(--ink)]">{t.levelLabel}</strong> {level}</p>
                <p><strong className="text-[var(--ink)]">{t.goalLabel}</strong> {dailyGoal} {uiCopy.common.minutes}</p>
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
              <span>{uiCopy.common.back}</span>
            </button>

            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[var(--brand)] text-[var(--brand-ink)] text-sm font-medium hover:bg-[var(--brand-hover)] cursor-pointer"
              >
                <span>{uiCopy.common.next}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-lg bg-[var(--accent)] text-white text-sm font-semibold hover:bg-[var(--accent-hover)] cursor-pointer"
              >
                <span>{uiCopy.common.startLearning}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
