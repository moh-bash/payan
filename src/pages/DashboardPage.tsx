import React, { useMemo } from 'react';
import { Badge, Button, List, ListItem, PageHead, Panel, Progress, Stat } from '@insiyab/react';
import { ArrowRight, BookOpen, Flame, GraduationCap, Headphones, MessageSquare, RotateCw, Target } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { getInterfaceLocale, resolveLocalizedText, UI_COPY } from '../config/i18n';
import { getArabicLessons, getArabicUnits } from '../data';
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
  const isAr = uiLang === 'ar';
  const copy = UI_COPY[uiLang];
  const locale = getInterfaceLocale(uiLang);

  const lessons = useMemo(() => getArabicLessons(), []);
  const units = useMemo(() => getArabicUnits(), []);

  const completedCount = lessons.filter((l) => lessonProgress[l.id]?.completed).length;
  const nextLesson = lessons.find((l) => !lessonProgress[l.id]?.completed) ?? lessons[0];
  const progressPct = lessons.length ? Math.round((completedCount / lessons.length) * 100) : 0;

  const dueWords = vocabulary.filter((v) => isWordDueForReview(v));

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
      const label = d.toLocaleDateString(locale, { weekday: 'short' });
      const total = activityLogs
        .filter((l) => l.date === key)
        .reduce((acc, l) => acc + (l.minutesSpent || 0), 0);
      out.push({ day: label, minutes: total });
    }
    return out;
  }, [activityLogs, locale]);

  const recentLogs = activityLogs.slice(0, 5);

  const welcomeTitle =
    uiLang === 'ar'
      ? `أهلاً بك، ${profile?.name || 'متعلم'}`
      : uiLang === 'fr'
        ? `Bon retour, ${profile?.name || 'Apprenant'}`
        : uiLang === 'es'
          ? `Hola de nuevo, ${profile?.name || 'Estudiante'}`
          : `Welcome back, ${profile?.name || 'Learner'}`;

  return (
    <div className="space-y-6">
      <PageHead
        eyebrow={`${copy.targetLabel} · ${copy.common.level} ${profile?.currentLevel ?? 'A0'} · ${progressPct}%`}
        title={welcomeTitle}
        actions={
          dueWords.length > 0 ? (
            <Button type="button" variant="secondary" size="sm" onClick={() => navigate('review')}>
              <RotateCw className="w-4 h-4 text-[var(--accent)]" />
              <span className="tabular-nums">
                {isAr
                  ? `مراجعة ${dueWords.length} كلمات`
                  : uiLang === 'fr'
                    ? `Réviser ${dueWords.length}`
                    : uiLang === 'es'
                      ? `Repasar ${dueWords.length}`
                      : `Review ${dueWords.length} due`}
              </span>
            </Button>
          ) : undefined
        }
      />

      {/* Primary Focal Anchor: Next Recommended Lesson */}
      {nextLesson && (
        <Panel>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4 min-w-0">
              <SceneIllustration scene={nextLesson.illustrationKey} className="w-16 h-16 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--accent)]">
                  {completedCount === 0
                    ? isAr ? 'الدرس الأول المقترح' : uiLang === 'fr' ? 'Première leçon recommandée' : uiLang === 'es' ? 'Primera lección recomendada' : 'Recommended first lesson'
                    : isAr ? 'متابعة المسار التعليمي' : uiLang === 'fr' ? 'Leçon suivante' : uiLang === 'es' ? 'Siguiente lección' : 'Next in your path'}
                  {' · '}
                  {nextLesson.level}
                  {' · '}
                  {nextLesson.durationMinutes} {copy.common.minutes}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-[var(--ink)]">
                  {resolveLocalizedText(nextLesson.title, uiLang)}
                </h2>
                <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                  {resolveLocalizedText(nextLesson.subtitle, uiLang)}
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="primary"
              size="lg"
              lift
              onClick={() => navigate('lesson', { lessonId: nextLesson.id })}
              className="whitespace-nowrap shrink-0"
            >
              <span>{completedCount === 0 ? copy.common.startLearning : copy.common.continueLearning}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Button>
          </div>
        </Panel>
      )}

      {/* Real Local Metrics Row using Insiyab Stat */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat
          label={isAr ? 'الهدف اليومي' : uiLang === 'fr' ? 'Objectif du jour' : uiLang === 'es' ? 'Meta diaria' : 'Daily goal'}
          value={`${minutesToday} / ${dailyGoal}m`}
          icon={<Target className="w-4 h-4" />}
          tone={goalPct >= 100 ? 'ok' : minutesToday > 0 ? 'info' : 'mute'}
          hint={<Progress value={goalPct} size="sm" tone={goalPct >= 100 ? 'ok' : undefined} className="mt-2" />}
        />

        <Stat
          label={isAr ? 'الاستمرارية' : uiLang === 'fr' ? 'Série' : uiLang === 'es' ? 'Racha' : 'Streak'}
          value={`${profile?.streakDays ?? 0} ${isAr ? 'يوم' : uiLang === 'fr' ? 'j' : uiLang === 'es' ? 'd' : 'days'}`}
          icon={<Flame className="w-4 h-4" />}
          tone={(profile?.streakDays ?? 0) > 0 ? 'warn' : 'zero'}
          hint={isAr ? `الأطول: ${profile?.longestStreak ?? 0}` : `Best: ${profile?.longestStreak ?? 0}`}
        />

        <Stat
          label={isAr ? 'الدروس المكتملة' : uiLang === 'fr' ? 'Leçons terminées' : uiLang === 'es' ? 'Lecciones' : 'Lessons completed'}
          value={`${completedCount} / ${lessons.length}`}
          icon={<GraduationCap className="w-4 h-4" />}
          tone={completedCount > 0 ? 'ok' : 'mute'}
          hint={`${units.length} ${isAr ? 'وحدات' : uiLang === 'fr' ? 'unités' : uiLang === 'es' ? 'unidades' : 'units'}`}
        />

        <Stat
          label={isAr ? 'المفردات المحفوظة' : uiLang === 'fr' ? 'Vocabulaire' : uiLang === 'es' ? 'Vocabulario' : 'Saved vocabulary'}
          value={vocabulary.length}
          icon={<BookOpen className="w-4 h-4" />}
          tone={dueWords.length > 0 ? 'info' : 'mute'}
          hint={isAr ? `${dueWords.length} للمراجعة اليوم` : `${dueWords.length} due today`}
        />
      </div>

      {/* Weekly Activity + Quick Practice */}
      <div className="grid lg:grid-cols-12 gap-6">
        <Panel
          className="lg:col-span-7"
          title={isAr ? 'نشاط آخر 7 أيام (دقائق)' : uiLang === 'fr' ? '7 derniers jours (min)' : uiLang === 'es' ? 'Últimos 7 días (min)' : 'Last 7 days (minutes studied)'}
          actions={<Badge tone="brand">{profile?.xp ?? 0} {copy.common.xp}</Badge>}
        >
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyChartData}>
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'var(--ink-muted)' }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: 'var(--surface-subtle)' }}
                  contentStyle={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border)',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="minutes" fill="var(--ins-primary)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel
          className="lg:col-span-5"
          title={isAr ? 'مركز التدريب السريع' : uiLang === 'fr' ? 'Pratique rapide' : uiLang === 'es' ? 'Práctica rápida' : 'Practice hubs'}
          flush
        >
          <List>
            {[
              { id: 'reading' as const, icon: BookOpen, label: copy.nav.reading, sub: isAr ? 'نصوص عربية مع ترجمة فورية لكل كلمة' : 'Arabic passages with clickable words' },
              { id: 'listening' as const, icon: Headphones, label: copy.nav.listening, sub: isAr ? 'حوارات بتحكم في السرعة' : 'Arabic dialogues with slow playback' },
              { id: 'conversations' as const, icon: MessageSquare, label: copy.nav.conversations, sub: isAr ? 'مواقف يومية موجّهة وحرّة' : 'Guided & free Arabic role-play' },
            ].map((hub) => {
              const Icon = hub.icon;
              return (
                <ListItem
                  key={hub.id}
                  as="button"
                  type="button"
                  onClick={() => navigate(hub.id)}
                  className="w-full text-start cursor-pointer"
                  start={
                    <span className="ins-panel-ico">
                      <Icon className="w-4 h-4 text-[var(--sage)]" />
                    </span>
                  }
                  title={hub.label}
                  desc={hub.sub}
                  end={<ArrowRight className="w-4 h-4 text-[var(--ink-muted)] rtl:rotate-180" />}
                />
              );
            })}
          </List>
        </Panel>
      </div>

      {/* Recent Activity */}
      <Panel title={isAr ? 'النشاط الأخير' : uiLang === 'fr' ? 'Activité récente' : uiLang === 'es' ? 'Actividad reciente' : 'Recent activity'} flush={recentLogs.length > 0}>
        {recentLogs.length === 0 ? (
          <p className="text-sm text-[var(--ink-muted)]">
            {isAr
              ? 'لا يوجد نشاط مسجّل بعد. ابدأ أول درس لتظهر إنجازاتك هنا.'
              : 'No study activity recorded yet. Complete your first Arabic lesson to see your progress log here.'}
          </p>
        ) : (
          <List>
            {recentLogs.map((log, i) => (
              <ListItem
                key={log.id ?? i}
                title={log.title}
                desc={`${log.kind} · ${log.date} · ${log.minutesSpent} ${copy.common.minutes}`}
                end={<Badge tone="ok">+{log.xpEarned} XP</Badge>}
              />
            ))}
          </List>
        )}
      </Panel>
    </div>
  );
};
