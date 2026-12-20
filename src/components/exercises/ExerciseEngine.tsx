import React, { useEffect, useState } from 'react';
import { CheckCircle2, Mic, MicOff, RotateCcw, XCircle } from 'lucide-react';
import { isSpeechRecognitionSupported, startSpeechRecognition } from '../../lib/speech/recognition';
import { normalizeForMatch } from '../../lib/utilities/tokenize';
import type { Exercise, UILanguage } from '../../types';
import { AudioButton } from '../audio/AudioButton';

interface ExerciseCardProps {
  exercise: Exercise;
  uiLang: UILanguage;
  onAnswered: (correct: boolean) => void;
}

export const ExerciseCard: React.FC<ExerciseCardProps> = ({ exercise, uiLang, onAnswered }) => {
  const [selectedOpt, setSelectedOpt] = useState<string | null>(null);
  const [textAnswer, setTextAnswer] = useState('');
  const [orderedWords, setOrderedWords] = useState<string[]>([]);
  const [availableWords, setAvailableWords] = useState<string[]>(exercise.scrambledWords ?? []);

  // Matching state
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongMatchId, setWrongMatchId] = useState<string | null>(null);
  const [shuffledRight, setShuffledRight] = useState<{ id: string; text: string }[]>([]);

  // Pronunciation state
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState<string | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);

  // Result state
  const [status, setStatus] = useState<'idle' | 'correct' | 'incorrect'>('idle');

  useEffect(() => {
    setSelectedOpt(null);
    setTextAnswer('');
    setOrderedWords([]);
    setAvailableWords(exercise.scrambledWords ? [...exercise.scrambledWords] : []);
    setSelectedLeft(null);
    setMatchedIds([]);
    setWrongMatchId(null);
    setTranscript(null);
    setSpeechError(null);
    setStatus('idle');
    if (exercise.matchingPairs) {
      const right = exercise.matchingPairs.map((p) => ({ id: p.id, text: p.right }));
      // Deterministic-feeling shuffle
      setShuffledRight([...right].sort((a, b) => a.text.localeCompare(b.text)));
    } else {
      setShuffledRight([]);
    }
  }, [exercise]);

  const finish = (isCorrect: boolean) => {
    setStatus(isCorrect ? 'correct' : 'incorrect');
    onAnswered(isCorrect);
  };

  const checkChoice = () => {
    if (!selectedOpt) return;
    finish(selectedOpt === exercise.correctOptionId);
  };

  const checkText = () => {
    if (!textAnswer.trim()) return;
    const normInput = normalizeForMatch(textAnswer);
    const accepted = (exercise.acceptedAnswers ?? [exercise.correctAnswer ?? '']).map(normalizeForMatch);
    finish(accepted.includes(normInput));
  };

  const checkOrder = () => {
    if (!exercise.correctOrder) return;
    const ok =
      orderedWords.length === exercise.correctOrder.length &&
      orderedWords.every((w, i) => w === exercise.correctOrder![i]);
    finish(ok);
  };

  const handleMatchRight = (rightId: string) => {
    if (!selectedLeft || matchedIds.includes(rightId)) return;
    if (selectedLeft === rightId) {
      const next = [...matchedIds, rightId];
      setMatchedIds(next);
      setSelectedLeft(null);
      setWrongMatchId(null);
      if (exercise.matchingPairs && next.length === exercise.matchingPairs.length) {
        finish(true);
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
      lang: exercise.audioLang ?? 'en-US',
      onResult: (heard) => {
        setTranscript(heard);
        const normHeard = normalizeForMatch(heard);
        const normTarget = normalizeForMatch(exercise.targetText ?? '');
        finish(normHeard.includes(normTarget) || normTarget.includes(normHeard));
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
    setStatus('idle');
    setSelectedOpt(null);
    setTextAnswer('');
    setOrderedWords([]);
    setAvailableWords(exercise.scrambledWords ? [...exercise.scrambledWords] : []);
    setMatchedIds([]);
    setSelectedLeft(null);
    setTranscript(null);
    setSpeechError(null);
  };

  const promptText = uiLang === 'ar' ? exercise.prompt.ar : exercise.prompt.en;
  const explanationText = uiLang === 'ar' ? exercise.explanation.ar : exercise.explanation.en;
  const hintText = exercise.hint ? (uiLang === 'ar' ? exercise.hint.ar : exercise.hint.en) : null;

  const isArabicText = (s: string) => /[\u0600-\u06FF]/.test(s);

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--ink-muted)] mb-1.5">
            {exercise.type.replace('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
          </p>
          <h3 className="text-lg font-semibold text-[var(--ink)]">{promptText}</h3>
        </div>
        {exercise.audioText && (
          <div className="flex items-center gap-1.5 shrink-0">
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
          </div>
        )}
      </div>

      {exercise.targetText && exercise.type !== 'listen-select' && exercise.type !== 'listen-write' && (
        <div
          dir={isArabicText(exercise.targetText) ? 'rtl' : 'ltr'}
          className={`mt-4 inline-flex items-center px-5 py-3 rounded-lg bg-[var(--surface-warm)] text-2xl font-semibold text-[var(--ink)] ${
            isArabicText(exercise.targetText) ? 'font-arabic' : 'font-display'
          }`}
        >
          {exercise.targetText}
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
                {line.text}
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
          <div className="mt-5 grid gap-2.5">
            {exercise.options.map((opt) => {
              const active = selectedOpt === opt.id;
              const isCorrectChoice = status !== 'idle' && opt.id === exercise.correctOptionId;
              const isWrongPicked = status === 'incorrect' && active;
              return (
                <button
                  key={opt.id}
                  type="button"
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
                      {opt.text}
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
                  {uiLang === 'ar' ? 'تحقق من الإجابة' : 'Check Answer'}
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
                  {p.left}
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
                  {r.text}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Fill in the Blank & Listen-Write */}
      {(exercise.type === 'fill-blank' || exercise.type === 'listen-write' || exercise.type === 'translate') && (
        <div className="mt-5 space-y-3">
          {exercise.blankSentence && (
            <p
              dir={isArabicText(exercise.blankSentence) ? 'rtl' : 'ltr'}
              className={`text-lg font-medium text-[var(--ink)] ${isArabicText(exercise.blankSentence) ? 'font-arabic' : ''}`}
            >
              {exercise.blankSentence}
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
          {hintText && status === 'idle' && (
            <p className="text-xs text-[var(--ink-muted)]">{uiLang === 'ar' ? 'تلميح: ' : 'Hint: '}{hintText}</p>
          )}
          {status === 'idle' && (
            <div>
              <button
                type="button"
                disabled={!textAnswer.trim()}
                onClick={checkText}
                className="px-5 py-2.5 rounded-lg bg-[var(--brand)] text-[var(--brand-ink)] text-sm font-medium hover:bg-[var(--brand-hover)] disabled:opacity-40 cursor-pointer"
              >
                {uiLang === 'ar' ? 'تحقق من الإجابة' : 'Check Answer'}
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
                  {w}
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
                {w}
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
                onClick={() => finish(true)}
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
              {uiLang === 'ar' ? 'ما سمعه المتصفح: ' : 'Heard: '}<strong className="text-[var(--ink)]">{transcript}</strong>
            </p>
          )}
          {speechError && <p className="text-xs text-[var(--warning)]">{speechError}</p>}
        </div>
      )}

      {/* Feedback Banner */}
      {status !== 'idle' && (
        <div
          className={`mt-5 rounded-lg p-4 flex items-start justify-between gap-4 ${
            status === 'correct'
              ? 'bg-[var(--sage-soft)] text-[var(--ink)]'
              : 'bg-[var(--danger-soft)] text-[var(--ink)]'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {status === 'correct' ? (
              <CheckCircle2 className="w-5 h-5 text-[var(--sage)] shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-5 h-5 text-[var(--danger)] shrink-0 mt-0.5" />
            )}
            <div>
              <p className={`text-sm font-semibold ${status === 'correct' ? 'text-[var(--sage)]' : 'text-[var(--danger)]'}`}>
                {status === 'correct'
                  ? uiLang === 'ar' ? 'إجابة صحيحة' : 'Correct'
                  : uiLang === 'ar' ? 'جرّب مرة أخرى' : 'Not quite right'}
              </p>
              <p className="mt-1 text-sm text-[var(--ink-secondary)]">{explanationText}</p>
            </div>
          </div>
          {status === 'incorrect' && (
            <button
              type="button"
              onClick={retry}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-subtle)] cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {uiLang === 'ar' ? 'إعادة' : 'Retry'}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
