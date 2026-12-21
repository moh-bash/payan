import React, { useMemo } from 'react';
import { Badge, Card, PageHead, Panel, Progress, Stat } from '@insiyab/react';
import { Award, BookOpen, CheckCircle2, GraduationCap, MessageSquare, Sparkles } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getInterfaceLocale, UI_COPY } from '../config/i18n';
import { ALL_LESSONS } from '../data';
import { formatLocalDate } from '../lib/utilities/tokenize';
import { useAppStore } from '../stores/useAppStore';

export const ProgressPage: React.FC = () => {
  const profile = useAppStore((s) => s.profile);
  const lessonProgress = useAppStore((s) => s.lessonProgress);
  const vocabulary = useAppStore((s) => s.vocabulary);
  const readingHistory = useAppStore((s) => s.readingHistory);
  const conversationHistory = useAppStore((s) => s.conversationHistory);
  const activityLogs = useAppStore((s) => s.activityLogs);

  const uiLang = profile?.nativeLanguage ?? 'en';
  const isAr = uiLang === 'ar';
  const copy = UI_COPY[uiLang];
  const locale = getInterfaceLocale(uiLang);

  const completedLessons = Object.values(lessonProgress).filter((p) => p.completed).length;
  const masteredWords = vocabulary.filter((v) => v.status === 'mastered').length;
  const readingsDone = Object.values(readingHistory).filter((r) => r.completed).length;
  const convosDone = Object.values(conversationHistory).filter((c) => c.completed).length;

  const weeklyData = useMemo(() => {
    const out: { day: string; xp: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = formatLocalDate(d);
      const label = d.toLocaleDateString(locale, { weekday: 'short' });
      const xp = activityLogs.filter((l) => l.date === key).reduce((s, l) => s + l.xpEarned, 0);
      out.push({ day: label, xp });
    }
    return out;
  }, [activityLogs, locale]);

  const achievements = [
    {
      id: 'first-lesson',
      title: isAr ? 'الدرس الأول' : 'First Lesson',
      desc: isAr ? 'أكمل أول درس عربي منظم' : 'Complete your first Arabic lesson',
      progress: completedLessons,
      target: 1,
    },
    {
      id: 'ten-words',
      title: isAr ? 'بناء الحصيلة' : 'Word Collector',
      desc: isAr ? 'احفظ 10 كلمات عربية في مفرداتك' : 'Save 10 Arabic words to your deck',
      progress: vocabulary.length,
      target: 10,
    },
    {
      id: 'first-reading',
      title: isAr ? 'قارئ نشط' : 'First Reading',
      desc: isAr ? 'أكمل نصاً قرائياً عربياً مع أسئلة الفهم' : 'Finish an Arabic reading passage',
      progress: readingsDone,
      target: 1,
    },
    {
      id: 'first-convo',
      title: isAr ? 'أول محادثة' : 'First Dialogue',
      desc: isAr ? 'أتمم موقفاً حوارياً عربياً' : 'Complete an Arabic role-play conversation',
      progress: convosDone,
      target: 1,
    },
    {
      id: 'streak-7',
      title: isAr ? 'استمرارية 7 أيام' : 'Seven-Day Streak',
      desc: isAr ? 'تعلّم لمدة 7 أيام متتالية' : 'Study on 7 consecutive days',
      progress: profile?.longestStreak ?? 0,
      target: 7,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHead
        eyebrow={`${copy.targetLabel} · ${isAr ? 'بيانات حقيقية محفوظة محلياً' : 'Local learning metrics'}`}
        title={copy.nav.progress}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat
          label={isAr ? 'مجموع النقاط' : 'Total XP'}
          value={profile?.xp ?? 0}
          icon={<Sparkles className="w-4 h-4" />}
          tone={(profile?.xp ?? 0) > 0 ? 'warn' : 'zero'}
        />
        <Stat
          label={isAr ? 'الدروس المكتملة' : 'Lessons done'}
          value={`${completedLessons} / ${ALL_LESSONS.length}`}
          icon={<GraduationCap className="w-4 h-4" />}
          tone={completedLessons > 0 ? 'info' : 'mute'}
        />
        <Stat
          label={isAr ? 'كلمات متقنة' : 'Mastered words'}
          value={masteredWords}
          icon={<BookOpen className="w-4 h-4" />}
          tone={masteredWords > 0 ? 'ok' : 'zero'}
        />
        <Stat
          label={isAr ? 'نصوص ومحادثات' : 'Readings & chats'}
          value={readingsDone + convosDone}
          icon={<MessageSquare className="w-4 h-4" />}
          tone={readingsDone + convosDone > 0 ? 'info' : 'zero'}
        />
      </div>

      <Panel title={isAr ? 'النقاط المكتسبة خلال آخر 7 أيام' : 'XP earned over the last 7 days'}>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData}>
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'var(--ink-muted)' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: 'var(--ink-muted)' }} axisLine={false} tickLine={false} width={32} />
              <Tooltip
                cursor={{ fill: 'var(--surface-subtle)' }}
                contentStyle={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  borderRadius: '10px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="xp" fill="var(--sage)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      <Panel title={isAr ? 'الإنجازات' : 'Achievements'}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievements.map((a) => {
            const unlocked = a.progress >= a.target;
            const pct = Math.min(100, Math.round((a.progress / a.target) * 100));
            return (
              <Card
                key={a.id}
                hoverable
                className={`p-4 space-y-2.5 ${unlocked ? 'border-[var(--sage)]' : ''}`}
              >
                <div className="flex items-center justify-between gap-2">
                  {unlocked ? (
                    <CheckCircle2 className="w-5 h-5 text-[var(--sage)]" />
                  ) : (
                    <Award className="w-5 h-5 text-[var(--ink-muted)]" />
                  )}
                  <Badge tone={unlocked ? 'ok' : 'mute'}>
                    {Math.min(a.progress, a.target)} / {a.target}
                  </Badge>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--ink)]">{a.title}</h3>
                  <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">{a.desc}</p>
                </div>
                <Progress value={pct} size="sm" tone={unlocked ? 'ok' : undefined} />
              </Card>
            );
          })}
        </div>
      </Panel>
    </div>
  );
};
