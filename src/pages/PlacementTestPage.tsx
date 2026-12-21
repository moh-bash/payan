import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { INTERFACE_LANGUAGES, resolveLocalizedText, UI_COPY } from '../config/i18n';
import { PLACEMENT_QUESTIONS } from '../data';
import { useAppStore } from '../stores/useAppStore';
import type { LevelCode, UILanguage } from '../types';

export const PlacementTestPage: React.FC = () => {
  const navigate = useAppStore((s) => s.navigate);
  const profile = useAppStore((s) => s.profile);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const createOrUpdateProfile = useAppStore((s) => s.createOrUpdateProfile);

  const uiLang: UILanguage = profile?.nativeLanguage ?? 'en';
  const langMeta = INTERFACE_LANGUAGES[uiLang];
  const copy = UI_COPY[uiLang];

  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const questions = PLACEMENT_QUESTIONS;
  const current = questions[index];

  const handlePick = (optId: string) => {
    const isCorrect = optId === current.correctOptionId;
    const nextScore = isCorrect ? score + 1 : score;
    setScore(nextScore);
    if (index + 1 < questions.length) {
      setIndex(index + 1);
    } else {
      setDone(true);
    }
  };

  const recommendedLevel: LevelCode =
    score <= 1 ? 'A0' : score === 2 ? 'A1' : score === 3 ? 'A2' : 'B1';

  const applyRecommendation = async () => {
    if (profile?.onboardingCompleted) {
      await createOrUpdateProfile({ currentLevel: recommendedLevel });
      navigate('path');
    } else {
      await completeOnboarding({
        name: uiLang === 'ar' ? 'متعلم' : uiLang === 'fr' ? 'Apprenant' : uiLang === 'es' ? 'Estudiante' : 'Learner',
        nativeLanguage: uiLang,
        currentLevel: recommendedLevel,
        dailyGoalMinutes: 15,
        interests: ['everyday'],
      });
    }
  };

  const title =
    uiLang === 'ar'
      ? 'اختبار تحديد المستوى في العربية'
      : uiLang === 'fr'
        ? 'Test de niveau d’arabe'
        : uiLang === 'es'
          ? 'Prueba de nivel de árabe'
          : 'Arabic Placement Check';

  return (
    <div dir={langMeta.dir} className="min-h-screen bg-[var(--canvas)] p-6 flex flex-col items-center">
      <div className="w-full max-w-xl">
        <button
          type="button"
          onClick={() => navigate(profile?.onboardingCompleted ? 'dashboard' : 'landing')}
          className="inline-flex items-center gap-1.5 text-sm text-[var(--ink-secondary)] hover:text-[var(--ink)] mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{copy.common.back}</span>
        </button>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
            <h1 className="font-display text-xl font-bold text-[var(--ink)]">{title}</h1>
            <span className="text-xs font-medium text-[var(--ink-muted)]">{copy.targetLabel}</span>
          </div>

          {!done && current ? (
            <div className="mt-6">
              <p className="text-xs font-mono-data text-[var(--ink-muted)]">
                {index + 1} / {questions.length} · {current.level}
              </p>
              <h2 className="mt-2 text-lg font-semibold text-[var(--ink)]">
                {resolveLocalizedText(current.prompt, uiLang)}
              </h2>
              {current.stimulus && (
                <p dir="rtl" className="mt-3 px-4 py-2.5 rounded-lg bg-[var(--surface-warm)] font-arabic text-2xl font-medium text-[var(--ink)]">
                  {current.stimulus}
                </p>
              )}
              <div className="mt-5 grid gap-2.5">
                {current.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handlePick(opt.id)}
                    className="w-full text-start px-4 py-3 rounded-lg border border-[var(--border)] hover:border-[var(--sky)] hover:bg-[var(--sky-soft)] text-base font-medium text-[var(--ink)] cursor-pointer transition-colors"
                  >
                    {opt.text}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-6 text-center space-y-4">
              <CheckCircle2 className="w-10 h-10 text-[var(--sage)] mx-auto" />
              <h2 className="font-display text-2xl font-bold text-[var(--ink)]">
                {uiLang === 'ar'
                  ? `المستوى المقترح: ${recommendedLevel}`
                  : uiLang === 'fr'
                    ? `Niveau recommandé : ${recommendedLevel}`
                    : uiLang === 'es'
                      ? `Nivel recomendado: ${recommendedLevel}`
                      : `Recommended level: ${recommendedLevel}`}
              </h2>
              <p className="text-sm text-[var(--ink-secondary)]">
                {uiLang === 'ar'
                  ? `أجبت بشكل صحيح على ${score} من ${questions.length}. يمكنك البدء بهذا المستوى أو اختيار مستوى آخر دائماً.`
                  : uiLang === 'fr'
                    ? `Vous avez répondu correctement à ${score} sur ${questions.length}.`
                    : uiLang === 'es'
                      ? `Respondiste correctamente ${score} de ${questions.length}.`
                      : `You answered ${score} of ${questions.length} correctly. Start here or adjust your level anytime.`}
              </p>
              <button
                type="button"
                onClick={applyRecommendation}
                className="px-6 py-2.5 rounded-lg bg-[var(--accent)] text-white text-sm font-semibold hover:bg-[var(--accent-hover)] cursor-pointer"
              >
                {copy.common.startLearning}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
