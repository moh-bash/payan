import React, { useMemo, useState } from 'react';
import { Alert, Badge, Button, Glass, Input, Progress, Seg } from '@insiyab/react';
import { CheckCircle2, RotateCw, X, XCircle } from 'lucide-react';
import { getLocalizedValue } from '../../lib/curriculum/localize';
import {
  buildVocabPracticeItems,
  evaluateVocabSentenceOrder,
  evaluateVocabSpelling,
} from '../../lib/vocabulary/practice';
import type {
  UILanguage,
  VocabItem,
  VocabPracticeActivityType,
} from '../../types';
import { AudioButton } from '../audio/AudioButton';

interface VocabPracticePanelProps {
  title: string;
  items: VocabItem[];
  uiLang: UILanguage;
  initialMode?: VocabPracticeActivityType;
  onRecordResult?: (vocabId: string, correct: boolean, mode: VocabPracticeActivityType) => void;
  onClose: () => void;
}

const MODE_LABELS: Record<VocabPracticeActivityType, Record<UILanguage, string>> = {
  recognition: { en: 'Recognition', ar: 'تمييز المعنى', fr: 'Reconnaissance', es: 'Reconocimiento' },
  recall: { en: 'Recall', ar: 'استدعاء الكلمة', fr: 'Rappel', es: 'Recuerdo' },
  listening: { en: 'Listening', ar: 'استماع', fr: 'Écoute', es: 'Escucha' },
  spelling: { en: 'Spelling', ar: 'إملاء', fr: 'Orthographe', es: 'Ortografía' },
  'sentence-construction': { en: 'Sentences', ar: 'بناء الجمل', fr: 'Phrases', es: 'Frases' },
  contextual: { en: 'Context', ar: 'في السياق', fr: 'Contexte', es: 'Contexto' },
};

/**
 * Multi-activity vocabulary practice session reusing the exact same VocabItem records.
 * Supports recognition, recall, listening, spelling, sentence-construction, and contextual practice.
 */
export const VocabPracticePanel: React.FC<VocabPracticePanelProps> = ({
  title,
  items,
  uiLang,
  initialMode = 'recognition',
  onRecordResult,
  onClose,
}) => {
  const isAr = uiLang === 'ar';
  const [mode, setMode] = useState<VocabPracticeActivityType>(initialMode);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [diacriticWarning, setDiacriticWarning] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);

  const activities = useMemo(
    () => buildVocabPracticeItems(items, mode, uiLang, { maxItems: 8 }),
    [items, mode, uiLang]
  );

  const current = activities[index];
  const progressPct =
    activities.length > 0 ? Math.round(((finished ? activities.length : index) / activities.length) * 100) : 0;

  const resetRound = (nextMode: VocabPracticeActivityType) => {
    setMode(nextMode);
    setIndex(0);
    setScore(0);
    setAnswered(false);
    setIsCorrect(false);
    setDiacriticWarning(false);
    setSelectedId(null);
    setTypedAnswer('');
    setSelectedOrder([]);
    setFinished(false);
  };

  const finalizeAnswer = (correct: boolean, warnDiacritic = false) => {
    if (!current || answered) return;
    setAnswered(true);
    setIsCorrect(correct);
    setDiacriticWarning(warnDiacritic);
    if (correct) setScore((s) => s + 1);
    onRecordResult?.(current.vocabId, correct, current.type);
  };

  const handleOptionPick = (optionId: string) => {
    if (!current || answered) return;
    setSelectedId(optionId);
    finalizeAnswer(optionId === current.correctOptionId);
  };

  const handleSpellingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!current || answered || !current.correctAnswer) return;
    const res = evaluateVocabSpelling(
      typedAnswer,
      current.correctAnswer,
      current.acceptedAnswers ?? []
    );
    finalizeAnswer(res.isCorrect, res.diacriticWarning);
  };

  const handleOrderCheck = () => {
    if (!current || answered || !current.correctOrder) return;
    finalizeAnswer(evaluateVocabSentenceOrder(selectedOrder, current.correctOrder));
  };

  const handleNext = () => {
    if (index + 1 >= activities.length) {
      setFinished(true);
      return;
    }
    setIndex((i) => i + 1);
    setAnswered(false);
    setIsCorrect(false);
    setDiacriticWarning(false);
    setSelectedId(null);
    setTypedAnswer('');
    setSelectedOrder([]);
  };

  const remainingScrambled = useMemo(() => {
    if (!current?.scrambledWords) return [];
    const counts = new Map<string, number>();
    for (const w of current.scrambledWords) {
      counts.set(w, (counts.get(w) ?? 0) + 1);
    }
    for (const w of selectedOrder) {
      counts.set(w, (counts.get(w) ?? 0) - 1);
    }
    const result: string[] = [];
    for (const w of current.scrambledWords) {
      const left = counts.get(w) ?? 0;
      if (left > 0) {
        result.push(w);
        counts.set(w, left - 1);
      }
    }
    return result;
  }, [current, selectedOrder]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-3 sm:p-6 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto">
        <Glass className="rounded-3xl p-6 sm:p-8 space-y-5 bg-[var(--surface)] border border-[var(--border)] shadow-xl">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[var(--ink-muted)]">
                {isAr ? 'تدريب متعدد الأنشطة' : 'Multi-activity vocabulary practice'}
              </p>
              <h2 className="text-lg font-bold text-[var(--ink)]">{title}</h2>
            </div>
            <Button type="button" variant="ghost" size="sm" iconOnly onClick={onClose} aria-label="Close">
              <X className="w-4 h-4" />
            </Button>
          </div>

          <div className="overflow-x-auto pb-1">
            <Seg
              label={isAr ? 'نوع التدريب' : 'Practice mode'}
              value={mode}
              onValueChange={(val) => resetRound(val as VocabPracticeActivityType)}
              options={[
                { value: 'recognition', label: MODE_LABELS.recognition[uiLang] },
                { value: 'recall', label: MODE_LABELS.recall[uiLang] },
                { value: 'listening', label: MODE_LABELS.listening[uiLang] },
                { value: 'spelling', label: MODE_LABELS.spelling[uiLang] },
                { value: 'sentence-construction', label: MODE_LABELS['sentence-construction'][uiLang] },
                { value: 'contextual', label: MODE_LABELS.contextual[uiLang] },
              ]}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-[var(--ink-muted)]">
              <span>
                {finished
                  ? isAr ? 'انتهت الجولة' : 'Round complete'
                  : `${index + 1} / ${activities.length}`}
              </span>
              <span>{score} {isAr ? 'صحيح' : 'correct'}</span>
            </div>
            <Progress value={progressPct} />
          </div>

          {finished || !current ? (
            <div className="py-6 text-center space-y-4">
              <CheckCircle2 className="w-10 h-10 mx-auto text-[var(--sage)]" />
              <div>
                <h3 className="text-xl font-bold text-[var(--ink)]">
                  {score} / {activities.length}
                </h3>
                <p className="text-sm text-[var(--ink-secondary)] mt-1">
                  {activities.length === 0
                    ? isAr ? 'لا توجد كلمات كافية لهذا النشاط.' : 'Not enough words available for this activity.'
                    : score === activities.length
                      ? isAr ? 'أداء ممتاز!' : 'Clean round — great recall!'
                      : isAr ? 'تقدّم رائع، جرّب نشاطاً آخر لترسيخ الكلمات.' : 'Good progress. Try another activity mode to strengthen active recall.'}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                <Button type="button" variant="secondary" size="sm" onClick={() => resetRound(mode)}>
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>{isAr ? 'إعادة الجولة' : 'Retry mode'}</span>
                </Button>
                <Button type="button" variant="primary" size="sm" onClick={onClose}>
                  {isAr ? 'العودة إلى المفردات' : 'Back to vocabulary'}
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="text-center space-y-3 py-3">
                <p className="text-sm font-medium text-[var(--ink-secondary)]">
                  {getLocalizedValue(current.prompt, uiLang)}
                </p>

                {current.stimulusArabic && (
                  <p dir="rtl" className="text-3xl sm:text-4xl font-bold font-arabic text-[var(--ink)] leading-relaxed">
                    {current.stimulusArabic}
                  </p>
                )}

                {current.stimulusText && (
                  <p className="text-xl font-semibold text-[var(--sky)]">{current.stimulusText}</p>
                )}

                {current.audioText && (
                  <div className="flex justify-center gap-2 pt-1">
                    <AudioButton text={current.audioText} lang="ar-SA" label={isAr ? 'استماع' : 'Listen'} />
                    <AudioButton text={current.audioText} lang="ar-SA" slow label={isAr ? 'بطيء' : 'Slow'} />
                  </div>
                )}

                {current.hint && !answered && (
                  <p className="text-xs font-mono-data text-[var(--ink-muted)]">
                    {getLocalizedValue(current.hint, uiLang)}
                  </p>
                )}
              </div>

              {/* Multiple Choice (Recognition / Recall / Listening / Contextual) */}
              {current.options && (
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {current.options.map((opt) => {
                    const isPicked = selectedId === opt.id;
                    const isAnswer = opt.id === current.correctOptionId;
                    let cls =
                      'border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-subtle)] text-[var(--ink)]';
                    if (answered && isAnswer) {
                      cls = 'border-[var(--sage)] bg-[var(--sage)]/15 text-[var(--ink)]';
                    } else if (answered && isPicked && !isAnswer) {
                      cls = 'border-[var(--danger)] bg-[var(--danger)]/10 text-[var(--ink)]';
                    }
                    const isArabicOpt = current.type === 'recall' || current.type === 'contextual';
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={answered}
                        onClick={() => handleOptionPick(opt.id)}
                        className={`rounded-2xl border p-4 text-center transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <span
                          dir={isArabicOpt ? 'rtl' : undefined}
                          className={`block font-semibold ${isArabicOpt ? 'font-arabic text-xl' : 'text-sm'}`}
                        >
                          {opt.text}
                        </span>
                        {opt.subtext && (
                          <span className="block text-[11px] text-[var(--ink-muted)] mt-0.5 font-mono-data">
                            {opt.subtext}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Spelling Input */}
              {current.type === 'spelling' && (
                <form onSubmit={handleSpellingSubmit} className="space-y-3">
                  <Input
                    dir="rtl"
                    value={typedAnswer}
                    onChange={(e) => setTypedAnswer(e.target.value)}
                    disabled={answered}
                    placeholder={isAr ? 'اكتب الكلمة هنا…' : 'Type the Arabic word…'}
                    className="font-arabic text-2xl text-center py-3"
                    autoFocus
                  />
                  {!answered && (
                    <div className="flex justify-center">
                      <Button type="submit" variant="primary" disabled={!typedAnswer.trim()}>
                        {isAr ? 'تحقّق' : 'Check answer'}
                      </Button>
                    </div>
                  )}
                </form>
              )}

              {/* Sentence Construction */}
              {current.type === 'sentence-construction' && (
                <div className="space-y-4">
                  <div
                    dir="rtl"
                    className="min-h-14 rounded-2xl border-2 border-dashed border-[var(--border)] p-3 flex flex-wrap gap-2 justify-center items-center"
                  >
                    {selectedOrder.length === 0 ? (
                      <span className="text-xs text-[var(--ink-muted)]">
                        {isAr ? 'اختر الكلمات بالترتيب الصحيح' : 'Tap words below in natural Arabic order'}
                      </span>
                    ) : (
                      selectedOrder.map((w, idx) => (
                        <button
                          key={`${w}-${idx}`}
                          type="button"
                          disabled={answered}
                          onClick={() =>
                            setSelectedOrder((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="px-3 py-1.5 rounded-xl bg-[var(--sky)]/15 border border-[var(--sky)]/40 font-arabic text-lg text-[var(--ink)] cursor-pointer"
                        >
                          {w}
                        </button>
                      ))
                    )}
                  </div>
                  <div dir="rtl" className="flex flex-wrap gap-2 justify-center">
                    {remainingScrambled.map((w, idx) => (
                      <button
                        key={`${w}-${idx}`}
                        type="button"
                        disabled={answered}
                        onClick={() => setSelectedOrder((prev) => [...prev, w])}
                        className="px-3 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-subtle)] font-arabic text-lg text-[var(--ink)] cursor-pointer"
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                  {!answered && (
                    <div className="flex justify-center gap-2">
                      <Button type="button" variant="ghost" size="sm" onClick={() => setSelectedOrder([])}>
                        {isAr ? 'مسح' : 'Clear'}
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        disabled={selectedOrder.length === 0}
                        onClick={handleOrderCheck}
                      >
                        {isAr ? 'تحقّق' : 'Check order'}
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {/* Feedback & Next */}
              {answered && (
                <div className="space-y-3">
                  <Alert tone={isCorrect ? 'ok' : 'bad'}>
                    <div className="flex items-start gap-2">
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      )}
                      <div className="text-sm space-y-1">
                        <p className="font-semibold">
                          {isCorrect
                            ? isAr ? 'إجابة صحيحة!' : 'Correct!'
                            : isAr ? 'ليست مطابقة تماماً' : 'Not quite right'}
                        </p>
                        <p>{getLocalizedValue(current.explanation, uiLang)}</p>
                        {diacriticWarning && (
                          <Badge tone="warn">
                            {isAr
                              ? 'تلميح: الكلمة صحيحة مع اختلاف طفيف في التشكيل.'
                              : 'Accepted without matching vowel marks — review the vocalized form above.'}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </Alert>
                  <div className="flex justify-end">
                    <Button type="button" variant="primary" onClick={handleNext}>
                      {index + 1 >= activities.length
                        ? isAr ? 'عرض النتيجة' : 'See summary'
                        : isAr ? 'التالي' : 'Next'}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </Glass>
      </div>
    </div>
  );
};
