import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { PLACEMENT_QUESTIONS } from '../data';
import { useAppStore } from '../stores/useAppStore';
import type { LearningDirection, LevelCode } from '../types';

export const PlacementTestPage: React.FC = () => {
  const navigate = useAppStore((s) => s.navigate);
  const profile = useAppStore((s) => s.profile);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const createOrUpdateProfile = useAppStore((s) => s.createOrUpdateProfile);

  const [direction, setDirection] = useState<LearningDirection>(profile?.learningDirection ?? 'en-to-ar');
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const questions = PLACEMENT_QUESTIONS.filter((q) => q.direction === direction);
  const current = questions[index];
  const uiLang = direction === 'ar-to-en' ? 'ar' : 'en';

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
      await createOrUpdateProfile({ currentLevel: recommendedLevel, learningDirection: direction });
      navigate('path');
    } else {
      await completeOnboarding({
        name: uiLang === 'ar' ? 'متعلم' : 'Learner',
        nativeLanguage: uiLang,
        learningDirection: direction,
        currentLevel: recommendedLevel,
        dailyGoalMinutes: 15,
        interests: ['everyday'],
      });
    }
  };

  return (
    <div dir={uiLang === 'ar' ? 'rtl' : 'ltr'} className="min-h-screen bg-[var(--canvas)] p-6 flex flex-col items-center">
      <div className="w-full max-w-xl">
        <button
          type="button"
          onClick={() => navigate(profile?.onboardingCompleted ? 'dashboard' : 'landing')}
          className="inline-flex items-center gap-1.5 text-sm text-[var(--ink-secondary)] hover:text-[var(--ink)] mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{uiLang === 'ar' ? 'رجوع' : 'Back'}</span>
        </button>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
            <h1 className="font-display text-xl font-bold text-[var(--ink)]">
              {uiLang === 'ar' ? 'اختبار تحديد المستوى الاختياري' : 'Optional Placement Check'}
            </h1>
            <div className="flex gap-1 p-1 rounded-lg bg-[var(--surface-subtle)]">
              <button
                type="button"
                onClick={() => { setDirection('en-to-ar'); setIndex(0); setScore(0); setDone(false); }}
                className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${direction === 'en-to-ar' ? 'bg-[var(--surface)] text-[var(--ink)]' : 'text-[var(--ink-muted)]'}`}
              >
                Arabic
              </button>
              <button
                type="button"
                onClick={() => { setDirection('ar-to-en'); setIndex(0); setScore(0); setDone(false); }}
                className={`px-2.5 py-1 rounded text-xs font-medium cursor-pointer ${direction === 'ar-to-en' ? 'bg-[var(--surface)] text-[var(--ink)]' : 'text-[var(--ink-muted)]'}`}
              >
                English
              </button>
            </div>
          </div>

          {!done && current ? (
            <div className="mt-6">
              <p className="text-xs font-mono-data text-[var(--ink-muted)]">
                {index + 1} / {questions.length} · {current.level}
              </p>
              <h2 className="mt-2 text-lg font-semibold text-[var(--ink)]">
                {uiLang === 'ar' ? current.prompt.ar : current.prompt.en}
              </h2>
              {current.stimulus && (
                <p className="mt-3 px-4 py-2.5 rounded-lg bg-[var(--surface-warm)] text-lg font-medium text-[var(--ink)]">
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
                {uiLang === 'ar' ? `المستوى المقترح: ${recommendedLevel}` : `Recommended level: ${recommendedLevel}`}
              </h2>
              <p className="text-sm text-[var(--ink-secondary)]">
                {uiLang === 'ar'
                  ? `أجبت بشكل صحيح على ${score} من ${questions.length}. يمكنك البدء بهذا المستوى أو اختيار مستوى آخر دائماً.`
                  : `You answered ${score} of ${questions.length} correctly. Start here or adjust your level anytime.`}
              </p>
              <button
                type="button"
                onClick={applyRecommendation}
                className="px-6 py-2.5 rounded-lg bg-[var(--accent)] text-white text-sm font-semibold hover:bg-[var(--accent-hover)] cursor-pointer"
              >
                {uiLang === 'ar' ? 'ابدأ بهذا المسار' : 'Start with this level'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
