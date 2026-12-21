import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Badge, Button, PageHead, Panel, Pill, Progress } from '@insiyab/react';
import {
  AlertCircle,
  BookOpen,
  BookOpenCheck,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Lock,
  Play,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { UI_COPY } from '../config/i18n';
import { getArabicLessons } from '../data';
import { getLocalizedValue } from '../lib/curriculum/localize';
import { getIntelligentPathRecommendations } from '../lib/curriculum/recommendations';
import {
  getEnrichedLessons,
  getEnrichedLessonsForUnit,
  getLevelByCode,
  getLevels,
  getSkillMetadata,
  getUnitsForLevel,
} from '../lib/curriculum/service';
import { getLessonDerivedStatus } from '../lib/lessons/recommendations';
import { useAppStore } from '../stores/useAppStore';
import { SceneIllustration } from '../components/illustrations/Illustrations';
import type { LevelCode, UILanguage } from '../types';

function formatVarietyLabel(variety: string, uiLang: UILanguage): string {
  switch (variety) {
    case 'msa-simplified':
      return uiLang === 'ar' ? 'فصحى مبسّطة' : uiLang === 'fr' ? 'MSA simplifié' : uiLang === 'es' ? 'MSA simplificado' : 'Simplified MSA';
    case 'msa':
    default:
      return uiLang === 'ar' ? 'الفصحى (MSA)' : 'MSA';
  }
}

export const LearningPathPage: React.FC = () => {
  const profile = useAppStore((s) => s.profile);
  const lessonProgress = useAppStore((s) => s.lessonProgress);
  const lessonSessions = useAppStore((s) => s.lessonSessions);
  const exerciseAttempts = useAppStore((s) => s.exerciseAttempts);
  const vocabulary = useAppStore((s) => s.vocabulary);
  const bookmarks = useAppStore((s) => s.bookmarks);
  const toggleBookmark = useAppStore((s) => s.toggleBookmark);
  const unlockLessonOverride = useAppStore((s) => s.unlockLessonOverride);
  const navigate = useAppStore((s) => s.navigate);

  const shouldReduceMotion = useReducedMotion();
  const levelStripRef = useRef<HTMLDivElement | null>(null);

  const uiLang = profile?.nativeLanguage ?? 'en';
  const isAr = uiLang === 'ar';
  const copy = UI_COPY[uiLang];

  const levels = useMemo(() => getLevels(), []);
  const allLessons = useMemo(() => getArabicLessons(), []);
  const enrichedLessons = useMemo(() => getEnrichedLessons(), []);

  const initialLevel: LevelCode = useMemo(() => {
    const target = profile?.currentLevel ?? 'A0';
    const def = getLevelByCode(target);
    return def && def.unitIds.length > 0 ? target : 'A0';
  }, [profile?.currentLevel]);

  const [selectedLevel, setSelectedLevel] = useState<LevelCode>(initialLevel);
  const [expandedTeacherLessonId, setExpandedTeacherLessonId] = useState<string | null>(null);

  const activeLevelDef = useMemo(
    () => getLevelByCode(selectedLevel) ?? levels[0],
    [selectedLevel, levels]
  );

  const units = useMemo(() => getUnitsForLevel(selectedLevel), [selectedLevel]);

  const levelLessons = useMemo(
    () => enrichedLessons.filter((l) => l.level === selectedLevel),
    [enrichedLessons, selectedLevel]
  );

  const levelCompletion = useMemo(() => {
    const done = levelLessons.filter((l) => lessonProgress[l.id]?.completed).length;
    const total = levelLessons.length;
    return {
      done,
      total,
      pct: total > 0 ? Math.round((done / total) * 100) : 0,
    };
  }, [levelLessons, lessonProgress]);

  const topRecommendation = useMemo(() => {
    const recs = getIntelligentPathRecommendations({
      profile,
      lessonProgress,
      lessonSessions,
      exerciseAttempts,
      vocabulary,
      uiLang,
    });
    return recs[0] ?? null;
  }, [profile, lessonProgress, lessonSessions, exerciseAttempts, vocabulary, uiLang]);

  const levelTabsLabel = isAr
    ? 'مستويات الإطار الأوروبي للعربية'
    : uiLang === 'fr'
      ? 'Niveaux CECR d’arabe'
      : uiLang === 'es'
        ? 'Niveles MCER de árabe'
        : 'Arabic CEFR levels';

  const handleSelectLevel = (code: LevelCode, btn: HTMLButtonElement | null) => {
    setSelectedLevel(code);
    setExpandedTeacherLessonId(null);
    btn?.scrollIntoView({
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  };

  return (
    <div className="space-y-4 sm:space-y-6 pb-2">
      <PageHead
        eyebrow={copy.targetLabel}
        title={copy.nav.path}
        actions={
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => navigate('placement')}
            className="whitespace-nowrap"
          >
            {isAr
              ? 'إعادة اختبار تحديد المستوى'
              : uiLang === 'fr'
                ? 'Test de niveau'
                : uiLang === 'es'
                  ? 'Prueba de nivel'
                  : 'Take Placement Check'}
          </Button>
        }
      />

      {/* Recommended Next Step — Responsive Hero Card */}
      {topRecommendation && (
        <section
          aria-label={isAr ? 'الخطوة الموصى بها' : 'Recommended next step'}
          className="bayan-glass-surface rounded-2xl p-4 sm:p-5 relative overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -end-12 w-36 h-36 rounded-full bg-[var(--sage-soft)] blur-2xl opacity-70"
          />
          <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-[var(--sage-soft)] text-[var(--sage)] flex items-center justify-center shrink-0 mt-0.5">
                <Compass className="w-5 h-5" />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-[var(--sage)]">
                  <span>
                    {isAr
                      ? 'الخطوة الموصى بها'
                      : uiLang === 'fr'
                        ? 'Prochaine étape recommandée'
                        : uiLang === 'es'
                          ? 'Siguiente paso recomendado'
                          : 'Recommended next step'}
                  </span>
                  {topRecommendation.level && <Badge tone="brand">{topRecommendation.level}</Badge>}
                </div>
                <h2 className="font-display text-base sm:text-lg font-bold text-[var(--ink)] leading-snug">
                  {topRecommendation.title}
                </h2>
                <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
                  {topRecommendation.reason}
                </p>
              </div>
            </div>
            <div className="shrink-0 w-full sm:w-auto">
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => navigate(topRecommendation.route, topRecommendation.params)}
                className="w-full sm:w-auto min-h-[42px] justify-center whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{topRecommendation.ctaLabel}</span>
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Level Focus Selector (A0–C2) — Smooth Horizontal Snap Strip on Mobile */}
      <div className="relative">
        <div
          ref={levelStripRef}
          role="tablist"
          aria-label={levelTabsLabel}
          className="flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory py-1 -mx-1 px-1"
        >
          {levels.map((lvl) => {
            const isSelected = lvl.code === selectedLevel;
            const isPlanned = lvl.lifecycleStatus === 'planned';
            const count = enrichedLessons.filter((l) => l.level === lvl.code).length;
            const done = enrichedLessons.filter(
              (l) => l.level === lvl.code && lessonProgress[l.id]?.completed
            ).length;

            return (
              <button
                key={lvl.code}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={(e) => handleSelectLevel(lvl.code, e.currentTarget)}
                className={`snap-start shrink-0 inline-flex items-center gap-2 px-3.5 min-h-[44px] rounded-2xl text-sm font-medium transition-all duration-150 cursor-pointer border active:scale-[0.97] ${
                  isSelected
                    ? 'bg-[var(--brand)] text-[var(--brand-ink)] border-[var(--brand)] shadow-sm'
                    : 'bayan-glass-surface text-[var(--ink-secondary)] border-[var(--border)] hover:text-[var(--ink)] hover:border-[var(--border-strong)]'
                }`}
              >
                <span className="font-bold tabular-nums tracking-tight">{lvl.code}</span>
                <span
                  className={`text-[11px] font-medium tabular-nums px-1.5 py-0.5 rounded-lg ${
                    isSelected
                      ? 'bg-white/20 text-[var(--brand-ink)]'
                      : 'bg-[var(--surface-subtle)] text-[var(--ink-muted)]'
                  }`}
                >
                  {isPlanned
                    ? isAr ? 'قريباً' : uiLang === 'fr' ? 'Prévu' : uiLang === 'es' ? 'Previsto' : 'Planned'
                    : `${done}/${count}`}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Animated Level Content Container */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={selectedLevel}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-5 sm:space-y-6"
        >
          {/* Selected Level Overview */}
          {activeLevelDef && (
            <section className="bayan-glass-surface rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 sm:gap-5">
                <div className="space-y-2.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={activeLevelDef.lifecycleStatus === 'planned' ? 'mute' : 'brand'}>
                      {activeLevelDef.cefrLabel}
                    </Badge>
                    {activeLevelDef.lifecycleStatus === 'planned' && (
                      <span className="text-xs font-medium text-[var(--ink-muted)]">
                        {isAr
                          ? 'مرحلة مخطط لها ضمن خارطة الطريق'
                          : uiLang === 'fr'
                            ? 'Niveau planifié dans la feuille de route'
                            : uiLang === 'es'
                              ? 'Nivel planificado en la hoja de ruta'
                              : 'Planned roadmap level'}
                      </span>
                    )}
                  </div>

                  <div>
                    <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--ink)]">
                      {getLocalizedValue(activeLevelDef.title, uiLang)}
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
                      {getLocalizedValue(activeLevelDef.description, uiLang)}
                    </p>
                  </div>
                </div>

                {activeLevelDef.lifecycleStatus !== 'planned' ? (
                  <div className="shrink-0 w-full lg:w-[210px] rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[var(--ink-secondary)]">
                        {isAr ? 'تقدّم المستوى' : uiLang === 'fr' ? 'Progression' : uiLang === 'es' ? 'Progreso' : 'Level progress'}
                      </span>
                      <span className="text-xs font-bold tabular-nums text-[var(--brand)]">
                        {levelCompletion.pct}%
                      </span>
                    </div>
                    <Progress
                      value={levelCompletion.pct}
                      size="sm"
                      tone={levelCompletion.pct === 100 ? 'ok' : undefined}
                    />
                    <div className="text-xs font-semibold tabular-nums text-[var(--ink-muted)]">
                      {levelCompletion.done} / {levelCompletion.total}{' '}
                      {isAr ? 'دروس مكتملة' : uiLang === 'fr' ? 'leçons' : uiLang === 'es' ? 'lecciones' : 'lessons completed'}
                    </div>
                  </div>
                ) : (
                  activeLevelDef.estimatedHoursNote && (
                    <div className="shrink-0 w-full lg:max-w-xs p-3.5 rounded-xl bg-[var(--surface-subtle)] border border-[var(--border)] text-xs text-[var(--ink-secondary)] leading-relaxed">
                      {getLocalizedValue(activeLevelDef.estimatedHoursNote, uiLang)}
                    </div>
                  )
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 pt-2 border-t border-[var(--border)]">
                <div className="rounded-xl bg-[var(--surface-subtle)]/70 p-3 sm:p-3.5">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-muted)] mb-2">
                    {isAr ? 'التركيز اللغوي' : uiLang === 'fr' ? 'Axes d’arabe' : uiLang === 'es' ? 'Enfoque árabe' : 'Arabic focus'}
                  </h3>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--ink-secondary)]">
                    {activeLevelDef.arabicFocus.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand)] shrink-0 mt-1.5" />
                        <span>{getLocalizedValue(item, uiLang)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl bg-[var(--surface-subtle)]/70 p-3 sm:p-3.5">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-muted)] mb-2">
                    {isAr ? 'أهداف الأداء (Can-Do)' : uiLang === 'fr' ? 'Objectifs Can-Do' : uiLang === 'es' ? 'Objetivos Can-Do' : 'Can-Do goals'}
                  </h3>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--ink-secondary)]">
                    {activeLevelDef.canDoDescriptors.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 text-[var(--sage)] shrink-0" />
                        <span>{getLocalizedValue(item, uiLang)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          )}

          {/* Units for Active Level (or Honest Planned State for B2–C2) */}
          {units.length === 0 ? (
            <Panel>
              <div className="py-6 text-center max-w-lg mx-auto space-y-2.5">
                <div className="w-11 h-11 rounded-2xl bg-[var(--surface-subtle)] text-[var(--ink-muted)] flex items-center justify-center mx-auto">
                  <Sparkles className="w-5 h-5" />
                </div>
                <p className="font-display text-base font-semibold text-[var(--ink)]">
                  {isAr
                    ? `لا توجد دروس منشورة لمستوى ${selectedLevel} بعد`
                    : uiLang === 'fr'
                      ? `Aucune leçon publiée pour le niveau ${selectedLevel} pour l’instant`
                      : uiLang === 'es'
                        ? `Aún no hay lecciones publicadas para el nivel ${selectedLevel}`
                        : `No published lessons for ${selectedLevel} yet`}
                </p>
                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                  {isAr
                    ? 'تعرض بيان الدروس المؤلفة والمُتحقق منها فقط. يمكنك مواصلة الدراسة في المستويات A0 إلى B1.'
                    : 'BAYĀN only displays authored lessons rather than empty placeholders. Continue building your Arabic foundation across levels A0–B1.'}
                </p>
                <div className="pt-2">
                  <Button type="button" variant="secondary" size="sm" onClick={() => setSelectedLevel('A0')}>
                    {isAr ? 'العودة إلى A0' : 'View A0 Foundation'}
                  </Button>
                </div>
              </div>
            </Panel>
          ) : (
            <div className="space-y-5 sm:space-y-6">
              {units.map((unit) => {
                const unitLessons = getEnrichedLessonsForUnit(unit.id);
                const statuses = unitLessons.map((lesson) =>
                  getLessonDerivedStatus(
                    allLessons.find((l) => l.id === lesson.id) ?? lesson,
                    lessonProgress,
                    lessonSessions,
                    profile,
                    allLessons,
                    uiLang
                  )
                );
                const doneCount = statuses.filter((st) => st.completed).length;
                const pct = unitLessons.length ? Math.round((doneCount / unitLessons.length) * 100) : 0;

                return (
                  <section
                    key={unit.id}
                    className="bayan-glass-surface rounded-2xl overflow-hidden"
                  >
                    {/* Responsive Unit Header */}
                    <div className="p-4 sm:p-5 border-b border-[var(--border)] bg-[var(--surface-subtle)]/55">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5">
                        <div className="flex items-start gap-3 sm:gap-4 min-w-0">
                          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[var(--surface-solid)] border border-[var(--border)] flex items-center justify-center p-1 shrink-0 shadow-xs">
                            <SceneIllustration scene={unit.illustrationKey} className="w-full h-full" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 mb-1">
                              <Badge tone="brand">{unit.level}</Badge>
                              <span className="text-[11px] sm:text-xs font-medium text-[var(--ink-muted)] truncate">
                                {getLocalizedValue(unit.stageTitle, uiLang)}
                              </span>
                            </div>
                            <h3 className="font-display text-base sm:text-lg font-bold text-[var(--ink)] leading-snug">
                              {getLocalizedValue(unit.title, uiLang)}
                            </h3>
                            <p className="mt-0.5 text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
                              {getLocalizedValue(unit.description, uiLang)}
                            </p>
                          </div>
                        </div>

                        {/* Progress block stacks full-width on mobile, compact on desktop */}
                        <div className="w-full sm:w-36 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[var(--border)]/70">
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <Pill tone={doneCount === unitLessons.length && unitLessons.length > 0 ? 'ok' : 'mute'}>
                              {doneCount} / {unitLessons.length}
                            </Pill>
                            <span className="text-xs font-semibold tabular-nums text-[var(--ink-muted)]">
                              {pct}%
                            </span>
                          </div>
                          <Progress value={pct} size="sm" tone={pct === 100 ? 'ok' : undefined} />
                        </div>
                      </div>
                    </div>

                    {/* Responsive Lesson Cards Stack */}
                    <div className="p-3 sm:p-4 space-y-3">
                      {unitLessons.map((lesson, idx) => {
                        const st = statuses[idx];
                        const bookmarked = bookmarks.some((b) => b.id === `lesson:${lesson.id}`);
                        const title = getLocalizedValue(lesson.title, uiLang);
                        const firstPrereqId = st.missingPrerequisiteIds[0];
                        const isTeacherOpen = expandedTeacherLessonId === lesson.id;

                        const statusIconBoxClass =
                          st.status === 'completed'
                            ? 'bg-[var(--sage-soft)] text-[var(--sage)]'
                            : st.status === 'needs-review'
                              ? 'bg-[var(--warning-soft)] text-[var(--warning)]'
                              : st.status === 'in-progress'
                                ? 'bg-[var(--sky-soft)] text-[var(--sky)]'
                                : st.status === 'locked'
                                  ? 'bg-[var(--surface-subtle)] text-[var(--ink-muted)]'
                                  : 'bg-[var(--surface-subtle)] text-[var(--brand)]';

                        const statusIcon =
                          st.status === 'completed' ? (
                            <CheckCircle2 className="w-5 h-5" />
                          ) : st.status === 'needs-review' ? (
                            <AlertCircle className="w-5 h-5" />
                          ) : st.status === 'in-progress' ? (
                            <Clock className="w-5 h-5" />
                          ) : st.status === 'locked' ? (
                            <Lock className="w-4 h-4" />
                          ) : (
                            <BookOpen className="w-4 h-4" />
                          );

                        const statusLabel =
                          st.status === 'completed'
                            ? isAr ? 'مكتمل' : uiLang === 'fr' ? 'Terminé' : uiLang === 'es' ? 'Completado' : 'Completed'
                            : st.status === 'needs-review'
                              ? isAr ? 'يحتاج مراجعة' : uiLang === 'fr' ? 'À revoir' : uiLang === 'es' ? 'Repasar' : 'Needs review'
                              : st.status === 'in-progress'
                                ? `${isAr ? 'قيد التقدّم' : uiLang === 'fr' ? 'En cours' : uiLang === 'es' ? 'En progreso' : 'In progress'} ${st.progressPct}%`
                                : st.status === 'locked'
                                  ? isAr ? 'مغلق' : uiLang === 'fr' ? 'Verrouillé' : uiLang === 'es' ? 'Bloqueado' : 'Locked'
                                  : isAr ? 'لم يبدأ' : uiLang === 'fr' ? 'Non commencé' : uiLang === 'es' ? 'Sin empezar' : 'Not started';

                        const statusTone: 'ok' | 'warn' | 'info' | 'mute' =
                          st.status === 'completed'
                            ? 'ok'
                            : st.status === 'needs-review'
                              ? 'warn'
                              : st.status === 'in-progress'
                                ? 'info'
                                : 'mute';

                        const cardBorderClass =
                          st.status === 'in-progress'
                            ? 'border-[var(--sky)]/40'
                            : st.status === 'needs-review'
                              ? 'border-[var(--warning)]/40'
                              : st.status === 'completed'
                                ? 'border-[var(--sage)]/30'
                                : 'border-[var(--border)]';

                        const skills = lesson.requiredSkills
                          .slice(0, 3)
                          .map((sid) => getLocalizedValue(getSkillMetadata(sid).label, uiLang));

                        const roleNote =
                          lesson.role === 'enrichment'
                            ? isAr ? 'درس إثرائي' : uiLang === 'fr' ? 'Enrichissement' : uiLang === 'es' ? 'Ampliación' : 'Enrichment'
                            : lesson.contentStatus === 'compact'
                              ? isAr ? 'مختصر' : uiLang === 'fr' ? 'Compact' : uiLang === 'es' ? 'Compacta' : 'Compact'
                              : null;

                        return (
                          <article
                            key={lesson.id}
                            className={`rounded-2xl border ${cardBorderClass} bg-[var(--surface-solid)]/80 dark:bg-[var(--surface-solid)]/65 transition-all duration-150 overflow-hidden ${
                              st.status === 'locked' ? 'opacity-90' : 'hover:border-[var(--border-strong)]'
                            }`}
                          >
                            <div className="p-3.5 sm:p-4 space-y-3">
                              {/* Top Row: Status Icon + Title + Bookmark */}
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex items-start gap-3 min-w-0 flex-1">
                                  <div
                                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${statusIconBoxClass}`}
                                    aria-hidden="true"
                                  >
                                    {statusIcon}
                                  </div>

                                  <div className="min-w-0 flex-1 space-y-1">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <Badge tone={statusTone}>{statusLabel}</Badge>
                                      {roleNote && (
                                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[var(--surface-subtle)] text-[var(--ink-muted)]">
                                          {roleNote}
                                        </span>
                                      )}
                                      {st.bestScore !== undefined && (
                                        <span className="text-[11px] font-semibold tabular-nums px-2 py-0.5 rounded-md bg-[var(--sage-soft)] text-[var(--sage)]">
                                          {isAr ? 'أفضل نتيجة' : 'Best'}: {st.bestScore}%
                                        </span>
                                      )}
                                    </div>

                                    <h4
                                      className={`font-display text-[15px] sm:text-base font-bold leading-snug ${
                                        st.status === 'locked' ? 'text-[var(--ink-secondary)]' : 'text-[var(--ink)]'
                                      }`}
                                    >
                                      {title}
                                    </h4>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => toggleBookmark('lesson', lesson.id, title)}
                                  aria-label={
                                    bookmarked
                                      ? isAr ? 'إزالة من المحفوظات' : 'Remove bookmark'
                                      : isAr ? 'حفظ الدرس' : 'Bookmark lesson'
                                  }
                                  aria-pressed={bookmarked}
                                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border transition-colors cursor-pointer active:scale-95 ${
                                    bookmarked
                                      ? 'bg-[var(--sage-soft)] border-[var(--sage)]/30 text-[var(--sage)]'
                                      : 'bg-transparent border-transparent text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]'
                                  }`}
                                >
                                  {bookmarked ? (
                                    <BookmarkCheck className="w-4 h-4" />
                                  ) : (
                                    <Bookmark className="w-4 h-4" />
                                  )}
                                </button>
                              </div>

                              {/* Subtitle & Compact Metadata */}
                              <div className="space-y-2.5 ps-0 sm:ps-[52px]">
                                <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
                                  {getLocalizedValue(lesson.subtitle, uiLang)}
                                </p>

                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] sm:text-xs text-[var(--ink-muted)] tabular-nums">
                                  <span className="inline-flex items-center gap-1">
                                    <Clock className="w-3.5 h-3.5 shrink-0" />
                                    {lesson.durationMinutes} {copy.common.minutes}
                                  </span>
                                  <span className="font-semibold text-[var(--brand)]">
                                    +{lesson.xpReward} {copy.common.xp}
                                  </span>
                                  <span>{formatVarietyLabel(lesson.variety, uiLang)}</span>
                                </div>

                                {skills.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5">
                                    {skills.map((skillLabel, sIdx) => (
                                      <span
                                        key={sIdx}
                                        className="text-[11px] px-2 py-0.5 rounded-lg bg-[var(--surface-subtle)] text-[var(--ink-secondary)]"
                                      >
                                        {skillLabel}
                                      </span>
                                    ))}
                                  </div>
                                )}

                                {st.status === 'in-progress' && (
                                  <div className="pt-0.5 space-y-1">
                                    <Progress value={st.progressPct} size="sm" />
                                  </div>
                                )}

                                {st.reason && (
                                  <div
                                    className={`text-xs rounded-xl px-3 py-2 leading-relaxed ${
                                      st.status === 'needs-review'
                                        ? 'bg-[var(--warning-soft)] text-[var(--warning)]'
                                        : 'bg-[var(--surface-subtle)] text-[var(--ink-muted)]'
                                    }`}
                                  >
                                    {st.reason}
                                  </div>
                                )}
                              </div>

                              {/* Card Footer Actions — Thumb-Friendly on Phone */}
                              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 pt-3 border-t border-[var(--border)]/80 ps-0 sm:ps-[52px]">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedTeacherLessonId(isTeacherOpen ? null : lesson.id)
                                  }
                                  aria-expanded={isTeacherOpen}
                                  className="inline-flex items-center justify-center sm:justify-start gap-1.5 min-h-[38px] px-3 rounded-xl text-xs font-medium text-[var(--ink-secondary)] bg-[var(--surface-subtle)]/70 hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)] transition-colors cursor-pointer w-full sm:w-auto"
                                >
                                  <BookOpenCheck className="w-3.5 h-3.5 shrink-0" />
                                  <span>
                                    {isAr
                                      ? 'دليل المعلم'
                                      : uiLang === 'fr'
                                        ? 'Guide enseignant'
                                        : uiLang === 'es'
                                          ? 'Guía docente'
                                          : 'Teacher guide'}
                                  </span>
                                  {isTeacherOpen ? (
                                    <ChevronUp className="w-3.5 h-3.5 shrink-0" />
                                  ) : (
                                    <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                                  )}
                                </button>

                                {st.status === 'locked' ? (
                                  <div className="grid grid-cols-1 min-[400px]:grid-cols-2 sm:flex sm:items-center gap-2 w-full sm:w-auto">
                                    {firstPrereqId && (
                                      <Button
                                        type="button"
                                        variant="secondary"
                                        size="sm"
                                        onClick={() => navigate('lesson', { lessonId: firstPrereqId })}
                                        className="min-h-[42px] justify-center whitespace-nowrap"
                                      >
                                        {isAr ? 'فتح المتطلب' : 'Go to prerequisite'}
                                      </Button>
                                    )}
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      onClick={async () => {
                                        await unlockLessonOverride(lesson.id);
                                        navigate('lesson', { lessonId: lesson.id });
                                      }}
                                      className="min-h-[42px] justify-center whitespace-nowrap border border-[var(--border)]"
                                    >
                                      <Unlock className="w-3.5 h-3.5" />
                                      <span>{isAr ? 'الدراسة على أي حال' : 'Study anyway'}</span>
                                    </Button>
                                  </div>
                                ) : (
                                  <Button
                                    type="button"
                                    variant={
                                      st.status === 'completed' || st.status === 'needs-review'
                                        ? 'secondary'
                                        : 'primary'
                                    }
                                    size="sm"
                                    onClick={() => navigate('lesson', { lessonId: lesson.id })}
                                    className="w-full sm:w-auto min-h-[42px] sm:min-w-[116px] justify-center whitespace-nowrap"
                                  >
                                    <Play className="w-3.5 h-3.5" />
                                    <span>
                                      {st.status === 'in-progress'
                                        ? isAr ? 'استئناف' : uiLang === 'fr' ? 'Reprendre' : uiLang === 'es' ? 'Continuar' : 'Resume'
                                        : st.status === 'completed' || st.status === 'needs-review'
                                          ? isAr ? 'مراجعة' : uiLang === 'fr' ? 'Revoir' : uiLang === 'es' ? 'Repasar' : 'Review'
                                          : isAr ? 'ابدأ' : uiLang === 'fr' ? 'Démarrer' : uiLang === 'es' ? 'Empezar' : 'Start'}
                                    </span>
                                  </Button>
                                )}
                              </div>
                            </div>

                            {/* Strictly separated, optional animated Teacher Guide */}
                            <AnimatePresence initial={false}>
                              {isTeacherOpen && (
                                <motion.div
                                  key="teacher-guide"
                                  initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
                                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                  className="overflow-hidden border-t border-[var(--border)] bg-[var(--surface-subtle)]/75"
                                >
                                  <div className="p-3.5 sm:p-4 space-y-3 text-sm">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <span className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                                        {isAr ? 'خطة الدرس للمعلم' : 'Teacher lesson plan'}
                                      </span>
                                      <span className="text-xs tabular-nums text-[var(--ink-muted)]">
                                        {lesson.teacherPlan.recommendedDurationMinutes} {copy.common.minutes} ·{' '}
                                        {lesson.teacherPlan.suitableFormats.join(', ')}
                                      </span>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                                      <div className="space-y-1.5">
                                        <h5 className="text-xs font-semibold text-[var(--ink)]">
                                          {isAr ? 'الهدف التدريسي' : 'Teaching objective'}
                                        </h5>
                                        {lesson.teacherPlan.teacherObjectives.map((obj, i) => (
                                          <p key={i} className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                                            {getLocalizedValue(obj, uiLang)}
                                          </p>
                                        ))}
                                        <h5 className="text-xs font-semibold text-[var(--ink)] pt-1">
                                          {isAr ? 'التمهيد' : 'Introduction'}
                                        </h5>
                                        <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                                          {getLocalizedValue(lesson.teacherPlan.introduction, uiLang)}
                                        </p>
                                      </div>

                                      <div className="space-y-1.5">
                                        <h5 className="text-xs font-semibold text-[var(--ink)]">
                                          {isAr ? 'تسلسل الشرح' : 'Explanation sequence'}
                                        </h5>
                                        <ol className="list-decimal list-inside space-y-1 text-xs text-[var(--ink-secondary)] leading-relaxed">
                                          {lesson.teacherPlan.explanationSequence.map((step, i) => (
                                            <li key={i}>{getLocalizedValue(step, uiLang)}</li>
                                          ))}
                                        </ol>
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2.5 border-t border-[var(--border)]">
                                      <div className="space-y-1">
                                        <h5 className="text-xs font-semibold text-[var(--ink)]">
                                          {isAr ? 'نشاط صفي مقترح' : 'Classroom activity'}
                                        </h5>
                                        <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                                          {getLocalizedValue(lesson.teacherPlan.classroomActivities[0], uiLang)}
                                        </p>
                                      </div>
                                      <div className="space-y-1">
                                        <h5 className="text-xs font-semibold text-[var(--ink)]">
                                          {isAr ? 'الواجب المقترح' : 'Suggested homework'}
                                        </h5>
                                        <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                                          {getLocalizedValue(lesson.teacherPlan.homework[0], uiLang)}
                                        </p>
                                      </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2.5 border-t border-[var(--border)] text-xs text-[var(--ink-secondary)] leading-relaxed">
                                      <p>
                                        <strong className="text-[var(--ink)]">
                                          {isAr ? 'دعم المتعلم:' : 'Support:'}{' '}
                                        </strong>
                                        {getLocalizedValue(lesson.teacherPlan.differentiation.support, uiLang)}
                                      </p>
                                      <p>
                                        <strong className="text-[var(--ink)]">
                                          {isAr ? 'إثراء متقدّم:' : 'Extension:'}{' '}
                                        </strong>
                                        {getLocalizedValue(lesson.teacherPlan.differentiation.extension, uiLang)}
                                      </p>
                                    </div>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </article>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
