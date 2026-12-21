import React from 'react';
import { Badge, Button, List, ListItem, PageHead, Panel, Pill, Progress } from '@insiyab/react';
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
    <div className="space-y-6">
      <PageHead
        eyebrow={
          direction === 'en-to-ar'
            ? 'Arabic (MSA) Structured Curriculum'
            : 'المنهج المنظم للغة الإنجليزية'
        }
        title={isAr ? 'المسار التعليمي' : 'Learning Path'}
        actions={
          <Button type="button" variant="secondary" size="sm" onClick={() => navigate('placement')}>
            {isAr ? 'إعادة اختبار تحديد المستوى' : 'Take Placement Check'}
          </Button>
        }
      />

      <div className="space-y-6">
        {units.map((unit) => {
          const unitLessons = unit.lessonIds
            .map((id) => getLessonById(id))
            .filter((l): l is NonNullable<typeof l> => Boolean(l));
          const doneCount = unitLessons.filter((l) => lessonProgress[l.id]?.completed).length;
          const pct = unitLessons.length ? Math.round((doneCount / unitLessons.length) * 100) : 0;

          return (
            <Panel
              key={unit.id}
              flush
              title={
                <div className="flex items-start gap-4">
                  <SceneIllustration scene={unit.illustrationKey} className="w-13 h-13 shrink-0" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <Badge tone="brand">{unit.level}</Badge>
                      <span className="text-xs font-medium text-[var(--ink-muted)]">
                        {isAr ? unit.stageTitle.ar : unit.stageTitle.en}
                      </span>
                    </div>
                    <h2 className="font-display text-lg font-bold text-[var(--ink)]">
                      {isAr ? unit.title.ar : unit.title.en}
                    </h2>
                    <p className="mt-0.5 text-sm font-normal text-[var(--ink-secondary)]">
                      {isAr ? unit.description.ar : unit.description.en}
                    </p>
                  </div>
                </div>
              }
              actions={
                <div className="text-end shrink-0 min-w-[84px]">
                  <Pill tone={doneCount === unitLessons.length && unitLessons.length > 0 ? 'ok' : 'mute'}>
                    {doneCount} / {unitLessons.length}
                  </Pill>
                  <Progress value={pct} size="sm" tone={pct === 100 ? 'ok' : undefined} className="mt-2" />
                </div>
              }
            >
              <List>
                {unitLessons.map((lesson) => {
                  const prog = lessonProgress[lesson.id];
                  const bookmarked = bookmarks.some((b) => b.id === `lesson:${lesson.id}`);
                  return (
                    <ListItem
                      key={lesson.id}
                      start={
                        prog?.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-[var(--sage)] shrink-0" />
                        ) : undefined
                      }
                      title={isAr ? lesson.title.ar : lesson.title.en}
                      desc={
                        <>
                          <span className="block">{isAr ? lesson.subtitle.ar : lesson.subtitle.en}</span>
                          <span className="block mt-0.5 tabular-nums text-[var(--ink-muted)]">
                            {lesson.durationMinutes} {isAr ? 'دقيقة' : 'min'} · +{lesson.xpReward} XP
                            {prog?.bestScore !== undefined ? ` · ${isAr ? 'أفضل نتيجة' : 'Best'}: ${prog.bestScore}%` : ''}
                          </span>
                        </>
                      }
                      end={
                        <div className="flex items-center gap-2 shrink-0">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            iconOnly
                            onClick={() => toggleBookmark('lesson', lesson.id, isAr ? lesson.title.ar : lesson.title.en)}
                            aria-label="Bookmark lesson"
                          >
                            {bookmarked ? (
                              <BookmarkCheck className="w-4 h-4 text-[var(--sage)]" />
                            ) : (
                              <Bookmark className="w-4 h-4" />
                            )}
                          </Button>
                          <Button
                            type="button"
                            variant={prog?.completed ? 'secondary' : 'primary'}
                            size="sm"
                            onClick={() => navigate('lesson', { lessonId: lesson.id })}
                            className="whitespace-nowrap"
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>
                              {prog?.completed
                                ? isAr ? 'مراجعة' : 'Review'
                                : isAr ? 'ابدأ' : 'Start'}
                            </span>
                          </Button>
                        </div>
                      }
                    />
                  );
                })}
              </List>
            </Panel>
          );
        })}
      </div>
    </div>
  );
};
