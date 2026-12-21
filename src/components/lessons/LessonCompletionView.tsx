import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { resolveLocalizedText } from '../../config/i18n';
import { MISTAKE_CATEGORY_LABELS, SKILL_LABELS } from '../../lib/lessons/analytics';
import type { LearningRecommendation } from '../../lib/lessons/recommendations';
import { formatStudyDuration } from '../../lib/lessons/timer';
import type { CompleteLessonResult } from '../../stores/useAppStore';
import type {
  Exercise,
  LearningSkill,
  Lesson,
  MistakeCategory,
  RouteId,
  UILanguage,
  VocabItem,
} from '../../types';

interface LessonCompletionViewProps {
  lesson: Lesson;
  uiLang: UILanguage;
  completion: CompleteLessonResult;
  score: number;
  correctCount: number;
  incorrectCount: number;
  timeSpentSeconds: number;
  lessonVocab: VocabItem[];
  savedVocabIds: Set<string>;
  skillsPracticed: { skill: LearningSkill; attempts: number; correct: number; accuracy: number }[];
  mistakeExercises: Exercise[];
  mistakeCategories: MistakeCategory[];
  recommendations: LearningRecommendation[];
  onSaveVocab: (item: VocabItem) => void;
  onRestart: () => void;
  onNavigate: (
    route: RouteId,
    params?: { lessonId?: string; readingId?: string; listeningId?: string; conversationId?: string }
  ) => void;
}

export const LessonCompletionView: React.FC<LessonCompletionViewProps> = ({
  lesson,
  uiLang,
  completion,
  score,
  correctCount,
  incorrectCount,
  timeSpentSeconds,
  lessonVocab,
  savedVocabIds,
  skillsPracticed,
  mistakeExercises,
  mistakeCategories,
  recommendations,
  onSaveVocab,
  onRestart,
  onNavigate,
}) => {
  const isAr = uiLang === 'ar';
  const lessonTitle = resolveLocalizedText(lesson.title, uiLang);
  const needsReview = completion.needsReview;

  const xpNote = completion.duplicatePrevented
    ? isAr
      ? 'تم تسجيل هذه المحاولة مسبقاً — لم تُضف نقاط مكررة.'
      : uiLang === 'fr'
        ? 'Tentative déjà enregistrée — aucun XP dupliqué ajouté.'
        : uiLang === 'es'
          ? 'Intento ya registrado — no se duplicó el XP.'
          : 'Already recorded for this attempt — 0 duplicate XP added.'
    : completion.isFirstCompletion
      ? isAr
        ? 'مكافأة الإكمال الأول للدرس.'
        : 'First-time completion reward.'
      : completion.isRestartImprovement
        ? isAr
          ? `مكافأة تحسّن عن أفضل نتيجة سابقة (${completion.previousBestScore}%).`
          : `Improvement bonus over previous best (${completion.previousBestScore}%).`
        : isAr
          ? 'لم يتجاوز الإرسال أفضل نتيجة سابقة — 0 نقطة إضافية.'
          : 'Review complete (did not beat previous best score — 0 extra XP).';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header Summary Card */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            {needsReview ? (
              <AlertCircle className="w-9 h-9 text-[var(--warning)] shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-9 h-9 text-[var(--sage)] shrink-0 mt-0.5" />
            )}
            <div>
              <p className="text-xs font-medium text-[var(--ink-muted)]">
                {needsReview
                  ? isAr ? 'مكتمل — يُنصح بالمراجعة' : 'Completed · Needs review'
                  : isAr ? 'تم إكمال الدرس بنجاح' : 'Lesson completed'}
                {' · '}
                {lesson.level}
              </p>
              <h1 className="font-display text-2xl font-bold text-[var(--ink)] mt-0.5">
                {lessonTitle}
              </h1>
              <p className="text-sm text-[var(--ink-secondary)] mt-1 max-w-xl leading-relaxed">
                {resolveLocalizedText(lesson.summary, uiLang)}
              </p>
            </div>
          </div>
        </div>

        {/* Core Metrics Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 border-t border-[var(--border)]">
          <div>
            <p className="text-xs text-[var(--ink-muted)]">{isAr ? 'النتيجة' : 'Score'}</p>
            <p className="font-mono-data text-2xl font-bold text-[var(--ink)] mt-0.5">{score}%</p>
            <p className="text-[11px] text-[var(--ink-muted)]">
              {isAr ? `الأفضل: ${completion.bestScore}%` : `Best: ${completion.bestScore}%`}
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--ink-muted)]">{isAr ? 'الإجابات' : 'Answers'}</p>
            <p className="font-mono-data text-2xl font-bold text-[var(--ink)] mt-0.5">
              <span className="text-[var(--sage)]">{correctCount}</span>
              <span className="text-[var(--ink-muted)] text-lg mx-1">/</span>
              <span className={incorrectCount > 0 ? 'text-[var(--danger)]' : 'text-[var(--ink-muted)]'}>
                {incorrectCount}
              </span>
            </p>
            <p className="text-[11px] text-[var(--ink-muted)]">
              {isAr ? 'صحيح / خطأ' : 'Correct / incorrect'}
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--ink-muted)]">{isAr ? 'الوقت الفعلي' : 'Active time'}</p>
            <p className="font-mono-data text-2xl font-bold text-[var(--ink)] mt-0.5 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[var(--ink-muted)]" />
              {formatStudyDuration(timeSpentSeconds, isAr)}
            </p>
            <p className="text-[11px] text-[var(--ink-muted)]">
              {isAr ? 'دون وقت الخمول' : 'Excludes idle tabs'}
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--ink-muted)]">{isAr ? 'النقاط المكتسبة' : 'XP earned'}</p>
            <p className="font-mono-data text-2xl font-bold text-[var(--sage)] mt-0.5 flex items-center gap-1">
              <Sparkles className="w-4 h-4" />
              +{completion.xpAwarded}
            </p>
            <p className="text-[11px] text-[var(--ink-muted)] leading-snug">{xpNote}</p>
          </div>
        </div>

        {/* Primary Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border)]">
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('path')}
              className="px-4 py-2.5 rounded-lg border border-[var(--border-strong)] text-sm font-medium text-[var(--ink)] hover:bg-[var(--surface-subtle)] cursor-pointer"
            >
              {isAr ? 'العودة إلى المسار' : 'Back to Path'}
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[var(--border)] text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:bg-[var(--surface-subtle)] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{isAr ? 'إعادة الدرس للتدرّب' : 'Restart lesson'}</span>
            </button>
          </div>

          {lesson.nextLessonId && (
            <button
              type="button"
              onClick={() => onNavigate('lesson', { lessonId: lesson.nextLessonId })}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-lg bg-[var(--accent)] text-white text-sm font-semibold hover:bg-[var(--accent-hover)] cursor-pointer"
            >
              <span>{isAr ? 'الدرس التالي' : uiLang === 'fr' ? 'Leçon suivante' : uiLang === 'es' ? 'Siguiente lección' : 'Continue to next lesson'}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          )}
        </div>
      </div>

      {/* Skills Practiced + Mistakes Worth Reviewing */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-[var(--ink)]">
            {isAr ? 'المهارات التي تدرّبت عليها' : 'Skills practiced'}
          </h2>
          {skillsPracticed.length === 0 ? (
            <p className="text-xs text-[var(--ink-muted)]">
              {isAr ? 'لم يتم تسجيل تمارين في هذه المحاولة.' : 'No graded exercise attempts recorded in this run.'}
            </p>
          ) : (
            <div className="space-y-2.5">
              {skillsPracticed.map((s) => (
                <div key={s.skill} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[var(--ink)]">
                      {SKILL_LABELS[s.skill][uiLang] || SKILL_LABELS[s.skill].en}
                    </span>
                    <span className="font-mono-data text-[var(--ink-muted)]">
                      {s.correct}/{s.attempts} ({s.accuracy}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[var(--surface-subtle)] overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        s.accuracy >= 80 ? 'bg-[var(--sage)]' : s.accuracy >= 60 ? 'bg-[var(--warning)]' : 'bg-[var(--danger)]'
                      }`}
                      style={{ width: `${Math.max(4, s.accuracy)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-[var(--ink)]">
            {isAr ? 'نقاط تستحق المراجعة' : 'Mistakes worth reviewing'}
          </h2>
          {mistakeExercises.length === 0 ? (
            <p className="text-xs text-[var(--sage)]">
              {isAr
                ? 'أحسنت! أجبت عن جميع التمارين بشكل صحيح في هذه المحاولة.'
                : 'Clean run — no missed exercises recorded in this attempt.'}
            </p>
          ) : (
            <div className="space-y-2.5">
              {mistakeCategories.length > 0 && (
                <p className="text-xs text-[var(--ink-muted)]">
                  {isAr ? 'الأنماط الأبرز: ' : 'Patterns: '}
                  {mistakeCategories
                    .map((c) => MISTAKE_CATEGORY_LABELS[c][uiLang] || MISTAKE_CATEGORY_LABELS[c].en)
                    .join(' · ')}
                </p>
              )}
              <ul className="space-y-2">
                {mistakeExercises.slice(0, 4).map((ex) => (
                  <li
                    key={ex.id}
                    className="text-xs text-[var(--ink-secondary)] rounded-lg bg-[var(--surface-subtle)] px-3 py-2"
                  >
                    <span className="font-medium text-[var(--ink)] block">
                      {resolveLocalizedText(ex.prompt, uiLang)}
                    </span>
                    {ex.targetText && (
                      <span className="font-arabic text-sm text-[var(--ink-secondary)] mt-0.5 block" dir="rtl">
                        {ex.targetText}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Vocabulary Introduced */}
      {lessonVocab.length > 0 && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[var(--ink)]">
              {isAr ? 'مفردات الدرس' : 'Vocabulary covered'}
            </h2>
            <span className="text-xs text-[var(--ink-muted)]">
              {isAr ? `${lessonVocab.length} كلمات` : `${lessonVocab.length} words`}
            </span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {lessonVocab.map((v) => {
              const isSaved = savedVocabIds.has(v.id);
              return (
                <div
                  key={v.id}
                  className="rounded-lg border border-[var(--border)] bg-[var(--canvas)] px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="font-arabic text-base font-semibold text-[var(--ink)]" dir="rtl">
                      {v.word}
                    </p>
                    <p className="text-xs text-[var(--ink-secondary)] truncate">{v.translation}</p>
                  </div>
                  <button
                    type="button"
                    disabled={isSaved}
                    onClick={() => onSaveVocab(v)}
                    aria-label={isSaved ? 'Saved' : `Save ${v.word}`}
                    className="p-1.5 rounded-lg border border-[var(--border)] text-[var(--ink-secondary)] hover:text-[var(--ink)] disabled:text-[var(--sage)] cursor-pointer disabled:cursor-default shrink-0"
                  >
                    {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recommended Next Actions */}
      {recommendations.length > 0 && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-[var(--ink)]">
            {isAr ? 'الخطوات المقترحة التالية' : 'Recommended next steps'}
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {recommendations.map((rec) => (
              <div
                key={rec.id}
                className="rounded-lg border border-[var(--border)] bg-[var(--canvas)] p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-semibold text-[var(--ink)]">{rec.title}</p>
                  <p className="text-xs text-[var(--ink-secondary)] mt-1 leading-relaxed">{rec.reason}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (rec.kind === 'retry-mistakes' && rec.params?.lessonId === lesson.id) {
                      onRestart();
                    } else {
                      onNavigate(rec.route, rec.params);
                    }
                  }}
                  className="self-start inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer"
                >
                  <span>{rec.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
