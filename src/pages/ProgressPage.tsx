import React, { useMemo } from 'react';
import { Award, CheckCircle2 } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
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

  const completedLessons = Object.values(lessonProgress).filter((p) => p.completed).length;
  const masteredWords = vocabulary.filter((v) => v.status === 'mastered').length;
  const readingsDone = Object.values(readingHistory).filter((r) => r.completed).length;
  const convosDone = Object.values(conversationHistory).filter((c) => c.completed).length;

  const weeklyData = useMemo(() => {
    const out: { day: string; xp: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = formatLocalDate(d);
      const label = d.toLocaleDateString(isAr ? 'ar' : 'en', { weekday: 'short' });
      const xp = activityLogs.filter((l) => l.date === key).reduce((s, l) => s + l.xpEarned, 0);
      out.push({ day: label, xp });
    }
    return out;
  }, [activityLogs, isAr]);

  const achievements = [
    {
      id: 'first-lesson',
      title: isAr ? 'الدرس الأول' : 'First Lesson',
      desc: isAr ? 'أكمل أول درس منظم' : 'Complete your first structured lesson',
      progress: completedLessons,
      target: 1,
    },
    {
      id: 'ten-words',
      title: isAr ? 'بناء الحصيلة' : 'Word Collector',
      desc: isAr ? 'احفظ 10 كلمات في مفرداتك' : 'Save 10 words to your vocabulary deck',
      progress: vocabulary.length,
      target: 10,
    },
    {
      id: 'first-reading',
      title: isAr ? 'قارئ نشط' : 'First Reading',
      desc: isAr ? 'أكمل نصاً قرائياً مع أسئلة الفهم' : 'Finish a reading comprehension passage',
      progress: readingsDone,
      target: 1,
    },
    {
      id: 'first-convo',
      title: isAr ? 'أول محادثة' : 'First Dialogue',
      desc: isAr ? 'أتمم موقفاً حوارياً واقعياً' : 'Complete a role-play conversation',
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
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium text-[var(--ink-muted)]">
          {isAr ? 'بيانات حقيقية محفوظة محلياً على جهازك' : 'Real learning metrics stored locally on your device'}
        </p>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--ink)]">
          {isAr ? 'التقدم والإنجازات' : 'Progress & Analytics'}
        </h1>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-xs text-[var(--ink-muted)]">{isAr ? 'مجموع النقاط' : 'Total XP'}</p>
          <p className="mt-1.5 font-mono-data text-2xl font-bold text-[var(--ink)]">{profile?.xp ?? 0}</p>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-xs text-[var(--ink-muted)]">{isAr ? 'الدروس المكتملة' : 'Lessons done'}</p>
          <p className="mt-1.5 font-mono-data text-2xl font-bold text-[var(--ink)]">
            {completedLessons} <span className="text-sm font-normal text-[var(--ink-muted)]">/ {ALL_LESSONS.length}</span>
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-xs text-[var(--ink-muted)]">{isAr ? 'كلمات متقنة' : 'Mastered words'}</p>
          <p className="mt-1.5 font-mono-data text-2xl font-bold text-[var(--sage)]">{masteredWords}</p>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-xs text-[var(--ink-muted)]">{isAr ? 'نصوص ومحادثات' : 'Readings & chats'}</p>
          <p className="mt-1.5 font-mono-data text-2xl font-bold text-[var(--sky)]">{readingsDone + convosDone}</p>
        </div>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <h2 className="font-display text-base font-semibold text-[var(--ink)] mb-4">
          {isAr ? 'النقاط المكتسبة خلال آخر 7 أيام' : 'XP earned over the last 7 days'}
        </h2>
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
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="xp" fill="var(--sage)" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <h2 className="font-display text-base font-semibold text-[var(--ink)] mb-4">
          {isAr ? 'الإنجازات' : 'Achievements'}
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievements.map((a) => {
            const unlocked = a.progress >= a.target;
            return (
              <div
                key={a.id}
                className={`rounded-xl border p-4 ${
                  unlocked ? 'border-[var(--sage)] bg-[var(--sage-soft)]/50' : 'border-[var(--border)] bg-[var(--canvas)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  {unlocked ? (
                    <CheckCircle2 className="w-5 h-5 text-[var(--sage)]" />
                  ) : (
                    <Award className="w-5 h-5 text-[var(--ink-muted)]" />
                  )}
                  <span className="font-mono-data text-xs text-[var(--ink-muted)]">
                    {Math.min(a.progress, a.target)} / {a.target}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-[var(--ink)]">{a.title}</h3>
                <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">{a.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
