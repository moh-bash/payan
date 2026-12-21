import React, { useMemo, useState } from 'react';
import { Badge, Button, List, ListItem, PageHead, Panel, Pill, Progress } from '@insiyab/react';
import {
  AlertCircle,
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

  return (
    <div className="space-y-6">
      <PageHead
        eyebrow={copy.targetLabel}
        title={copy.nav.path}
        actions={
          <Button type="button" variant="secondary" size="sm" onClick={() => navigate('placement')}>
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

      {/* Recommended Next Step */}
      {topRecommendation && (
        <Panel>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[var(--sage)]">
                <Compass className="w-3.5 h-3.5 shrink-0" />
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
              <h2 className="font-display text-lg font-bold text-[var(--ink)]">
                {topRecommendation.title}
              </h2>
              <p className="text-sm text-[var(--ink-secondary)]">{topRecommendation.reason}</p>
            </div>
            <div className="shrink-0">
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => navigate(topRecommendation.route, topRecommendation.params)}
                className="whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{topRecommendation.ctaLabel}</span>
              </Button>
            </div>
          </div>
        </Panel>
      )}

      {/* Level Focus Selector (A0–C2) */}
      <div
        role="tablist"
        aria-label={levelTabsLabel}
        className="flex flex-wrap items-center gap-2 border-b border-[var(--line)] pb-3"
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
              onClick={() => setSelectedLevel(lvl.code)}
              className={`inline-flex items-center gap-2 px-3 py-2 rounded-[var(--radius-sm)] text-sm font-medium transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[var(--brand-soft)] text-[var(--ink)] border border-[var(--brand)]'
                  : 'bg-[var(--surface-sunk)] text-[var(--ink-secondary)] border border-transparent hover:text-[var(--ink)]'
              }`}
            >
              <span className="font-semibold tabular-nums">{lvl.code}</span>
              <span className="text-xs text-[var(--ink-muted)] tabular-nums">
                {isPlanned
                  ? isAr ? 'قريباً' : uiLang === 'fr' ? 'Prévu' : uiLang === 'es' ? 'Previsto' : 'Planned'
                  : `${done}/${count}`}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Level Overview */}
      {activeLevelDef && (
        <Panel>
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
            <div className="space-y-3 min-w-0 flex-1">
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
                <h2 className="font-display text-xl font-bold text-[var(--ink)]">
                  {getLocalizedValue(activeLevelDef.title, uiLang)}
                </h2>
                <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                  {getLocalizedValue(activeLevelDef.description, uiLang)}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)] mb-1.5">
                    {isAr ? 'التركيز اللغوي' : uiLang === 'fr' ? 'Axes d’arabe' : uiLang === 'es' ? 'Enfoque árabe' : 'Arabic focus'}
                  </h3>
                  <ul className="space-y-1 text-sm text-[var(--ink-secondary)]">
                    {activeLevelDef.arabicFocus.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-[var(--sage)] font-bold">·</span>
                        <span>{getLocalizedValue(item, uiLang)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)] mb-1.5">
                    {isAr ? 'أهداف الأداء (Can-Do)' : uiLang === 'fr' ? 'Objectifs Can-Do' : uiLang === 'es' ? 'Objetivos Can-Do' : 'Can-Do goals'}
                  </h3>
                  <ul className="space-y-1 text-sm text-[var(--ink-secondary)]">
                    {activeLevelDef.canDoDescriptors.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 mt-1 text-[var(--sage)] shrink-0" />
                        <span>{getLocalizedValue(item, uiLang)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {activeLevelDef.lifecycleStatus !== 'planned' ? (
              <div className="shrink-0 min-w-[160px] lg:text-end space-y-2">
                <div className="text-xs font-medium text-[var(--ink-muted)]">
                  {isAr ? 'تقدّم المستوى' : uiLang === 'fr' ? 'Progression du niveau' : uiLang === 'es' ? 'Progreso del nivel' : 'Level progress'}
                </div>
                <div className="font-display text-2xl font-bold tabular-nums text-[var(--ink)]">
                  {levelCompletion.done} / {levelCompletion.total}
                </div>
                <Progress
                  value={levelCompletion.pct}
                  size="sm"
                  tone={levelCompletion.pct === 100 ? 'ok' : undefined}
                />
              </div>
            ) : (
              activeLevelDef.estimatedHoursNote && (
                <div className="shrink-0 max-w-xs p-3 rounded-[var(--radius-sm)] bg-[var(--surface-sunk)] text-xs text-[var(--ink-secondary)]">
                  {getLocalizedValue(activeLevelDef.estimatedHoursNote, uiLang)}
                </div>
              )
            )}
          </div>
        </Panel>
      )}

      {/* Units for Active Level (or Honest Planned State for B2–C2) */}
      {units.length === 0 ? (
        <Panel>
          <div className="py-6 text-center max-w-lg mx-auto space-y-2">
            <p className="font-display text-base font-semibold text-[var(--ink)]">
              {isAr
                ? `لا توجد دروس منشورة لمستوى ${selectedLevel} بعد`
                : uiLang === 'fr'
                  ? `Aucune leçon publiée pour le niveau ${selectedLevel} pour l’instant`
                  : uiLang === 'es'
                    ? `Aún no hay lecciones publicadas para el nivel ${selectedLevel}`
                    : `No published lessons for ${selectedLevel} yet`}
            </p>
            <p className="text-sm text-[var(--ink-secondary)]">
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
        <div className="space-y-6">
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
                          {getLocalizedValue(unit.stageTitle, uiLang)}
                        </span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-[var(--ink)]">
                        {getLocalizedValue(unit.title, uiLang)}
                      </h3>
                      <p className="mt-0.5 text-sm font-normal text-[var(--ink-secondary)]">
                        {getLocalizedValue(unit.description, uiLang)}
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
                  {unitLessons.map((lesson, idx) => {
                    const st = statuses[idx];
                    const bookmarked = bookmarks.some((b) => b.id === `lesson:${lesson.id}`);
                    const title = getLocalizedValue(lesson.title, uiLang);
                    const firstPrereqId = st.missingPrerequisiteIds[0];
                    const isTeacherOpen = expandedTeacherLessonId === lesson.id;

                    const statusIcon =
                      st.status === 'completed' ? (
                        <CheckCircle2 className="w-5 h-5 text-[var(--sage)] shrink-0" />
                      ) : st.status === 'needs-review' ? (
                        <AlertCircle className="w-5 h-5 text-[var(--warning)] shrink-0" />
                      ) : st.status === 'in-progress' ? (
                        <Clock className="w-5 h-5 text-[var(--sky)] shrink-0" />
                      ) : st.status === 'locked' ? (
                        <Lock className="w-5 h-5 text-[var(--ink-muted)] shrink-0" />
                      ) : undefined;

                    const statusLabel =
                      st.status === 'completed'
                        ? isAr ? 'مكتمل' : uiLang === 'fr' ? 'Terminé' : uiLang === 'es' ? 'Completado' : 'Completed'
                        : st.status === 'needs-review'
                          ? isAr ? 'يحتاج مراجعة' : uiLang === 'fr' ? 'À revoir' : uiLang === 'es' ? 'Repasar' : 'Needs review'
                          : st.status === 'in-progress'
                            ? `${isAr ? 'قيد التقدّم' : 'In progress'} ${st.progressPct}%`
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

                    const skillText = lesson.requiredSkills
                      .slice(0, 3)
                      .map((sid) => getLocalizedValue(getSkillMetadata(sid).label, uiLang))
                      .join(' · ');

                    const roleNote =
                      lesson.role === 'enrichment'
                        ? isAr ? 'درس إثرائي' : uiLang === 'fr' ? 'Enrichissement' : uiLang === 'es' ? 'Ampliación' : 'Enrichment'
                        : lesson.contentStatus === 'compact'
                          ? isAr ? 'مختصر' : uiLang === 'fr' ? 'Compact' : uiLang === 'es' ? 'Compacta' : 'Compact'
                          : null;

                    return (
                      <div key={lesson.id} className="border-b border-[var(--line)] last:border-b-0">
                        <ListItem
                          start={statusIcon}
                          title={
                            <span className="flex flex-wrap items-center gap-2">
                              <span
                                className={
                                  st.status === 'locked' ? 'text-[var(--ink-secondary)]' : 'text-[var(--ink)]'
                                }
                              >
                                {title}
                              </span>
                              <Badge tone={statusTone}>{statusLabel}</Badge>
                              {roleNote && (
                                <span className="text-xs font-normal text-[var(--ink-muted)]">
                                  · {roleNote}
                                </span>
                              )}
                            </span>
                          }
                          desc={
                            <>
                              <span className="block">{getLocalizedValue(lesson.subtitle, uiLang)}</span>
                              <span className="block mt-1 tabular-nums text-xs text-[var(--ink-muted)]">
                                {lesson.durationMinutes} {copy.common.minutes} · +{lesson.xpReward}{' '}
                                {copy.common.xp} · {formatVarietyLabel(lesson.variety, uiLang)}
                                {st.bestScore !== undefined
                                  ? ` · ${isAr ? 'أفضل نتيجة' : 'Best'}: ${st.bestScore}%`
                                  : ''}
                              </span>
                              {skillText && (
                                <span className="block mt-0.5 text-xs text-[var(--ink-muted)]">
                                  {skillText}
                                </span>
                              )}
                              {st.status === 'in-progress' && (
                                <Progress value={st.progressPct} size="sm" className="mt-2 max-w-[180px]" />
                              )}
                              {st.reason && (
                                <span
                                  className={`block mt-1 text-xs ${
                                    st.status === 'needs-review'
                                      ? 'text-[var(--warning)]'
                                      : 'text-[var(--ink-muted)]'
                                  }`}
                                >
                                  {st.reason}
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedTeacherLessonId(isTeacherOpen ? null : lesson.id)
                                }
                                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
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
                                  <ChevronUp className="w-3.5 h-3.5" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </>
                          }
                          end={
                            <div className="flex flex-wrap items-center justify-end gap-2 shrink-0">
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                iconOnly
                                onClick={() => toggleBookmark('lesson', lesson.id, title)}
                                aria-label="Bookmark lesson"
                              >
                                {bookmarked ? (
                                  <BookmarkCheck className="w-4 h-4 text-[var(--sage)]" />
                                ) : (
                                  <Bookmark className="w-4 h-4" />
                                )}
                              </Button>

                              {st.status === 'locked' ? (
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {firstPrereqId && (
                                    <Button
                                      type="button"
                                      variant="secondary"
                                      size="sm"
                                      onClick={() => navigate('lesson', { lessonId: firstPrereqId })}
                                      className="whitespace-nowrap"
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
                                    className="whitespace-nowrap"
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
                                  className="whitespace-nowrap"
                                >
                                  <Play className="w-3.5 h-3.5" />
                                  <span>
                                    {st.status === 'in-progress'
                                      ? isAr ? 'استئناف' : 'Resume'
                                      : st.status === 'completed' || st.status === 'needs-review'
                                        ? isAr ? 'مراجعة' : uiLang === 'fr' ? 'Revoir' : uiLang === 'es' ? 'Repasar' : 'Review'
                                        : isAr ? 'ابدأ' : uiLang === 'fr' ? 'Démarrer' : uiLang === 'es' ? 'Empezar' : 'Start'}
                                  </span>
                                </Button>
                              )}
                            </div>
                          }
                        />

                        {/* Strictly separated, optional collapsed Teacher Guide */}
                        {isTeacherOpen && (
                          <div className="mx-4 mb-4 p-4 rounded-[var(--radius-sm)] bg-[var(--surface-sunk)] border border-[var(--line)] space-y-3 text-sm">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                                {isAr ? 'خطة الدرس للمعلم' : 'Teacher lesson plan'}
                              </span>
                              <span className="text-xs tabular-nums text-[var(--ink-muted)]">
                                {lesson.teacherPlan.recommendedDurationMinutes} {copy.common.minutes} ·{' '}
                                {lesson.teacherPlan.suitableFormats.join(', ')}
                              </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-1.5">
                                <h4 className="text-xs font-semibold text-[var(--ink)]">
                                  {isAr ? 'الهدف التدريسي' : 'Teaching objective'}
                                </h4>
                                {lesson.teacherPlan.teacherObjectives.map((obj, i) => (
                                  <p key={i} className="text-xs text-[var(--ink-secondary)]">
                                    {getLocalizedValue(obj, uiLang)}
                                  </p>
                                ))}
                                <h4 className="text-xs font-semibold text-[var(--ink)] pt-1">
                                  {isAr ? 'التمهيد' : 'Introduction'}
                                </h4>
                                <p className="text-xs text-[var(--ink-secondary)]">
                                  {getLocalizedValue(lesson.teacherPlan.introduction, uiLang)}
                                </p>
                              </div>

                              <div className="space-y-1.5">
                                <h4 className="text-xs font-semibold text-[var(--ink)]">
                                  {isAr ? 'تسلسل الشرح' : 'Explanation sequence'}
                                </h4>
                                <ol className="list-decimal list-inside space-y-0.5 text-xs text-[var(--ink-secondary)]">
                                  {lesson.teacherPlan.explanationSequence.map((step, i) => (
                                    <li key={i}>{getLocalizedValue(step, uiLang)}</li>
                                  ))}
                                </ol>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[var(--line)]">
                              <div className="space-y-1">
                                <h4 className="text-xs font-semibold text-[var(--ink)]">
                                  {isAr ? 'نشاط صفي مقترح' : 'Classroom activity'}
                                </h4>
                                <p className="text-xs text-[var(--ink-secondary)]">
                                  {getLocalizedValue(lesson.teacherPlan.classroomActivities[0], uiLang)}
                                </p>
                              </div>
                              <div className="space-y-1">
                                <h4 className="text-xs font-semibold text-[var(--ink)]">
                                  {isAr ? 'الواجب المقترح' : 'Suggested homework'}
                                </h4>
                                <p className="text-xs text-[var(--ink-secondary)]">
                                  {getLocalizedValue(lesson.teacherPlan.homework[0], uiLang)}
                                </p>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[var(--line)] text-xs text-[var(--ink-secondary)]">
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
                        )}
                      </div>
                    );
                  })}
                </List>
              </Panel>
            );
          })}
        </div>
      )}
    </div>
  );
};
