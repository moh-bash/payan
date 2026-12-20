import React from 'react';
import { Bookmark, BookmarkCheck, CheckCircle2, Play } from 'lucide-react';
import { getLessonById, getUnitsForDirection } from '../data';
import { useAppStore } from '../stores/useAppStore';
import { SceneIllustration } from '../components/illustrations/Illustrations';

export const LearningPathPage: React.FC = () => {
  const profile = useAppStore((s) => s.profile);
  const lessonProgress = useAppStore((s) => s.lessonProgress);
  const bookmarks = useAppStore((s) => s.bookmarks);
  const toggleBookmark = useAppStore((s) => s.toggleBookmark);
  const navigate = useAppStore((s) => s.navigate);

  const uiLang = profile?.nativeLanguage ?? 'en';
  const direction = profile?.learningDirection ?? 'en-to-ar';
  const isAr = uiLang === 'ar';
  const units = getUnitsForDirection(direction);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--ink-muted)]">
            {direction === 'en-to-ar'
              ? 'Arabic (MSA) Structured Curriculum'
              : 'المنهج المنظم للغة الإنجليزية'}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink)]">
            {isAr ? 'المسار التعليمي' : 'Learning Path'}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('placement')}
          className="px-4 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-subtle)] cursor-pointer"
        >
          {isAr ? 'إعادة اختبار تحديد المستوى' : 'Take Placement Check'}
        </button>
      </div>

      <div className="space-y-6">
        {units.map((unit) => {
          const unitLessons = unit.lessonIds
            .map((id) => getLessonById(id))
            .filter((l): l is NonNullable<typeof l> => Boolean(l));
          const doneCount = unitLessons.filter((l) => lessonProgress[l.id]?.completed).length;

          return (
            <section
              key={unit.id}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6"
            >
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-[var(--border)]">
                <div className="flex items-start gap-4">
                  <SceneIllustration scene={unit.illustrationKey} className="w-14 h-14 shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-[var(--ink-muted)]">
                      {isAr ? unit.stageTitle.ar : unit.stageTitle.en} · {unit.level}
                    </p>
                    <h2 className="mt-0.5 font-display text-lg font-bold text-[var(--ink)]">
                      {isAr ? unit.title.ar : unit.title.en}
                    </h2>
                    <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                      {isAr ? unit.description.ar : unit.description.en}
                    </p>
                  </div>
                </div>
                <span className="font-mono-data text-xs font-medium text-[var(--ink-muted)] shrink-0">
                  {doneCount} / {unitLessons.length}
                </span>
              </div>

              <div className="mt-4 divide-y divide-[var(--border)]">
                {unitLessons.map((lesson) => {
                  const prog = lessonProgress[lesson.id];
                  const bookmarked = bookmarks.some((b) => b.id === `lesson:${lesson.id}`);
                  return (
                    <div
                      key={lesson.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          {prog?.completed && (
                            <CheckCircle2 className="w-4 h-4 text-[var(--sage)] shrink-0" />
                          )}
                          <h3 className="text-base font-semibold text-[var(--ink)]">
                            {isAr ? lesson.title.ar : lesson.title.en}
                          </h3>
                        </div>
                        <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                          {isAr ? lesson.subtitle.ar : lesson.subtitle.en}
                        </p>
                        <p className="mt-1 text-xs text-[var(--ink-muted)] tabular-nums">
                          {lesson.durationMinutes} {isAr ? 'دقيقة' : 'min'} · +{lesson.xpReward} XP
                          {prog?.bestScore !== undefined ? ` · ${isAr ? 'أفضل نتيجة' : 'Best'}: ${prog.bestScore}%` : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleBookmark('lesson', lesson.id, isAr ? lesson.title.ar : lesson.title.en)}
                          aria-label="Bookmark lesson"
                          className="p-2 rounded-lg border border-[var(--border)] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                        >
                          {bookmarked ? (
                            <BookmarkCheck className="w-4 h-4 text-[var(--sage)]" />
                          ) : (
                            <Bookmark className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate('lesson', { lessonId: lesson.id })}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--brand)] text-[var(--brand-ink)] text-xs font-medium hover:bg-[var(--brand-hover)] cursor-pointer whitespace-nowrap"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>
                            {prog?.completed
                              ? isAr ? 'مراجعة' : 'Review'
                              : isAr ? 'ابدأ' : 'Start'}
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
