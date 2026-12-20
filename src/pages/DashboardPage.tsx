import React, { useMemo } from 'react';
import { ArrowRight, BookOpen, Flame, Headphones, MessageSquare, RotateCw } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { getLessonsForDirection, getUnitsForDirection } from '../data';
import { isWordDueForReview } from '../lib/spaced-repetition/sm2';
import { formatLocalDate } from '../lib/utilities/tokenize';
import { useAppStore } from '../stores/useAppStore';
import { SceneIllustration } from '../components/illustrations/Illustrations';

export const DashboardPage: React.FC = () => {
  const profile = useAppStore((s) => s.profile);
  const lessonProgress = useAppStore((s) => s.lessonProgress);
  const vocabulary = useAppStore((s) => s.vocabulary);
  const activityLogs = useAppStore((s) => s.activityLogs);
  const navigate = useAppStore((s) => s.navigate);

  const uiLang = profile?.nativeLanguage ?? 'en';
  const direction = profile?.learningDirection ?? 'en-to-ar';
  const isAr = uiLang === 'ar';

  const lessons = useMemo(() => getLessonsForDirection(direction), [direction]);
  const units = useMemo(() => getUnitsForDirection(direction), [direction]);

  const completedCount = lessons.filter((l) => lessonProgress[l.id]?.completed).length;
  const nextLesson = lessons.find((l) => !lessonProgress[l.id]?.completed) ?? lessons[0];
  const progressPct = lessons.length ? Math.round((completedCount / lessons.length) * 100) : 0;

  const dirVocab = vocabulary.filter((v) => v.direction === direction);
  const dueWords = dirVocab.filter((v) => isWordDueForReview(v));

  const todayStr = formatLocalDate();
  const minutesToday = activityLogs
    .filter((l) => l.date === todayStr)
    .reduce((sum, l) => sum + (l.minutesSpent || 0), 0);
  const dailyGoal = profile?.dailyGoalMinutes ?? 15;
  const goalPct = Math.min(100, Math.round((minutesToday / dailyGoal) * 100));

  const weeklyChartData = useMemo(() => {
    const out: { day: string; minutes: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = formatLocalDate(d);
      const label = d.toLocaleDateString(isAr ? 'ar' : 'en', { weekday: 'short' });
      const total = activityLogs
        .filter((l) => l.date === key)
        .reduce((acc, l) => acc + (l.minutesSpent || 0), 0);
      out.push({ day: label, minutes: total });
    }
    return out;
  }, [activityLogs, isAr]);

  const recentLogs = activityLogs.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Header Greeting */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[var(--ink-muted)]">
            {direction === 'en-to-ar'
              ? `Arabic (MSA) · Level ${profile?.currentLevel ?? 'A0'} · ${progressPct}% of curriculum`
              : `اللغة الإنجليزية · المستوى ${profile?.currentLevel ?? 'A0'} · ${progressPct}% من المنهج`}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink)]">
            {isAr
              ? `أهلاً بك، ${profile?.name || 'متعلم'}`
              : `Welcome back, ${profile?.name || 'Learner'}`}
          </h1>
        </div>

        {dueWords.length > 0 && (
          <button
            type="button"
            onClick={() => navigate('review')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-medium text-[var(--ink)] hover:bg-[var(--surface-subtle)] cursor-pointer"
          >
            <RotateCw className="w-4 h-4 text-[var(--accent)]" />
            <span className="tabular-nums">
              {isAr ? `مراجعة ${dueWords.length} كلمات` : `Review ${dueWords.length} due`}
            </span>
          </button>
        )}
      </div>

      {/* Primary Focal Anchor: Next Recommended Lesson */}
      {nextLesson && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4 min-w-0">
            <SceneIllustration scene={nextLesson.illustrationKey} className="w-16 h-16 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-medium text-[var(--accent)]">
                {completedCount === 0
                  ? isAr ? 'الدرس الأول المقترح' : 'Recommended first lesson'
                  : isAr ? 'متابعة المسار التعليمي' : 'Next in your path'}
                {' · '}
                {nextLesson.level}
                {' · '}
                {nextLesson.durationMinutes} {isAr ? 'دقيقة' : 'min'}
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-[var(--ink)]">
                {isAr ? nextLesson.title.ar : nextLesson.title.en}
              </h2>
              <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                {isAr ? nextLesson.subtitle.ar : nextLesson.subtitle.en}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('lesson', { lessonId: nextLesson.id })}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[var(--accent)] text-white text-sm font-semibold hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{completedCount === 0 ? (isAr ? 'ابدأ الدرس' : 'Start Lesson') : (isAr ? 'متابعة الدرس' : 'Continue Lesson')}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>
      )}

      {/* Real Local Metrics Row (4-col strip, tabular numerals, zero fake numbers) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-xs text-[var(--ink-muted)]">{isAr ? 'الهدف اليومي' : 'Daily goal'}</p>
          <p className="mt-2 font-mono-data text-2xl font-semibold text-[var(--ink)]">
            {minutesToday} <span className="text-sm font-normal text-[var(--ink-muted)]">/ {dailyGoal}m</span>
          </p>
          <div className="mt-3 h-1.5 w-full rounded-full bg-[var(--surface-subtle)] overflow-hidden">
            <div className="h-full bg-[var(--sage)] transition-all" style={{ width: `${goalPct}%` }} />
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-xs text-[var(--ink-muted)] flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>{isAr ? 'الاستمرارية' : 'Streak'}</span>
          </p>
          <p className="mt-2 font-mono-data text-2xl font-semibold text-[var(--ink)]">
            {profile?.streakDays ?? 0} <span className="text-sm font-normal text-[var(--ink-muted)]">{isAr ? 'يوم' : 'days'}</span>
          </p>
          <p className="mt-2 text-xs text-[var(--ink-muted)] tabular-nums">
            {isAr ? `الأطول: ${profile?.longestStreak ?? 0}` : `Best: ${profile?.longestStreak ?? 0}`}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-xs text-[var(--ink-muted)]">{isAr ? 'الدروس المكتملة' : 'Lessons completed'}</p>
          <p className="mt-2 font-mono-data text-2xl font-semibold text-[var(--ink)]">
            {completedCount} <span className="text-sm font-normal text-[var(--ink-muted)]">/ {lessons.length}</span>
          </p>
          <p className="mt-2 text-xs text-[var(--ink-muted)] tabular-nums">{units.length} {isAr ? 'وحدات' : 'units'}</p>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-xs text-[var(--ink-muted)]">{isAr ? 'المفردات المحفوظة' : 'Saved vocabulary'}</p>
          <p className="mt-2 font-mono-data text-2xl font-semibold text-[var(--ink)]">{dirVocab.length}</p>
          <p className="mt-2 text-xs text-[var(--ink-muted)] tabular-nums">
            {isAr ? `${dueWords.length} للمراجعة اليوم` : `${dueWords.length} due today`}
          </p>
        </div>
      </div>

      {/* Weekly Activity + Quick Practice */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="font-display text-base font-semibold text-[var(--ink)]">
              {isAr ? 'نشاط آخر 7 أيام (دقائق)' : 'Last 7 days (minutes studied)'}
            </h2>
            <span className="text-xs font-mono-data text-[var(--ink-muted)]">
              {profile?.xp ?? 0} XP
            </span>
          </div>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyChartData}>
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'var(--ink-muted)' }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: 'var(--surface-subtle)' }}
                  contentStyle={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="minutes" fill="var(--sky)" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 flex flex-col">
          <h2 className="font-display text-base font-semibold text-[var(--ink)] mb-4">
            {isAr ? 'مركز التدريب السريع' : 'Practice hubs'}
          </h2>
          <div className="grid gap-2.5">
            {[
              { id: 'reading' as const, icon: BookOpen, label: isAr ? 'مركز القراءة' : 'Reading Center', sub: isAr ? 'نصوص مع ترجمة فورية لكل كلمة' : 'Passages with clickable words' },
              { id: 'listening' as const, icon: Headphones, label: isAr ? 'مركز الاستماع' : 'Listening Center', sub: isAr ? 'حوارات بتحكم في السرعة' : 'Dialogues with slow playback' },
              { id: 'conversations' as const, icon: MessageSquare, label: isAr ? 'المحادثات الواقعية' : 'Role-Play Conversations', sub: isAr ? 'مواقف يومية موجّهة وحرّة' : 'Guided & free dialogue practice' },
            ].map((hub) => {
              const Icon = hub.icon;
              return (
                <button
                  key={hub.id}
                  type="button"
                  onClick={() => navigate(hub.id)}
                  className="flex items-center gap-3.5 p-3.5 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-subtle)] text-start transition-colors cursor-pointer"
                >
                  <Icon className="w-4.5 h-4.5 text-[var(--sage)] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--ink)]">{hub.label}</p>
                    <p className="text-xs text-[var(--ink-muted)] truncate">{hub.sub}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <h2 className="font-display text-base font-semibold text-[var(--ink)] mb-3">
          {isAr ? 'النشاط الأخير' : 'Recent activity'}
        </h2>
        {recentLogs.length === 0 ? (
          <p className="text-sm text-[var(--ink-muted)]">
            {isAr
              ? 'لا يوجد نشاط مسجّل بعد. ابدأ أول درس لتظهر إنجازاتك هنا.'
              : 'No study activity recorded yet. Complete your first lesson to see your real progress log here.'}
          </p>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {recentLogs.map((log, i) => (
              <div key={log.id ?? i} className="py-3 flex items-center justify-between gap-4 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-[var(--ink)] truncate">{log.title}</p>
                  <p className="text-xs text-[var(--ink-muted)]">
                    {log.kind} · {log.date} · {log.minutesSpent} {isAr ? 'د' : 'min'}
                  </p>
                </div>
                <span className="font-mono-data text-xs font-semibold text-[var(--sage)] shrink-0">
                  +{log.xpEarned} XP
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
