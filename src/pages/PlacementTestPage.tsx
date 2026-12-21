import React, { useMemo, useState } from 'react';
import { Badge, Button, Panel, Progress } from '@insiyab/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  Play,
  RotateCcw,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { INTERFACE_LANGUAGES, UI_COPY } from '../config/i18n';
import {
  ASSESSMENT_DIMENSION_LABELS,
  ASSESSMENT_QUESTION_BANK,
  PLACEMENT_BLUEPRINT,
} from '../data/assessments/questionBank';
import { listVoicesForLang, speakText, stopSpeaking } from '../lib/audio/tts';
import {
  createAdaptiveSession,
  finalizeAssessmentResult,
  submitAdaptiveAnswer,
} from '../lib/assessment/engine';
import { compareAssessments } from '../lib/assessment/ongoing';
import { getLocalizedValue } from '../lib/curriculum/localize';
import { getEnrichedLessonById } from '../lib/curriculum/service';
import { shuffleMatchingRight } from '../lib/exercises/scoring';
import { useAppStore } from '../stores/useAppStore';
import { SceneIllustration } from '../components/illustrations/Illustrations';
import type {
  AdaptiveSessionState,
  AssessmentDimension,
  AssessmentResult,
  LevelCode,
  UILanguage,
} from '../types';

type Phase = 'intro' | 'testing' | 'report';

const EXPLANATION_LANGS: UILanguage[] = ['en', 'fr', 'es', 'ar'];

export const PlacementTestPage: React.FC = () => {
  const navigate = useAppStore((s) => s.navigate);
  const profile = useAppStore((s) => s.profile);
  const lessonProgress = useAppStore((s) => s.lessonProgress);
  const assessmentHistory = useAppStore((s) => s.assessmentHistory);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const createOrUpdateProfile = useAppStore((s) => s.createOrUpdateProfile);
  const saveAssessmentResult = useAppStore((s) => s.saveAssessmentResult);

  const [explanationLang, setExplanationLang] = useState<UILanguage>(
    profile?.nativeLanguage ?? 'en'
  );
  const [phase, setPhase] = useState<Phase>('intro');
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [session, setSession] = useState<AdaptiveSessionState | null>(null);
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [questionStartedAt, setQuestionStartedAt] = useState<number>(Date.now());

  // Per-question draft inputs
  const [selectedOptionId, setSelectedOptionId] = useState<string>('');
  const [textAnswer, setTextAnswer] = useState<string>('');
  const [orderedWords, setOrderedWords] = useState<string[]>([]);
  const [activeMatchLeft, setActiveMatchLeft] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<{ leftId: string; rightId: string }[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioFailed, setAudioFailed] = useState(false);

  const isAr = explanationLang === 'ar';
  const langMeta = INTERFACE_LANGUAGES[explanationLang];
  const copy = UI_COPY[explanationLang];

  const arabicVoicesAvailable = useMemo(() => listVoicesForLang('ar').length > 0, []);

  const currentQuestion = useMemo(() => {
    if (!session?.currentQuestionId) return null;
    return ASSESSMENT_QUESTION_BANK.find((q) => q.id === session.currentQuestionId) ?? null;
  }, [session?.currentQuestionId]);

  const shuffledRightPairs = useMemo(() => {
    if (!currentQuestion?.matchingPairs?.length) return [];
    return shuffleMatchingRight(
      currentQuestion.matchingPairs.map((p) => ({ id: p.id, text: p.right })),
      currentQuestion.id
    );
  }, [currentQuestion]);

  const resetDraft = () => {
    setSelectedOptionId('');
    setTextAnswer('');
    setOrderedWords([]);
    setActiveMatchLeft(null);
    setMatchedPairs([]);
    setAudioFailed(false);
    setQuestionStartedAt(Date.now());
    stopSpeaking();
    setIsSpeaking(false);
  };

  const handleStart = () => {
    const next = createAdaptiveSession({
      blueprint: PLACEMENT_BLUEPRINT,
      questionBank: ASSESSMENT_QUESTION_BANK,
      startingLevel: profile?.currentLevel ?? 'A0',
      audioAvailable: audioEnabled,
    });
    setSession(next);
    setResult(null);
    resetDraft();
    setPhase('testing');
  };

  const handlePlayAudio = (text: string, slow = false) => {
    setAudioFailed(false);
    const ok = speakText({
      text,
      lang: 'ar-SA',
      rate: slow ? 0.68 : 0.94,
      voiceName: profile?.preferredTtsVoiceAr,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => {
        setIsSpeaking(false);
        setAudioFailed(true);
      },
    });
    if (!ok) setAudioFailed(true);
  };

  const finalizeAndSave = async (completedState: AdaptiveSessionState) => {
    stopSpeaking();
    const finalResult = finalizeAssessmentResult({
      state: completedState,
      explanationLanguage: explanationLang,
      lessonProgress,
    });
    setResult(finalResult);
    setPhase('report');
    await saveAssessmentResult(finalResult);
  };

  const handleSubmit = async (skipped = false, audioUnavailable = false) => {
    if (!session || !currentQuestion) return;
    const elapsedSec = Math.max(0, Math.round((Date.now() - questionStartedAt) / 1000));

    const updated = submitAdaptiveAnswer(
      session,
      {
        questionId: currentQuestion.id,
        selectedOptionId,
        textAnswer,
        orderedWords,
        matchedPairs,
        skipped,
        audioUnavailable,
        timeSpentSeconds: elapsedSec,
      },
      ASSESSMENT_QUESTION_BANK
    );

    setSession(updated);
    resetDraft();

    if (updated.isComplete) {
      await finalizeAndSave(updated);
    }
  };

  const canSubmitCurrent = useMemo(() => {
    if (!currentQuestion) return false;
    switch (currentQuestion.type) {
      case 'multiple-choice':
      case 'true-false':
      case 'image-id':
      case 'listening-comprehension':
      case 'reading-comprehension':
      case 'contextual-dialogue':
        return Boolean(selectedOptionId);
      case 'word-matching':
        return matchedPairs.length === (currentQuestion.matchingPairs?.length ?? 0);
      case 'sentence-order':
        return orderedWords.length === (currentQuestion.correctOrder?.length ?? 0);
      case 'fill-blank':
      case 'sentence-construction':
      case 'short-written':
        return textAnswer.trim().length > 0;
      default:
        return false;
    }
  }, [currentQuestion, selectedOptionId, matchedPairs, orderedWords, textAnswer]);

  const applyLevel = async (level: LevelCode) => {
    if (profile?.onboardingCompleted) {
      await createOrUpdateProfile({
        currentLevel: level,
        nativeLanguage: explanationLang,
      });
      navigate('path');
    } else {
      await completeOnboarding({
        name:
          explanationLang === 'ar'
            ? 'متعلم'
            : explanationLang === 'fr'
              ? 'Apprenant'
              : explanationLang === 'es'
                ? 'Estudiante'
                : 'Learner',
        nativeLanguage: explanationLang,
        currentLevel: level,
        dailyGoalMinutes: 15,
        interests: ['everyday'],
      });
    }
  };

  const earlierLevel: LevelCode =
    result?.estimatedLevel === 'C2'
      ? 'C1'
      : result?.estimatedLevel === 'C1'
        ? 'B2'
        : result?.estimatedLevel === 'B2'
          ? 'B1'
          : result?.estimatedLevel === 'B1'
            ? 'A2'
            : result?.estimatedLevel === 'A2'
              ? 'A1'
              : 'A0';

  const latestComparison = useMemo(() => {
    if (assessmentHistory.length < 2) return null;
    return compareAssessments(assessmentHistory[1], assessmentHistory[0]);
  }, [assessmentHistory]);

  const progressPct = session
    ? Math.min(100, Math.round((session.responses.length / session.blueprint.maxQuestions) * 100))
    : 0;

  return (
    <div dir={langMeta.dir} className="min-h-screen bg-[var(--canvas)] p-4 sm:p-6 flex flex-col items-center">
      <div className="w-full max-w-2xl space-y-5">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              navigate(profile?.onboardingCompleted ? 'dashboard' : 'landing');
            }}
            className="inline-flex items-center gap-1.5 text-sm text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            <span>{copy.common.back}</span>
          </button>

          <span className="text-xs font-medium text-[var(--ink-muted)]">{copy.targetLabel}</span>
        </div>

        {/* ───────── INTRO SCREEN ───────── */}
        {phase === 'intro' && (
          <Panel>
            <div className="space-y-5">
              <div className="flex items-start gap-4">
                <SceneIllustration scene="alphabet-desk" className="w-16 h-16 shrink-0 hidden sm:block" />
                <div className="space-y-1.5">
                  <Badge tone="brand">A0 – C2</Badge>
                  <h1 className="font-display text-2xl font-bold text-[var(--ink)]">
                    {getLocalizedValue(PLACEMENT_BLUEPRINT.title, explanationLang)}
                  </h1>
                  <p className="text-sm text-[var(--ink-secondary)]">
                    {getLocalizedValue(PLACEMENT_BLUEPRINT.description, explanationLang)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-[var(--ink-secondary)]">
                {PLACEMENT_BLUEPRINT.dimensions.map((dim) => (
                  <div
                    key={dim}
                    className="px-3 py-2 rounded-[var(--radius-sm)] bg-[var(--surface-sunk)] border border-[var(--line)] font-medium"
                  >
                    {getLocalizedValue(ASSESSMENT_DIMENSION_LABELS[dim], explanationLang)}
                  </div>
                ))}
              </div>

              <div className="p-3.5 rounded-[var(--radius-sm)] bg-[var(--surface-sunk)] text-xs text-[var(--ink-secondary)] space-y-1">
                <p className="font-semibold text-[var(--ink)]">
                  {isAr ? 'معلومات قبل البدء' : 'What to expect'}
                </p>
                <p>
                  {isAr
                    ? 'حوالي ١٠ إلى ١٨ سؤالاً تكيّفياً (٥–٨ دقائق). هذا تقدير إرشادي وليس امتحاناً رسمياً، ولا يوجد مؤقت ضاغط، ويمكنك تخطي أي سؤال.'
                    : 'About 10–18 adaptive questions (~5–8 min). This result is a helpful starting estimate — not a judgment or formal exam. No countdown timer, and you may skip questions anytime.'}
                </p>
              </div>

              {/* Explanation language selector */}
              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                  {isAr ? 'لغة الشرح والتعليمات' : 'Explanation language'}
                </span>
                <div className="flex flex-wrap gap-2">
                  {EXPLANATION_LANGS.map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setExplanationLang(code)}
                      className={`px-3 py-1.5 rounded-[var(--radius-sm)] text-sm font-medium border cursor-pointer transition-colors ${
                        explanationLang === code
                          ? 'bg-[var(--brand-soft)] border-[var(--brand)] text-[var(--ink)]'
                          : 'bg-[var(--surface)] border-[var(--line)] text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {INTERFACE_LANGUAGES[code].nativeName}
                    </button>
                  ))}
                </div>
              </div>

              {/* Audio option & fallback warning */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--line)]">
                <button
                  type="button"
                  onClick={() => setAudioEnabled((v) => !v)}
                  className="inline-flex items-center gap-2 text-sm text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
                >
                  {audioEnabled ? <Volume2 className="w-4 h-4 text-[var(--sage)]" /> : <VolumeX className="w-4 h-4" />}
                  <span>
                    {audioEnabled
                      ? isAr ? 'أسئلة الاستماع مفعّلة' : 'Include listening questions'
                      : isAr ? 'تخطي أسئلة الاستماع (دون صوت)' : 'Skip listening questions (no audio)'}
                  </span>
                </button>
                {!arabicVoicesAvailable && (
                  <span className="text-xs text-[var(--warning)] inline-flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {isAr ? 'قد لا يتوفر صوت عربي في هذا المتصفح' : 'No Arabic system voice detected — you can skip audio items'}
                  </span>
                )}
              </div>

              {assessmentHistory.length > 0 && (
                <div className="text-xs text-[var(--ink-muted)] pt-2 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-2">
                  <span>
                    {isAr
                      ? `آخر اختبار: ${assessmentHistory[0].estimatedLevel} (${assessmentHistory[0].date})`
                      : `Previous check: ${assessmentHistory[0].estimatedLevel} on ${assessmentHistory[0].date}`}
                  </span>
                  {latestComparison && <span>{latestComparison.summary}</span>}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                <Button type="button" variant="primary" onClick={handleStart}>
                  <Play className="w-4 h-4" />
                  <span>
                    {isAr
                      ? 'بدء تحديد المستوى'
                      : explanationLang === 'fr'
                        ? 'Commencer le test'
                        : explanationLang === 'es'
                          ? 'Comenzar prueba'
                          : 'Start Placement Check'}
                  </span>
                </Button>
              </div>
            </div>
          </Panel>
        )}

        {/* ───────── TESTING SCREEN ───────── */}
        {phase === 'testing' && session && currentQuestion && (
          <Panel>
            <div className="space-y-5">
              {/* Calm progress header (no countdown timer, no immediate answer reveal) */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
                  <span className="font-medium">
                    {getLocalizedValue(ASSESSMENT_DIMENSION_LABELS[currentQuestion.dimension], explanationLang)}
                  </span>
                  <span className="tabular-nums">
                    {session.responses.length + 1} / {session.blueprint.maxQuestions}
                  </span>
                </div>
                <Progress value={progressPct} size="sm" />
              </div>

              {/* Prompt */}
              <div className="space-y-3">
                <h2 className="font-display text-lg font-semibold text-[var(--ink)] leading-snug">
                  {getLocalizedValue(currentQuestion.prompt, explanationLang)}
                </h2>

                {currentQuestion.imageKey && (
                  <div className="flex items-center gap-3 p-3 rounded-[var(--radius-sm)] bg-[var(--surface-sunk)] border border-[var(--line)]">
                    <SceneIllustration scene={currentQuestion.imageKey} className="w-12 h-12 shrink-0" />
                    {currentQuestion.imageLabel && (
                      <span className="text-xs text-[var(--ink-secondary)]">
                        {getLocalizedValue(currentQuestion.imageLabel, explanationLang)}
                      </span>
                    )}
                  </div>
                )}

                {currentQuestion.stimulus && (
                  <p
                    dir="rtl"
                    className="px-4 py-3 rounded-[var(--radius-sm)] bg-[var(--surface-sunk)] border border-[var(--line)] font-arabic text-2xl font-medium text-[var(--ink)] text-start"
                  >
                    {currentQuestion.stimulus}
                  </p>
                )}

                {currentQuestion.blankSentence && (
                  <p
                    dir="rtl"
                    className="px-4 py-3 rounded-[var(--radius-sm)] bg-[var(--surface-sunk)] border border-[var(--line)] font-arabic text-xl font-medium text-[var(--ink)] text-start"
                  >
                    {currentQuestion.blankSentence}
                  </p>
                )}

                {currentQuestion.contextLines && currentQuestion.contextLines.length > 0 && (
                  <div className="space-y-2 p-4 rounded-[var(--radius-sm)] bg-[var(--surface-sunk)] border border-[var(--line)]">
                    {currentQuestion.contextLines.map((line, i) => (
                      <div key={i} className="space-y-1">
                        {line.speaker && (
                          <span className="text-xs font-semibold text-[var(--ink-muted)]">
                            {line.speaker}
                          </span>
                        )}
                        <p dir="rtl" className="font-arabic text-xl leading-relaxed text-[var(--ink)] text-start">
                          {line.text}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Audio controls for listening comprehension */}
                {currentQuestion.audioText && (
                  <div className="flex flex-wrap items-center gap-2 p-3 rounded-[var(--radius-sm)] bg-[var(--surface-sunk)] border border-[var(--line)]">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => handlePlayAudio(currentQuestion.audioText!, false)}
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>{isSpeaking ? (isAr ? 'جارٍ التشغيل...' : 'Playing...') : isAr ? 'استماع' : 'Play audio'}</span>
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handlePlayAudio(currentQuestion.audioText!, true)}
                    >
                      <span>{isAr ? 'بطيء' : 'Slow'}</span>
                    </Button>
                    {audioFailed && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSubmit(true, true)}
                      >
                        <VolumeX className="w-3.5 h-3.5" />
                        <span>{isAr ? 'الصوت لا يعمل — تخطٍ' : 'Audio unavailable — skip'}</span>
                      </Button>
                    )}
                  </div>
                )}
              </div>

              {/* Interaction area by question type */}
              {currentQuestion.options && (
                <div className="grid gap-2.5">
                  {currentQuestion.options.map((opt) => {
                    const active = selectedOptionId === opt.id;
                    const hasArabic = /[\u0600-\u06FF]/.test(opt.text);
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedOptionId(opt.id)}
                        className={`w-full text-start px-4 py-3 rounded-[var(--radius-sm)] border transition-colors cursor-pointer ${
                          active
                            ? 'border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--ink)] font-semibold'
                            : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-sunk)]'
                        }`}
                      >
                        <span
                          dir={hasArabic ? 'rtl' : undefined}
                          className={hasArabic ? 'font-arabic text-lg block text-start' : 'text-sm'}
                        >
                          {opt.text}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Word matching */}
              {currentQuestion.type === 'word-matching' && currentQuestion.matchingPairs && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      {currentQuestion.matchingPairs.map((pair) => {
                        const isMatched = matchedPairs.some((m) => m.leftId === pair.id);
                        const isActive = activeMatchLeft === pair.id;
                        return (
                          <button
                            key={pair.id}
                            type="button"
                            disabled={isMatched}
                            onClick={() => setActiveMatchLeft(pair.id)}
                            className={`w-full px-3 py-2.5 rounded-[var(--radius-sm)] border font-arabic text-lg cursor-pointer ${
                              isMatched
                                ? 'border-[var(--sage)] bg-[var(--surface-sunk)] opacity-65'
                                : isActive
                                  ? 'border-[var(--brand)] bg-[var(--brand-soft)]'
                                  : 'border-[var(--line)] bg-[var(--surface)]'
                            }`}
                          >
                            {pair.left}
                          </button>
                        );
                      })}
                    </div>
                    <div className="space-y-2">
                      {shuffledRightPairs.map((item) => {
                        const isMatched = matchedPairs.some((m) => m.rightId === item.id);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            disabled={isMatched || !activeMatchLeft}
                            onClick={() => {
                              if (!activeMatchLeft) return;
                              setMatchedPairs((prev) => [
                                ...prev,
                                { leftId: activeMatchLeft, rightId: item.id },
                              ]);
                              setActiveMatchLeft(null);
                            }}
                            className={`w-full px-3 py-2.5 rounded-[var(--radius-sm)] border text-sm cursor-pointer ${
                              isMatched
                                ? 'border-[var(--sage)] bg-[var(--surface-sunk)] opacity-65'
                                : activeMatchLeft
                                  ? 'border-[var(--line)] bg-[var(--surface)] hover:border-[var(--brand)]'
                                  : 'border-[var(--line)] bg-[var(--surface)] opacity-80'
                            }`}
                          >
                            {item.text}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  {matchedPairs.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setMatchedPairs([]);
                        setActiveMatchLeft(null);
                      }}
                      className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                    >
                      {isAr ? 'إعادة التطابق' : 'Reset matches'}
                    </button>
                  )}
                </div>
              )}

              {/* Sentence ordering */}
              {currentQuestion.type === 'sentence-order' && currentQuestion.scrambledWords && (
                <div className="space-y-3">
                  <div
                    dir="rtl"
                    className="min-h-[52px] p-3 rounded-[var(--radius-sm)] border border-dashed border-[var(--line)] bg-[var(--surface-sunk)] flex flex-wrap gap-2"
                  >
                    {orderedWords.map((word, idx) => (
                      <button
                        key={`${word}-${idx}`}
                        type="button"
                        onClick={() => setOrderedWords((prev) => prev.filter((_, i) => i !== idx))}
                        className="px-3 py-1.5 rounded-[var(--radius-sm)] bg-[var(--brand-soft)] border border-[var(--brand)] font-arabic text-lg text-[var(--ink)] cursor-pointer"
                      >
                        {word}
                      </button>
                    ))}
                  </div>
                  <div dir="rtl" className="flex flex-wrap gap-2">
                    {currentQuestion.scrambledWords.map((word, idx) => {
                      const usedCount = orderedWords.filter((w) => w === word).length;
                      const availCount = currentQuestion.scrambledWords!.filter((w) => w === word).length;
                      const disabled = usedCount >= availCount;
                      return (
                        <button
                          key={`${word}-bank-${idx}`}
                          type="button"
                          disabled={disabled}
                          onClick={() => setOrderedWords((prev) => [...prev, word])}
                          className={`px-3 py-1.5 rounded-[var(--radius-sm)] border font-arabic text-lg cursor-pointer ${
                            disabled
                              ? 'opacity-40 border-[var(--line)] bg-[var(--surface-sunk)]'
                              : 'border-[var(--line)] bg-[var(--surface)] hover:border-[var(--brand)]'
                          }`}
                        >
                          {word}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Fill blank / short written / sentence construction */}
              {(currentQuestion.type === 'fill-blank' ||
                currentQuestion.type === 'sentence-construction' ||
                currentQuestion.type === 'short-written') && (
                <div className="space-y-2">
                  <textarea
                    dir="rtl"
                    rows={currentQuestion.type === 'fill-blank' ? 1 : 3}
                    value={textAnswer}
                    onChange={(e) => setTextAnswer(e.target.value)}
                    placeholder={isAr ? 'اكتب إجابتك بالعربية...' : 'Type your Arabic answer here...'}
                    className="w-full px-4 py-3 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--surface)] font-arabic text-xl text-[var(--ink)] focus:outline-none focus:border-[var(--brand)]"
                  />
                  <p className="text-xs text-[var(--ink-muted)]">
                    {isAr
                      ? 'لا يُشترط كتابة التشكيل الكامل.'
                      : 'Tashkīl (vowel marks) are optional — common Arabic spelling variants are accepted.'}
                  </p>
                </div>
              )}

              {/* Footer controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--line)]">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSubmit(true, false)}
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  <span>{isAr ? 'تخطٍ' : 'Skip'}</span>
                </Button>

                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  disabled={!canSubmitCurrent}
                  onClick={() => handleSubmit(false, false)}
                >
                  <span>{isAr ? 'التالي' : 'Next question'}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </Button>
              </div>
            </div>
          </Panel>
        )}

        {/* ───────── REPORT SCREEN ───────── */}
        {phase === 'report' && result && (
          <div className="space-y-5">
            <Panel>
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-[var(--sage)]" />
                      <span className="text-xs font-semibold uppercase tracking-wide text-[var(--sage)]">
                        {isAr ? 'تقرير تحديد المستوى' : 'Assessment report'}
                      </span>
                    </div>
                    <h1 className="font-display text-3xl font-bold text-[var(--ink)]">
                      {isAr
                        ? `المستوى المقترح: ${result.estimatedLevel}`
                        : `Suggested start: ${result.estimatedLevel}`}
                    </h1>
                    <p className="text-sm text-[var(--ink-secondary)]">
                      {getLocalizedValue(result.summary, explanationLang)}
                    </p>
                  </div>

                  <div className="text-end text-xs text-[var(--ink-muted)] space-y-1 tabular-nums">
                    <div>
                      {isAr ? 'الثقة:' : 'Confidence:'}{' '}
                      <strong className="text-[var(--ink)] capitalize">{result.confidence}</strong>
                    </div>
                    <div>
                      {isAr ? 'التغطية:' : 'Coverage:'}{' '}
                      <strong className="text-[var(--ink)]">{result.coveragePct}%</strong>
                    </div>
                    <div>
                      {result.totalAnswered} {isAr ? 'مُجاب' : 'answered'} · {result.totalSkipped}{' '}
                      {isAr ? 'مُتخطى' : 'skipped'}
                    </div>
                  </div>
                </div>

                <p className="text-xs text-[var(--ink-muted)] p-3 rounded-[var(--radius-sm)] bg-[var(--surface-sunk)]">
                  {getLocalizedValue(result.methodologyNote, explanationLang)}
                </p>
              </div>
            </Panel>

            {/* Skill-by-skill breakdown */}
            <Panel title={isAr ? 'تفصيل المهارات' : 'Skill-by-skill profile'}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(Object.keys(ASSESSMENT_DIMENSION_LABELS) as AssessmentDimension[]).map((dim) => {
                  const est = result.skillEstimates[dim];
                  const insufficient = est.evidenceStatus === 'insufficient-evidence';
                  return (
                    <div
                      key={dim}
                      className="p-3.5 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--surface)] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[var(--ink)]">
                          {getLocalizedValue(est.label, explanationLang)}
                        </span>
                        <Badge tone={insufficient ? 'mute' : (est.accuracyPct ?? 0) >= 70 ? 'ok' : 'warn'}>
                          {est.estimatedLevel && !insufficient ? est.estimatedLevel : isAr ? 'غير كافٍ' : 'Pending'}
                        </Badge>
                      </div>
                      {est.accuracyPct !== null && (
                        <Progress
                          value={est.accuracyPct}
                          size="sm"
                          tone={est.accuracyPct >= 70 ? 'ok' : undefined}
                        />
                      )}
                      <p className="text-xs text-[var(--ink-secondary)]">
                        {getLocalizedValue(est.note, explanationLang)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </Panel>

            {/* Curriculum integration */}
            <Panel
              title={
                <span className="inline-flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[var(--sage)]" />
                  <span>{isAr ? 'التوصية في مسار التعلم' : 'Your learning-path plan'}</span>
                </span>
              }
            >
              <div className="space-y-4">
                <p className="text-sm text-[var(--ink-secondary)]">
                  {getLocalizedValue(result.guidance.explanation, explanationLang)}
                </p>

                {result.guidance.immediateStartLessonIds.length > 0 && (
                  <div className="space-y-1.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                      {isAr ? 'دروس يمكنك البدء بها الآن' : 'Start immediately'}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {result.guidance.immediateStartLessonIds.map((lid) => {
                        const lesson = getEnrichedLessonById(lid);
                        if (!lesson) return null;
                        return (
                          <button
                            key={lid}
                            type="button"
                            onClick={() => navigate('lesson', { lessonId: lid })}
                            className="px-3 py-1.5 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--surface-sunk)] text-xs font-medium text-[var(--ink)] hover:border-[var(--brand)] cursor-pointer"
                          >
                            {getLocalizedValue(lesson.title, explanationLang)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {result.guidance.weakSkillLessonIds.length > 0 && (
                  <div className="space-y-1.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                      {isAr ? 'دروس لتقوية المهارات الأضعف' : 'Suggested to strengthen gaps'}
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {result.guidance.weakSkillLessonIds.map((lid) => {
                        const lesson = getEnrichedLessonById(lid);
                        if (!lesson) return null;
                        return (
                          <button
                            key={lid}
                            type="button"
                            onClick={() => navigate('lesson', { lessonId: lid })}
                            className="px-3 py-1.5 rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--surface)] text-xs text-[var(--ink-secondary)] hover:text-[var(--ink)] cursor-pointer"
                          >
                            {getLocalizedValue(lesson.title, explanationLang)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[var(--line)]">
                  <Button type="button" variant="primary" onClick={() => applyLevel(result.estimatedLevel)}>
                    {isAr
                      ? `اعتماد مستوى ${result.estimatedLevel}`
                      : `Accept ${result.estimatedLevel} & continue`}
                  </Button>
                  {earlierLevel !== result.estimatedLevel && (
                    <Button type="button" variant="secondary" onClick={() => applyLevel(earlierLevel)}>
                      {isAr ? `البدء أبكر من ${earlierLevel}` : `Start earlier at ${earlierLevel}`}
                    </Button>
                  )}
                  <Button type="button" variant="ghost" onClick={handleStart}>
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{isAr ? 'إعادة الاختبار' : 'Retake'}</span>
                  </Button>
                </div>
              </div>
            </Panel>
          </div>
        )}
      </div>
    </div>
  );
};
