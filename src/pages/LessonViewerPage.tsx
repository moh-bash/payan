import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { getLessonById, getVocabById } from '../data';
import { computeLessonScore } from '../lib/exercises/scoring';
import { useAppStore } from '../stores/useAppStore';
import { AudioButton } from '../components/audio/AudioButton';
import { ExerciseCard } from '../components/exercises/ExerciseEngine';
import { InteractiveText } from '../components/vocabulary/InteractiveText';
import { SceneIllustration } from '../components/illustrations/Illustrations';

export const LessonViewerPage: React.FC = () => {
  const activeLessonId = useAppStore((s) => s.activeLessonId);
  const profile = useAppStore((s) => s.profile);
  const navigate = useAppStore((s) => s.navigate);
  const saveVocabularyWord = useAppStore((s) => s.saveVocabularyWord);
  const recordLessonCompletion = useAppStore((s) => s.recordLessonCompletion);

  const lesson = useMemo(() => getLessonById(activeLessonId), [activeLessonId]);
  const uiLang = profile?.nativeLanguage ?? 'en';
  const isAr = uiLang === 'ar';

  const [stepIdx, setStepIdx] = useState(0);
  const [exerciseResults, setExerciseResults] = useState<Record<string, boolean>>({});
  const [showTashkeel, setShowTashkeel] = useState(profile?.showDiacritics ?? true);
  const [showTranslation, setShowTranslation] = useState(true);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    setStepIdx(0);
    setExerciseResults({});
    setStartedAt(Date.now());
    setFinished(false);
    setShowTranslation(true);
  }, [activeLessonId]);

  if (!lesson) {
    return (
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
        <p className="text-sm text-[var(--ink-secondary)]">
          {isAr ? 'لم يتم اختيار درس.' : 'No lesson selected.'}
        </p>
        <button
          type="button"
          onClick={() => navigate('path')}
          className="mt-4 px-4 py-2 rounded-lg bg-[var(--brand)] text-[var(--brand-ink)] text-sm font-medium cursor-pointer"
        >
          {isAr ? 'العودة إلى المسار' : 'Go to Learning Path'}
        </button>
      </div>
    );
  }

  const totalSteps = lesson.sections.length + lesson.exercises.length;
  const isSectionStep = stepIdx < lesson.sections.length;
  const currentSection = isSectionStep ? lesson.sections[stepIdx] : null;
  const currentExercise = !isSectionStep ? lesson.exercises[stepIdx - lesson.sections.length] : null;
  const progressPct = Math.round(((stepIdx + (finished ? 1 : 0)) / Math.max(1, totalSteps)) * 100);

  const exerciseIds = lesson.exercises.map((e) => e.id);
  const answeredCount = Object.keys(exerciseResults).length;
  const correctCount = Object.values(exerciseResults).filter(Boolean).length;
  const currentScore = computeLessonScore(exerciseIds, exerciseResults);

  const handleComplete = async () => {
    const mins = Math.max(1, Math.round((Date.now() - startedAt) / 60000));
    await recordLessonCompletion(
      lesson.id,
      isAr ? lesson.title.ar : lesson.title.en,
      currentScore,
      lesson.xpReward,
      mins
    );
    setFinished(true);
  };

  const handleNext = () => {
    if (stepIdx + 1 < totalSteps) {
      setStepIdx(stepIdx + 1);
    } else {
      handleComplete();
    }
  };

  const targetLang: 'ar' | 'en' = lesson.direction === 'en-to-ar' ? 'ar' : 'en';
  const ttsLang = targetLang === 'ar' ? 'ar-SA' : 'en-US';

  if (finished) {
    const score = currentScore;
    return (
      <div className="max-w-2xl mx-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center space-y-5">
        <CheckCircle2 className="w-12 h-12 text-[var(--sage)] mx-auto" />
        <h1 className="font-display text-2xl font-bold text-[var(--ink)]">
          {isAr ? 'أحسنت! أتممت الدرس' : 'Lesson complete'}
        </h1>
        <p className="text-sm text-[var(--ink-secondary)] max-w-md mx-auto leading-relaxed">
          {isAr ? lesson.summary.ar : lesson.summary.en}
        </p>
        <div className="flex items-center justify-center gap-6 py-4 border-y border-[var(--border)] font-mono-data">
          <div>
            <p className="text-xs text-[var(--ink-muted)]">{isAr ? 'النتيجة' : 'Score'}</p>
            <p className="text-2xl font-bold text-[var(--ink)]">{score}%</p>
          </div>
          <div>
            <p className="text-xs text-[var(--ink-muted)]">{isAr ? 'المكافأة' : 'Earned'}</p>
            <p className="text-2xl font-bold text-[var(--sage)]">+{lesson.xpReward} XP</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('path')}
            className="px-5 py-2.5 rounded-lg border border-[var(--border-strong)] text-sm font-medium text-[var(--ink)] hover:bg-[var(--surface-subtle)] cursor-pointer"
          >
            {isAr ? 'العودة إلى المسار' : 'Back to Path'}
          </button>
          {lesson.nextLessonId && (
            <button
              type="button"
              onClick={() => {
                navigate('lesson', { lessonId: lesson.nextLessonId });
              }}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-lg bg-[var(--accent)] text-white text-sm font-semibold hover:bg-[var(--accent-hover)] cursor-pointer"
            >
              <span>{isAr ? 'الدرس التالي' : 'Next Lesson'}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Lesson Top Bar */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('path')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{isAr ? 'الخروج للمسار' : 'Exit lesson'}</span>
        </button>

        <div className="flex items-center gap-2">
          {targetLang === 'ar' && (
            <button
              type="button"
              onClick={() => setShowTashkeel((v) => !v)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
            >
              {showTashkeel ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{isAr ? 'التشكيل' : 'Diacritics'}</span>
            </button>
          )}
          <span className="font-mono-data text-xs text-[var(--ink-muted)]">
            {stepIdx + 1} / {totalSteps}
          </span>
        </div>
      </div>

      {/* Progress Line */}
      <div className="h-1.5 w-full rounded-full bg-[var(--surface-subtle)] overflow-hidden">
        <div
          className="h-full bg-[var(--accent)] transition-all duration-200"
          style={{ width: `${Math.max(6, progressPct)}%` }}
        />
      </div>

      {/* Step Metadata */}
      <div className="flex items-center gap-3">
        <SceneIllustration scene={lesson.illustrationKey} className="w-10 h-10 shrink-0" />
        <p className="text-xs sm:text-sm font-medium text-[var(--ink-secondary)]">
          {isAr ? lesson.title.ar : lesson.title.en} · {lesson.level}
          {answeredCount > 0 ? ` · ${correctCount}/${answeredCount}` : ''}
        </p>
      </div>

      {/* Teaching Section */}
      {currentSection && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-7 space-y-5">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--ink)]">
              {isAr ? currentSection.title.ar : currentSection.title.en}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[var(--ink-secondary)] leading-relaxed">
              {isAr ? currentSection.body.ar : currentSection.body.en}
            </p>
          </div>

          {stepIdx === 0 && (
            <div className="rounded-lg bg-[var(--surface-subtle)] p-4">
              <p className="text-xs font-semibold text-[var(--ink)] mb-2">
                {isAr ? 'أهداف الدرس' : 'Learning objectives'}
              </p>
              <ul className="space-y-1.5 text-sm text-[var(--ink-secondary)]">
                {lesson.objectives.map((o, i) => (
                  <li key={i}>• {isAr ? o.ar : o.en}</li>
                ))}
              </ul>
            </div>
          )}

          {currentSection.tip && (
            <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-warm)] p-4 text-sm text-[var(--ink)]">
              <strong className="font-semibold">{isAr ? 'ملاحظة مهمة: ' : 'Key tip: '}</strong>
              {isAr ? currentSection.tip.ar : currentSection.tip.en}
            </div>
          )}

          {/* Alphabet Explorer */}
          {currentSection.letters && (
            <div className="grid sm:grid-cols-2 gap-3.5">
              {currentSection.letters.map((card) => (
                <div
                  key={card.name}
                  className="rounded-xl border border-[var(--border)] bg-[var(--canvas)] p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        dir={targetLang === 'ar' ? 'rtl' : 'ltr'}
                        className={`w-12 h-12 rounded-lg bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-2xl font-bold text-[var(--ink)] ${
                          targetLang === 'ar' ? 'font-arabic' : 'font-display'
                        }`}
                      >
                        {card.letter}
                      </span>
                      <div>
                        <p className="font-semibold text-sm text-[var(--ink)]">{card.name}</p>
                        <p className="text-xs text-[var(--ink-muted)] font-mono-data">{card.sound} · {card.ipa}</p>
                      </div>
                    </div>
                    <AudioButton text={card.exampleWord} lang={ttsLang} />
                  </div>
                  <div className="grid grid-cols-4 gap-1 text-center text-xs bg-[var(--surface)] rounded-lg p-2 border border-[var(--border)]">
                    <div><span className="block text-[10px] text-[var(--ink-muted)]">Init</span><span className={targetLang === 'ar' ? 'font-arabic text-base' : ''}>{card.initial}</span></div>
                    <div><span className="block text-[10px] text-[var(--ink-muted)]">Med</span><span className={targetLang === 'ar' ? 'font-arabic text-base' : ''}>{card.medial}</span></div>
                    <div><span className="block text-[10px] text-[var(--ink-muted)]">Fin</span><span className={targetLang === 'ar' ? 'font-arabic text-base' : ''}>{card.final}</span></div>
                    <div><span className="block text-[10px] text-[var(--ink-muted)]">Join</span><span className="font-mono-data">{card.connectsLeft ? '↔' : '←'}</span></div>
                  </div>
                  <p className="text-xs text-[var(--ink-secondary)]">
                    <strong className={targetLang === 'ar' ? 'font-arabic text-sm' : ''}>{card.exampleWord}</strong> ({card.exampleTranslit}) — {card.exampleMeaning}
                  </p>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">{card.articulationTip}</p>
                </div>
              ))}
            </div>
          )}

          {/* Vocabulary Cards */}
          {currentSection.vocabIds && (
            <div className="grid sm:grid-cols-2 gap-3.5">
              {currentSection.vocabIds.map((vid) => {
                const v = getVocabById(vid);
                if (!v) return null;
                return (
                  <div
                    key={v.id}
                    className="rounded-xl border border-[var(--border)] bg-[var(--canvas)] p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span
                          dir={targetLang === 'ar' ? 'rtl' : 'ltr'}
                          className={`text-xl font-bold text-[var(--ink)] ${targetLang === 'ar' ? 'font-arabic' : 'font-display'}`}
                        >
                          {v.word}
                        </span>
                        <AudioButton text={v.word} lang={ttsLang} />
                      </div>
                      <p className="mt-1 text-sm font-medium text-[var(--sky)]">{v.translation}</p>
                      <p className="text-xs text-[var(--ink-muted)] font-mono-data mt-0.5">
                        {v.pronunciation} {v.ipa ? `· ${v.ipa}` : ''}
                      </p>
                      <p className="mt-2 text-xs text-[var(--ink-secondary)]">
                        <span className={targetLang === 'ar' ? 'font-arabic' : ''}>{v.exampleSentence}</span>
                        <br />
                        <span className="text-[var(--ink-muted)]">{v.exampleTranslation}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => saveVocabularyWord(v)}
                      className="inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-subtle)] cursor-pointer"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>{isAr ? 'حفظ للمراجعة' : 'Save to deck'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Grammar Box */}
          {currentSection.grammarPoint && (
            <div className="space-y-4">
              <div className="rounded-lg bg-[var(--surface-warm)] p-4">
                <p className="text-xs font-medium text-[var(--ink-muted)]">
                  {isAr ? currentSection.grammarPoint.title.ar : currentSection.grammarPoint.title.en}
                </p>
                <p className="mt-2 font-mono-data text-sm sm:text-base font-medium text-[var(--ink)]">
                  {currentSection.grammarPoint.rule}
                </p>
              </div>
              <div className="divide-y divide-[var(--border)] border border-[var(--border)] rounded-lg px-4">
                {currentSection.grammarPoint.examples.map((ex, i) => (
                  <div key={i} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <p
                        dir={targetLang === 'ar' ? 'rtl' : 'ltr'}
                        className={`text-base font-semibold text-[var(--ink)] ${targetLang === 'ar' ? 'font-arabic' : ''}`}
                      >
                        {ex.target}
                      </p>
                      <p className="text-xs text-[var(--ink-muted)]">
                        {ex.transliteration ? `${ex.transliteration} · ` : ''}{ex.native}
                      </p>
                    </div>
                    <AudioButton text={ex.target} lang={ttsLang} />
                  </div>
                ))}
              </div>
              {currentSection.grammarPoint.commonMistake && (
                <p className="text-xs text-[var(--warning)] bg-[var(--warning-soft)] p-3.5 rounded-lg">
                  <strong>{isAr ? 'تنبيه شائع: ' : 'Common mistake: '}</strong>
                  {isAr ? currentSection.grammarPoint.commonMistake.ar : currentSection.grammarPoint.commonMistake.en}
                </p>
              )}
            </div>
          )}

          {/* Examples */}
          {currentSection.examples && (
            <div className="divide-y divide-[var(--border)] border border-[var(--border)] rounded-lg px-4">
              {currentSection.examples.map((ex, i) => (
                <div key={i} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <InteractiveText
                      text={ex.target}
                      lang={targetLang}
                      showDiacritics={showTashkeel}
                      className="text-lg font-medium text-[var(--ink)]"
                    />
                    <p className="mt-1 text-xs text-[var(--ink-muted)]">
                      {ex.transliteration ? `${ex.transliteration} — ` : ''}{ex.native}
                    </p>
                  </div>
                  <AudioButton text={ex.audioText ?? ex.target} lang={ttsLang} />
                </div>
              ))}
            </div>
          )}

          {/* Mini Reading Passage */}
          {currentSection.passage && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--canvas)] p-5 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-[var(--ink-muted)]">
                  {isAr ? 'اضغط على أي كلمة لمعرفة معناها' : 'Click any word to inspect its translation'}
                </p>
                <div className="flex gap-1.5">
                  <AudioButton text={currentSection.passage.audioText ?? currentSection.passage.text} lang={ttsLang} label={isAr ? 'استماع' : 'Listen'} />
                  <button
                    type="button"
                    onClick={() => setShowTranslation((v) => !v)}
                    className="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs font-medium text-[var(--ink-secondary)] cursor-pointer"
                  >
                    {showTranslation ? (isAr ? 'إخفاء الترجمة' : 'Hide') : (isAr ? 'ترجمة' : 'Translate')}
                  </button>
                </div>
              </div>
              <InteractiveText
                text={currentSection.passage.text}
                lang={targetLang}
                showDiacritics={showTashkeel}
                className="text-xl leading-loose text-[var(--ink)]"
              />
              {showTranslation && (
                <p className="pt-3 border-t border-[var(--border)] text-sm text-[var(--ink-secondary)]">
                  {currentSection.passage.translation}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Interactive Exercise */}
      {currentExercise && (
        <ExerciseCard
          exercise={currentExercise}
          uiLang={uiLang}
          onAnswered={(ok) => {
            setExerciseResults((prev) => {
              // Record the first attempt per unique exercise so navigating back or retrying cannot inflate score
              if (currentExercise.id in prev) return prev;
              return { ...prev, [currentExercise.id]: ok };
            });
          }}
        />
      )}

      {/* Navigation Footer */}
      <div className="flex items-center justify-between gap-4 pt-2">
        <button
          type="button"
          disabled={stepIdx === 0}
          onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
          className="px-4 py-2.5 rounded-lg border border-[var(--border)] text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] disabled:opacity-40 cursor-pointer"
        >
          {isAr ? 'السابق' : 'Previous'}
        </button>

        <button
          type="button"
          onClick={handleNext}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[var(--accent)] text-white text-sm font-semibold hover:bg-[var(--accent-hover)] cursor-pointer"
        >
          <span>
            {stepIdx + 1 === totalSteps
              ? isAr ? 'إنهاء الدرس' : 'Complete Lesson'
              : isAr ? 'متابعة' : 'Continue'}
          </span>
          <ArrowRight className="w-4 h-4 rtl:rotate-180" />
        </button>
      </div>
    </div>
  );
};
