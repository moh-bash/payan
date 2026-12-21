import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Lightbulb,
  Mic,
  MicOff,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  buildWrongAnswerReason,
  checkOrderAnswer,
  checkPronunciationTranscript,
  evaluateTextAnswer,
  getExerciseCorrectDisplay,
  getMatchNotice,
  inferExerciseSkill,
  inferMistakeCategory,
  shuffleMatchingRight,
  type TextAnswerEvaluation,
} from '../../lib/exercises/scoring';
import { isSpeechRecognitionSupported, startSpeechRecognition } from '../../lib/speech/recognition';
import { removeArabicTashkeelOnly } from '../../lib/utilities/tokenize';
import type {
  Exercise,
  LearningSkill,
  MistakeCategory,
  StoredExerciseAnswer,
  UILanguage,
} from '../../types';
import { AudioButton } from '../audio/AudioButton';

export interface ExerciseSubmissionPayload {
  exerciseId: string;
  exerciseType: Exercise['type'];
  skill: LearningSkill;
  isCorrect: boolean;
  submittedAnswer: string;
  selectedOptionId?: string;
  textAnswer?: string;
  orderedWords?: string[];
  matchedIds?: string[];
  transcript?: string;
  matchKind?: StoredExerciseAnswer['matchKind'];
  diacriticWarning?: boolean;
  mistakeCategory?: MistakeCategory;
  timeSpentMs: number;
}

interface ExerciseCardProps {
  exercise: Exercise;
  uiLang: UILanguage;
  showDiacritics?: boolean;
  savedAnswer?: StoredExerciseAnswer;
  onAnswered?: (correct: boolean) => void;
  onAnswerSubmitted?: (payload: ExerciseSubmissionPayload) => void;
}

function isArabicText(s: string): boolean {
  return /[\u0600-\u06FF]/.test(s);
}

export const ExerciseCard: React.FC<ExerciseCardProps> = ({
  exercise,
  uiLang,
  showDiacritics = true,
  savedAnswer,
  onAnswered,
  onAnswerSubmitted,
}) => {
  const [selectedOpt, setSelectedOpt] = useState<string | null>(savedAnswer?.selectedOptionId ?? null);
  const [textAnswer, setTextAnswer] = useState(savedAnswer?.textAnswer ?? '');
  const [orderedWords, setOrderedWords] = useState<string[]>(savedAnswer?.orderedWords ?? []);
  const [availableWords, setAvailableWords] = useState<string[]>(() => {
    if (!exercise.scrambledWords) return [];
    if (!savedAnswer?.orderedWords?.length) return [...exercise.scrambledWords];
    const remaining = [...exercise.scrambledWords];
    for (const w of savedAnswer.orderedWords) {
      const idx = remaining.indexOf(w);
      if (idx >= 0) remaining.splice(idx, 1);
    }
    return remaining;
  });

  // Matching state
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>(savedAnswer?.matchedIds ?? []);
  const [wrongMatchId, setWrongMatchId] = useState<string | null>(null);
  const [shuffledRight, setShuffledRight] = useState<{ id: string; text: string }[]>([]);

  // Pronunciation state
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState<string | null>(savedAnswer?.transcript ?? null);
  const [speechError, setSpeechError] = useState<string | null>(null);

  // Feedback & hint state
  const [showHint, setShowHint] = useState(false);
  const [evaluation, setEvaluation] = useState<TextAnswerEvaluation | undefined>(
    savedAnswer?.matchKind
      ? {
          isCorrect: savedAnswer.isCorrect,
          matchKind: savedAnswer.matchKind,
          diacriticWarning: Boolean(savedAnswer.diacriticWarning),
        }
      : undefined
  );
  const [status, setStatus] = useState<'idle' | 'correct' | 'incorrect'>(
    savedAnswer ? (savedAnswer.isCorrect ? 'correct' : 'incorrect') : 'idle'
  );

  const startedAtRef = useRef<number>(Date.now());
  const lastExerciseIdRef = useRef<string>(exercise.id);

  useEffect(() => {
    const isNewExercise = lastExerciseIdRef.current !== exercise.id;
    lastExerciseIdRef.current = exercise.id;
    if (isNewExercise) {
      startedAtRef.current = Date.now();
      setShowHint(false);
      setSpeechError(null);
      setWrongMatchId(null);
      setSelectedLeft(null);
    }

    if (savedAnswer) {
      setSelectedOpt(savedAnswer.selectedOptionId ?? null);
      setTextAnswer(savedAnswer.textAnswer ?? '');
      setOrderedWords(savedAnswer.orderedWords ?? []);
      if (exercise.scrambledWords) {
        const remaining = [...exercise.scrambledWords];
        for (const w of savedAnswer.orderedWords ?? []) {
          const idx = remaining.indexOf(w);
          if (idx >= 0) remaining.splice(idx, 1);
        }
        setAvailableWords(remaining);
      } else {
        setAvailableWords([]);
      }
      setMatchedIds(savedAnswer.matchedIds ?? []);
      setTranscript(savedAnswer.transcript ?? null);
      setEvaluation(
        savedAnswer.matchKind
          ? {
              isCorrect: savedAnswer.isCorrect,
              matchKind: savedAnswer.matchKind,
              diacriticWarning: Boolean(savedAnswer.diacriticWarning),
            }
          : undefined
      );
      setStatus(savedAnswer.isCorrect ? 'correct' : 'incorrect');
    } else if (isNewExercise) {
      setSelectedOpt(null);
      setTextAnswer('');
      setOrderedWords([]);
      setAvailableWords(exercise.scrambledWords ? [...exercise.scrambledWords] : []);
      setMatchedIds([]);
      setTranscript(null);
      setEvaluation(undefined);
      setStatus('idle');
    }

    if (exercise.matchingPairs) {
      const right = exercise.matchingPairs.map((p) => ({ id: p.id, text: p.right }));
      setShuffledRight(shuffleMatchingRight(right, exercise.id));
    } else {
      setShuffledRight([]);
    }
  }, [exercise, savedAnswer]);

  const formatArabic = (text: string) =>
    !showDiacritics && isArabicText(text) ? removeArabicTashkeelOnly(text) : text;

  const commitResult = (params: {
    isCorrect: boolean;
    submittedAnswer: string;
    evalResult?: TextAnswerEvaluation;
    selectedOptionId?: string;
    textVal?: string;
    orderVal?: string[];
    matchVal?: string[];
    transcriptVal?: string;
  }) => {
    const timeSpentMs = Math.max(0, Date.now() - startedAtRef.current);
    const skill = inferExerciseSkill(exercise);
    const mistakeCategory = params.isCorrect
      ? undefined
      : inferMistakeCategory(exercise, params.evalResult);

    setEvaluation(params.evalResult);
    setStatus(params.isCorrect ? 'correct' : 'incorrect');
    onAnswered?.(params.isCorrect);
    onAnswerSubmitted?.({
      exerciseId: exercise.id,
      exerciseType: exercise.type,
      skill,
      isCorrect: params.isCorrect,
      submittedAnswer: params.submittedAnswer,
      selectedOptionId: params.selectedOptionId,
      textAnswer: params.textVal,
      orderedWords: params.orderVal,
      matchedIds: params.matchVal,
      transcript: params.transcriptVal,
      matchKind: params.evalResult?.matchKind,
      diacriticWarning: params.evalResult?.diacriticWarning,
      mistakeCategory,
      timeSpentMs,
    });
  };

  const checkChoice = () => {
    if (!selectedOpt) return;
    const picked = exercise.options?.find((o) => o.id === selectedOpt);
    commitResult({
      isCorrect: selectedOpt === exercise.correctOptionId,
      submittedAnswer: picked?.text ?? selectedOpt,
      selectedOptionId: selectedOpt,
    });
  };

  const checkText = () => {
    if (!textAnswer.trim()) return;
    const accepted =
      exercise.acceptedAnswers && exercise.acceptedAnswers.length > 0
        ? exercise.acceptedAnswers
        : exercise.correctAnswer
          ? [exercise.correctAnswer]
          : [];
    const evalResult = evaluateTextAnswer(textAnswer, accepted, {
      preserveTashkeel: exercise.preserveTashkeel,
    });
    commitResult({
      isCorrect: evalResult.isCorrect,
      submittedAnswer: textAnswer.trim(),
      evalResult,
      textVal: textAnswer.trim(),
    });
  };

  const checkOrder = () => {
    if (!exercise.correctOrder) return;
    commitResult({
      isCorrect: checkOrderAnswer(orderedWords, exercise.correctOrder),
      submittedAnswer: orderedWords.join(' '),
      orderVal: [...orderedWords],
    });
  };

  const handleMatchRight = (rightId: string) => {
    if (!selectedLeft || matchedIds.includes(rightId)) return;
    if (selectedLeft === rightId) {
      const next = [...matchedIds, rightId];
      setMatchedIds(next);
      setSelectedLeft(null);
      setWrongMatchId(null);
      if (exercise.matchingPairs && next.length === exercise.matchingPairs.length) {
        commitResult({
          isCorrect: true,
          submittedAnswer: `${next.length}/${exercise.matchingPairs.length} matched`,
          matchVal: next,
        });
      }
    } else {
      setWrongMatchId(rightId);
      setTimeout(() => setWrongMatchId(null), 600);
    }
  };

  const handlePronounce = () => {
    setSpeechError(null);
    if (!isSpeechRecognitionSupported()) {
      setSpeechError(
        uiLang === 'ar'
          ? 'التعرّف الصوتي غير مدعوم في هذا المتصفح. استمع جيداً وكرر الكلمة بصوت مرتفع.'
          : 'Speech recognition is not supported in this browser. Listen and repeat aloud, then mark practiced.'
      );
      return;
    }
    setListening(true);
    startSpeechRecognition({
      lang: exercise.audioLang ?? 'ar-SA',
      onResult: (heard) => {
        setTranscript(heard);
        commitResult({
          isCorrect: checkPronunciationTranscript(heard, exercise.targetText ?? ''),
          submittedAnswer: heard,
          transcriptVal: heard,
        });
      },
      onError: (code) => {
        setSpeechError(
          code === 'not-allowed'
            ? uiLang === 'ar'
              ? 'تم رفض إذن الميكروفون. يمكنك التدرب بالاستماع والتكرار.'
              : 'Microphone permission was denied. Practice by listening and repeating aloud.'
            : uiLang === 'ar'
              ? 'لم نتمكن من التقاط الصوت بوضوح. حاول مجدداً.'
              : 'Could not capture speech clearly. Please try again.'
        );
      },
      onEnd: () => setListening(false),
    });
  };

  const retry = () => {
    startedAtRef.current = Date.now();
    setStatus('idle');
    setSelectedOpt(null);
    setTextAnswer('');
    setOrderedWords([]);
    setAvailableWords(exercise.scrambledWords ? [...exercise.scrambledWords] : []);
    setMatchedIds([]);
    setSelectedLeft(null);
    setTranscript(null);
    setSpeechError(null);
    setEvaluation(undefined);
  };

  const promptText = exercise.prompt[uiLang] || exercise.prompt.en;
  const explanationText = exercise.explanation[uiLang] || exercise.explanation.en;
  const hintText = exercise.hint ? exercise.hint[uiLang] || exercise.hint.en : null;
  const correctDisplay = getExerciseCorrectDisplay(exercise);
  const wrongReason =
    status === 'incorrect'
      ? buildWrongAnswerReason(exercise, selectedOpt ?? undefined, uiLang, evaluation)
      : null;
  const matchNotice = status === 'correct' ? getMatchNotice(evaluation, uiLang) : null;

  const typeLabel = exercise.type
    .replace('-', ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--ink-muted)] mb-1.5">{typeLabel}</p>
          <h3 className="text-lg font-semibold text-[var(--ink)]">{promptText}</h3>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {hintText && status === 'idle' && (
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              aria-expanded={showHint}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:bg-[var(--surface-subtle)] cursor-pointer transition-colors"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>{uiLang === 'ar' ? 'تلميح' : uiLang === 'fr' ? 'Indice' : uiLang === 'es' ? 'Pista' : 'Hint'}</span>
            </button>
          )}
          {exercise.audioText && (
            <>
              <AudioButton
                text={exercise.audioText}
                lang={exercise.audioLang ?? 'ar-SA'}
                label={uiLang === 'ar' ? 'استماع' : 'Listen'}
              />
              <AudioButton
                text={exercise.audioText}
                lang={exercise.audioLang ?? 'ar-SA'}
                slow
                label={uiLang === 'ar' ? 'بطيء' : 'Slow'}
              />
            </>
          )}
        </div>
      </div>

      {hintText && showHint && status === 'idle' && (
        <div className="mt-3 rounded-lg border border-[var(--border)] bg-[var(--surface-warm)] px-3.5 py-2.5 text-xs text-[var(--ink-secondary)] flex items-start gap-2">
          <Lightbulb className="w-3.5 h-3.5 text-[var(--warning)] shrink-0 mt-0.5" />
          <span>{hintText}</span>
        </div>
      )}

      {exercise.targetText && exercise.type !== 'listen-select' && exercise.type !== 'listen-write' && (
        <div
          dir={isArabicText(exercise.targetText) ? 'rtl' : 'ltr'}
          className={`mt-4 inline-flex items-center px-5 py-3 rounded-lg bg-[var(--surface-warm)] text-2xl font-semibold text-[var(--ink)] ${
            isArabicText(exercise.targetText) ? 'font-arabic' : 'font-display'
          }`}
        >
          {formatArabic(exercise.targetText)}
        </div>
      )}

      {exercise.contextLines && exercise.contextLines.length > 0 && (
        <div className="mt-4 space-y-2 rounded-lg bg-[var(--surface-subtle)] p-4">
          {exercise.contextLines.map((line, idx) => (
            <div key={idx}>
              <p className="text-xs font-medium text-[var(--ink-muted)]">{line.speaker}</p>
              <p
                dir={isArabicText(line.text) ? 'rtl' : 'ltr'}
                className={`text-base font-medium text-[var(--ink)] ${isArabicText(line.text) ? 'font-arabic' : ''}`}
              >
                {formatArabic(line.text)}
              </p>
              <p className="text-xs text-[var(--ink-secondary)] mt-0.5">{line.translation}</p>
            </div>
          ))}
        </div>
      )}

      {/* Multiple Choice / Listen-Select / Grammar / Conversation Completion */}
      {(exercise.type === 'multiple-choice' ||
        exercise.type === 'listen-select' ||
        exercise.type === 'grammar' ||
        exercise.type === 'conversation-completion') &&
        exercise.options && (
          <div className="mt-5 grid gap-2.5" role="radiogroup" aria-label={promptText}>
            {exercise.options.map((opt) => {
              const active = selectedOpt === opt.id;
              const isCorrectChoice = status !== 'idle' && opt.id === exercise.correctOptionId;
              const isWrongPicked = status === 'incorrect' && active;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  disabled={status !== 'idle'}
                  onClick={() => setSelectedOpt(opt.id)}
                  className={`w-full text-start px-4 py-3.5 rounded-lg border transition-colors cursor-pointer disabled:cursor-default ${
                    isCorrectChoice
                      ? 'border-[var(--sage)] bg-[var(--sage-soft)] text-[var(--ink)]'
                      : isWrongPicked
                        ? 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--ink)]'
                        : active
                          ? 'border-[var(--sky)] bg-[var(--sky-soft)] text-[var(--ink)]'
                          : 'border-[var(--border)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-subtle)] text-[var(--ink)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      dir={isArabicText(opt.text) ? 'rtl' : 'ltr'}
                      className={`text-base font-medium ${isArabicText(opt.text) ? 'font-arabic' : ''}`}
                    >
                      {formatArabic(opt.text)}
                    </span>
                    {opt.subtext && (
                      <span className="text-xs text-[var(--ink-muted)] shrink-0">{opt.subtext}</span>
                    )}
                  </div>
                </button>
              );
            })}
            {status === 'idle' && (
              <div className="mt-2">
                <button
                  type="button"
                  disabled={!selectedOpt}
                  onClick={checkChoice}
                  className="px-5 py-2.5 rounded-lg bg-[var(--brand)] text-[var(--brand-ink)] text-sm font-medium hover:bg-[var(--brand-hover)] disabled:opacity-40 cursor-pointer transition-colors"
                >
                  {uiLang === 'ar' ? 'تحقق من الإجابة' : uiLang === 'fr' ? 'Vérifier' : uiLang === 'es' ? 'Comprobar' : 'Check Answer'}
                </button>
              </div>
            )}
          </div>
        )}

      {/* Matching Pairs */}
      {exercise.type === 'matching' && exercise.matchingPairs && (
        <div className="mt-5 grid grid-cols-2 gap-4">
          <div className="space-y-2.5">
            {exercise.matchingPairs.map((p) => {
              const done = matchedIds.includes(p.id);
              const active = selectedLeft === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={done}
                  onClick={() => setSelectedLeft(p.id)}
                  className={`w-full px-3.5 py-3 rounded-lg border text-sm font-medium transition-colors cursor-pointer disabled:cursor-default ${
                    done
                      ? 'border-[var(--sage)] bg-[var(--sage-soft)] text-[var(--sage)]'
                      : active
                        ? 'border-[var(--sky)] bg-[var(--sky-soft)] text-[var(--sky)]'
                        : 'border-[var(--border)] hover:border-[var(--border-strong)] text-[var(--ink)]'
                  } ${isArabicText(p.left) ? 'font-arabic text-base' : ''}`}
                >
                  {formatArabic(p.left)}
                </button>
              );
            })}
          </div>
          <div className="space-y-2.5">
            {shuffledRight.map((r) => {
              const done = matchedIds.includes(r.id);
              const wrong = wrongMatchId === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  disabled={done || !selectedLeft}
                  onClick={() => handleMatchRight(r.id)}
                  className={`w-full px-3.5 py-3 rounded-lg border text-sm font-medium transition-colors cursor-pointer disabled:cursor-default ${
                    done
                      ? 'border-[var(--sage)] bg-[var(--sage-soft)] text-[var(--sage)]'
                      : wrong
                        ? 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
                        : 'border-[var(--border)] hover:border-[var(--border-strong)] text-[var(--ink)] disabled:opacity-65'
                  } ${isArabicText(r.text) ? 'font-arabic text-base' : ''}`}
                >
                  {formatArabic(r.text)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Fill in the Blank, Listen-Write, Translate, Writing */}
      {(exercise.type === 'fill-blank' ||
        exercise.type === 'listen-write' ||
        exercise.type === 'translate' ||
        exercise.type === 'writing') && (
        <div className="mt-5 space-y-3">
          {exercise.blankSentence && (
            <p
              dir={isArabicText(exercise.blankSentence) ? 'rtl' : 'ltr'}
              className={`text-lg font-medium text-[var(--ink)] ${isArabicText(exercise.blankSentence) ? 'font-arabic' : ''}`}
            >
              {formatArabic(exercise.blankSentence)}
            </p>
          )}
          <input
            type="text"
            value={textAnswer}
            disabled={status !== 'idle'}
            onChange={(e) => setTextAnswer(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && checkText()}
            dir={exercise.audioLang === 'ar-SA' || isArabicText(exercise.correctAnswer ?? '') ? 'rtl' : 'ltr'}
            placeholder={uiLang === 'ar' ? 'اكتب إجابتك هنا…' : 'Type your answer…'}
            className="w-full max-w-md px-4 py-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--canvas)] text-[var(--ink)] text-base focus:border-[var(--sky)] focus:outline-none"
          />
          {exercise.preserveTashkeel && status === 'idle' && (
            <p className="text-xs text-[var(--ink-muted)]">
              {uiLang === 'ar'
                ? 'هذا التمرين يتحقق من التشكيل (الحركات القصيرة) بالإضافة إلى الحروف.'
                : 'This exercise checks Arabic vowel marks (tashkīl) as well as letters.'}
            </p>
          )}
          {status === 'idle' && (
            <div>
              <button
                type="button"
                disabled={!textAnswer.trim()}
                onClick={checkText}
                className="px-5 py-2.5 rounded-lg bg-[var(--brand)] text-[var(--brand-ink)] text-sm font-medium hover:bg-[var(--brand-hover)] disabled:opacity-40 cursor-pointer"
              >
                {uiLang === 'ar' ? 'تحقق من الإجابة' : uiLang === 'fr' ? 'Vérifier' : uiLang === 'es' ? 'Comprobar' : 'Check Answer'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Sentence Ordering */}
      {exercise.type === 'sentence-order' && exercise.correctOrder && (
        <div className="mt-5 space-y-4">
          <div
            dir={isArabicText(exercise.correctOrder[0] ?? '') ? 'rtl' : 'ltr'}
            className="min-h-[56px] p-3 rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--surface-subtle)] flex flex-wrap gap-2 items-center"
          >
            {orderedWords.length === 0 ? (
              <span className="text-xs text-[var(--ink-muted)]">
                {uiLang === 'ar' ? 'اضغط على الكلمات بالأسفل لترتيب الجملة' : 'Tap words below to build the sentence'}
              </span>
            ) : (
              orderedWords.map((w, idx) => (
                <button
                  key={`${w}-${idx}`}
                  type="button"
                  disabled={status !== 'idle'}
                  onClick={() => {
                    setOrderedWords((prev) => prev.filter((_, i) => i !== idx));
                    setAvailableWords((prev) => [...prev, w]);
                  }}
                  className={`px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border-strong)] text-sm font-medium text-[var(--ink)] cursor-pointer ${
                    isArabicText(w) ? 'font-arabic text-base' : ''
                  }`}
                >
                  {formatArabic(w)}
                </button>
              ))
            )}
          </div>
          <div className="flex flex-wrap gap-2" dir={isArabicText(exercise.correctOrder[0] ?? '') ? 'rtl' : 'ltr'}>
            {availableWords.map((w, idx) => (
              <button
                key={`${w}-${idx}`}
                type="button"
                disabled={status !== 'idle'}
                onClick={() => {
                  setAvailableWords((prev) => prev.filter((_, i) => i !== idx));
                  setOrderedWords((prev) => [...prev, w]);
                }}
                className={`px-3.5 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--sky)] text-sm font-medium text-[var(--ink)] cursor-pointer ${
                  isArabicText(w) ? 'font-arabic text-base' : ''
                }`}
              >
                {formatArabic(w)}
              </button>
            ))}
          </div>
          {status === 'idle' && (
            <button
              type="button"
              disabled={orderedWords.length !== exercise.correctOrder.length}
              onClick={checkOrder}
              className="px-5 py-2.5 rounded-lg bg-[var(--brand)] text-[var(--brand-ink)] text-sm font-medium hover:bg-[var(--brand-hover)] disabled:opacity-40 cursor-pointer"
            >
              {uiLang === 'ar' ? 'تحقق من الترتيب' : 'Check Sentence'}
            </button>
          )}
        </div>
      )}

      {/* Pronunciation Practice */}
      {exercise.type === 'pronunciation' && (
        <div className="mt-5 space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handlePronounce}
              disabled={listening}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
                listening
                  ? 'bg-[var(--accent)] text-white'
                  : 'bg-[var(--brand)] text-[var(--brand-ink)] hover:bg-[var(--brand-hover)]'
              }`}
            >
              {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              {listening
                ? uiLang === 'ar' ? 'جاري الاستماع…' : 'Listening…'
                : uiLang === 'ar' ? 'تحدث الآن' : 'Practice Speaking'}
            </button>
            {status === 'idle' && (
              <button
                type="button"
                onClick={() =>
                  commitResult({
                    isCorrect: true,
                    submittedAnswer: 'self-practiced',
                  })
                }
                className="px-4 py-2.5 rounded-lg border border-[var(--border)] text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:bg-[var(--surface-subtle)] cursor-pointer"
              >
                {uiLang === 'ar' ? 'لقد تدربت بصوت مرتفع' : 'Mark as practiced'}
              </button>
            )}
          </div>
          <p className="text-xs text-[var(--ink-muted)]">
            {uiLang === 'ar'
              ? 'ملاحظة: يستخدم هذا التمرين التعرّف الصوتي في المتصفح للتدريب الذاتي وليس تقييماً أكاديمياً للنطق.'
              : 'Note: Browser speech recognition supports self-practice only and is not a clinical pronunciation score.'}
          </p>
          {transcript && (
            <p className="text-sm text-[var(--ink-secondary)]">
              {uiLang === 'ar' ? 'ما سمعه المتصفح: ' : 'Heard: '}
              <strong className="text-[var(--ink)] font-arabic">{transcript}</strong>
            </p>
          )}
          {speechError && <p className="text-xs text-[var(--warning)]">{speechError}</p>}
        </div>
      )}

      {/* Rich Teaching Feedback Banner */}
      {status !== 'idle' && (
        <div
          role="status"
          aria-live="polite"
          className={`mt-5 rounded-lg p-4 space-y-3 ${
            status === 'correct'
              ? 'bg-[var(--sage-soft)] text-[var(--ink)]'
              : 'bg-[var(--danger-soft)] text-[var(--ink)]'
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-2.5 min-w-0">
              {status === 'correct' ? (
                <CheckCircle2 className="w-5 h-5 text-[var(--sage)] shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-[var(--danger)] shrink-0 mt-0.5" />
              )}
              <div className="space-y-1.5 min-w-0">
                <p
                  className={`text-sm font-semibold ${
                    status === 'correct' ? 'text-[var(--sage)]' : 'text-[var(--danger)]'
                  }`}
                >
                  {status === 'correct'
                    ? uiLang === 'ar'
                      ? 'إجابة صحيحة'
                      : uiLang === 'fr'
                        ? 'Bonne réponse'
                        : uiLang === 'es'
                          ? 'Correcto'
                          : 'Correct'
                    : evaluation?.matchKind === 'diacritic-mismatch'
                      ? uiLang === 'ar'
                        ? 'تحقق من التشكيل'
                        : 'Check vowel marks (tashkīl)'
                      : evaluation?.matchKind === 'near-miss'
                        ? uiLang === 'ar'
                          ? 'قريب جداً'
                          : 'Almost there'
                        : uiLang === 'ar'
                          ? 'ليست الإجابة الصحيحة بعد'
                          : uiLang === 'fr'
                            ? 'Pas tout à fait'
                            : uiLang === 'es'
                              ? 'Aún no es correcto'
                              : 'Not quite right'}
                </p>

                {wrongReason && (
                  <p className="text-sm text-[var(--ink)]">{wrongReason}</p>
                )}

                {matchNotice && (
                  <p className="text-xs text-[var(--warning)] flex items-start gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{matchNotice}</span>
                  </p>
                )}

                {(status === 'incorrect' || evaluation?.diacriticWarning) &&
                  correctDisplay &&
                  exercise.type !== 'matching' && (
                    <div className="text-sm text-[var(--ink)]">
                      <span className="text-xs font-medium text-[var(--ink-secondary)]">
                        {uiLang === 'ar' ? 'الإجابة الصحيحة: ' : 'Correct answer: '}
                      </span>
                      <span
                        dir={isArabicText(correctDisplay) ? 'rtl' : 'ltr'}
                        className={`font-semibold ${isArabicText(correctDisplay) ? 'font-arabic text-base' : ''}`}
                      >
                        {correctDisplay}
                      </span>
                    </div>
                  )}

                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">{explanationText}</p>

                {exercise.exampleSentence && (
                  <div className="mt-2 pt-2 border-t border-[var(--border)] flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p
                        dir="rtl"
                        className="font-arabic text-base font-medium text-[var(--ink)]"
                      >
                        {formatArabic(exercise.exampleSentence.target)}
                      </p>
                      <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                        {exercise.exampleSentence.transliteration
                          ? `${exercise.exampleSentence.transliteration} — `
                          : ''}
                        {exercise.exampleSentence.translation}
                      </p>
                    </div>
                    <AudioButton text={exercise.exampleSentence.target} lang="ar-SA" />
                  </div>
                )}
              </div>
            </div>

            {status === 'incorrect' && (
              <button
                type="button"
                onClick={retry}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-subtle)] cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {uiLang === 'ar' ? 'إعادة' : uiLang === 'fr' ? 'Réessayer' : uiLang === 'es' ? 'Reintentar' : 'Retry'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
