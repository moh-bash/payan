import React, { useMemo } from 'react';
import { Badge, Card, PageHead, Panel, Progress, Stat } from '@insiyab/react';
import {
  AlertCircle,
  Award,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getInterfaceLocale, UI_COPY } from '../config/i18n';
import { getArabicLessons } from '../data';
import {
  analyzeExerciseAttempts,
  MISTAKE_CATEGORY_LABELS,
  SKILL_LABELS,
} from '../lib/lessons/analytics';
import { compareAssessments } from '../lib/assessment/ongoing';
import { getDashboardLearningSummary } from '../lib/lessons/recommendations';
import { formatLocalDate } from '../lib/utilities/tokenize';
import { useAppStore } from '../stores/useAppStore';

export const ProgressPage: React.FC = () => {
  const profile = useAppStore((s) => s.profile);
  const lessonProgress = useAppStore((s) => s.lessonProgress);
  const lessonSessions = useAppStore((s) => s.lessonSessions);
  const exerciseAttempts = useAppStore((s) => s.exerciseAttempts);
  const assessmentHistory = useAppStore((s) => s.assessmentHistory);
  const vocabulary = useAppStore((s) => s.vocabulary);
  const readingHistory = useAppStore((s) => s.readingHistory);
  const conversationHistory = useAppStore((s) => s.conversationHistory);
  const activityLogs = useAppStore((s) => s.activityLogs);

  const uiLang = profile?.nativeLanguage ?? 'en';
  const isAr = uiLang === 'ar';
  const copy = UI_COPY[uiLang];
  const locale = getInterfaceLocale(uiLang);

  const allLessons = useMemo(() => getArabicLessons(), []);

  const summary = useMemo(
    () =>
      getDashboardLearningSummary({
        lessons: allLessons,
        lessonProgress,
        lessonSessions,
        exerciseAttempts,
        vocabulary,
        activityLogs,
        profile,
        uiLang,
      }),
    [allLessons, lessonProgress, lessonSessions, exerciseAttempts, vocabulary, activityLogs, profile, uiLang]
  );

  const analytics = useMemo(
    () => analyzeExerciseAttempts(exerciseAttempts),
    [exerciseAttempts]
  );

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

  const statusLabel = (status: 'insufficient-data' | 'needs-practice' | 'developing' | 'strong') => {
    switch (status) {
      case 'strong':
        return isAr ? 'أداء قوي' : 'Strong';
      case 'developing':
        return isAr ? 'قيد التطوّر' : 'Developing';
      case 'needs-practice':
        return isAr ? 'يحتاج تدريباً' : 'Needs practice';
      case 'insufficient-data':
      default:
        return isAr ? 'بيانات غير كافية' : 'Gathering data';
    }
  };

  const statusTone = (status: 'insufficient-data' | 'needs-practice' | 'developing' | 'strong') => {
    switch (status) {
      case 'strong':
        return 'ok' as const;
      case 'developing':
        return 'info' as const;
      case 'needs-practice':
        return 'warn' as const;
      default:
        return 'mute' as const;
    }
  };

  const achievements = [
    {
      id: 'first-lesson',
      title: isAr ? 'الدرس الأول' : 'First Lesson',
      desc: isAr ? 'أكمل أول درس عربي منظم' : 'Complete your first Arabic lesson',
      progress: summary.completedCount,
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
          value={`${summary.completedCount} / ${summary.totalLessons}`}
          icon={<GraduationCap className="w-4 h-4" />}
          tone={summary.completedCount > 0 ? 'info' : 'mute'}
          hint={
            summary.needsReviewCount > 0
              ? isAr
                ? `${summary.needsReviewCount} تحتاج مراجعة`
                : `${summary.needsReviewCount} need review`
              : summary.inProgressCount > 0
                ? isAr
                  ? `${summary.inProgressCount} قيد التقدّم`
                  : `${summary.inProgressCount} in progress`
                : undefined
          }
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

      {/* Real Skills & Mistake Breakdown */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Panel
          title={isAr ? 'تقدّم المهارات (حسب المحاولات)' : 'Skill accuracy'}
          actions={
            analytics.overallAccuracy !== null ? (
              <Badge tone="info">
                {analytics.correctAttempts}/{analytics.totalAttempts} ({analytics.overallAccuracy}%)
              </Badge>
            ) : undefined
          }
        >
          {analytics.skills.length === 0 ? (
            <p className="text-sm text-[var(--ink-muted)]">
              {isAr
                ? 'أجب عن تمارين الدروس لتظهر دقتك حسب كل مهارة عربية.'
                : 'Complete lesson exercises to see honest accuracy across Arabic skills.'}
            </p>
          ) : (
            <div className="space-y-3.5">
              {analytics.skills.map((skill) => (
                <div key={skill.skill} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[var(--ink)]">
                      {SKILL_LABELS[skill.skill][uiLang] || SKILL_LABELS[skill.skill].en}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-data text-[var(--ink-muted)]">
                        {skill.correct}/{skill.attempts} ({skill.accuracy}%)
                      </span>
                      <Badge tone={statusTone(skill.status)}>{statusLabel(skill.status)}</Badge>
                    </div>
                  </div>
                  <Progress
                    value={skill.accuracy}
                    size="sm"
                    tone={
                      skill.status === 'strong'
                        ? 'ok'
                        : skill.status === 'needs-practice'
                          ? 'warn'
                          : undefined
                    }
                  />
                </div>
              ))}
              <p className="text-[11px] text-[var(--ink-muted)] pt-1">
                {isAr
                  ? 'لا يُصنَّف أي مجال كـ "أداء قوي" قبل إكمال 3 محاولات على الأقل بنسبة 80% أو أكثر.'
                  : 'A skill is only marked "Strong" after at least 3 attempts at 80% accuracy or higher.'}
              </p>
            </div>
          )}
        </Panel>

        <Panel title={isAr ? 'أنماط الأخطاء المتكررة' : 'Mistake patterns to watch'}>
          {analytics.mistakePatterns.length === 0 ? (
            <p className="text-sm text-[var(--ink-muted)]">
              {analytics.totalAttempts === 0
                ? isAr
                  ? 'لم تُسجَّل أي محاولات بعد.'
                  : 'No exercise attempts recorded yet.'
                : isAr
                  ? 'لا توجد أخطاء متكررة مسجلة حالياً — استمر في التدريب!'
                  : 'No recurring mistakes recorded yet — keep practicing.'}
            </p>
          ) : (
            <div className="space-y-3">
              {analytics.mistakePatterns.map((pattern) => (
                <div
                  key={pattern.category}
                  className="rounded-lg border border-[var(--border)] bg-[var(--canvas)] px-3.5 py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <AlertCircle className="w-4 h-4 text-[var(--warning)] shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--ink)] truncate">
                        {MISTAKE_CATEGORY_LABELS[pattern.category][uiLang] ||
                          MISTAKE_CATEGORY_LABELS[pattern.category].en}
                      </p>
                      <p className="text-xs text-[var(--ink-muted)]">
                        {isAr
                          ? `في ${pattern.affectedLessonIds.length} درس`
                          : `Across ${pattern.affectedLessonIds.length} lesson(s)`}
                      </p>
                    </div>
                  </div>
                  <Badge tone="warn">
                    {pattern.count} {isAr ? 'خطأ' : pattern.count === 1 ? 'miss' : 'misses'}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>

      <Panel title={isAr ? 'النقاط المكتسبة خلال آخر 7 أيام' : 'XP earned over the last 7 days'}>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData}>
              <XAxis
                dataKey="day"
                tick={{ fontSize: 12, fill: 'var(--ink-muted)' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12, fill: 'var(--ink-muted)' }}
                axisLine={false}
                tickLine={false}
                width={32}
              />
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

      {assessmentHistory.length > 0 && (
        <Panel title={isAr ? 'سجل اختبارات تحديد المستوى' : 'Assessment history'}>
          <div className="space-y-2.5">
            {assessmentHistory.length >= 2 && (
              <p className="text-xs text-[var(--ink-secondary)]">
                {compareAssessments(assessmentHistory[1], assessmentHistory[0]).summary}
              </p>
            )}
            <div className="divide-y divide-[var(--line)]">
              {assessmentHistory.slice(0, 5).map((rec) => (
                <div key={rec.id} className="py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <Badge tone="brand">{rec.estimatedLevel}</Badge>
                    <span className="font-medium text-[var(--ink)]">{rec.type}</span>
                    <span className="text-[var(--ink-muted)] tabular-nums">{rec.date}</span>
                  </div>
                  <div className="text-[var(--ink-secondary)] tabular-nums">
                    {rec.overallAccuracyPct !== null ? `${rec.overallAccuracyPct}% · ` : ''}
                    {rec.coveragePct}% {isAr ? 'تغطية' : 'coverage'} · {rec.confidence}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Panel>
      )}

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
