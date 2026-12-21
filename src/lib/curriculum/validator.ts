import { ALL_UNITS, CURRICULUM_VOCAB } from '../../data';
import { ARABIC_LEVELS, LEVEL_INDEX } from '../../data/curriculum/levels';
import { ALL_CURRICULUM_SKILL_IDS } from '../../data/curriculum/skills';
import { AUTHENTIC_CONVERSATIONS } from '../../data/conversations/authentic';
import { detectCircularDependencies } from './prerequisites';
import { getEnrichedLessons } from './service';
import type {
  AuthenticConversation,
  CurriculumSkillId,
  CurriculumUnit,
  CurriculumValidationIssue,
  CurriculumValidationReport,
  EnrichedLesson,
  LevelCode,
  LevelDefinition,
  VocabItem,
} from '../../types';

export interface CurriculumValidationInput {
  levels?: LevelDefinition[];
  units?: CurriculumUnit[];
  lessons?: EnrichedLesson[];
  vocab?: VocabItem[];
  conversations?: AuthenticConversation[];
}

const VALID_LEVELS = new Set<LevelCode>(['A0', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
const VALID_SKILLS = new Set<CurriculumSkillId>(ALL_CURRICULUM_SKILL_IDS);

/**
 * Validates the complete Arabic curriculum graph against 13+ pedagogical and structural rules.
 */
export function validateCurriculum(input?: CurriculumValidationInput): CurriculumValidationReport {
  const levels = input?.levels ?? ARABIC_LEVELS;
  const units = input?.units ?? ALL_UNITS;
  const lessons = input?.lessons ?? getEnrichedLessons();
  const vocab = input?.vocab ?? CURRICULUM_VOCAB;
  const conversations = input?.conversations ?? AUTHENTIC_CONVERSATIONS;

  const issues: CurriculumValidationIssue[] = [];
  const push = (issue: CurriculumValidationIssue) => issues.push(issue);

  // Build ID lookup sets & duplicate detection (Rule 1: DUPLICATE_ID)
  const unitIds = new Set<string>();
  const unitMap = new Map<string, CurriculumUnit>();
  for (const unit of units) {
    if (unitIds.has(unit.id)) {
      push({
        severity: 'error',
        code: 'DUPLICATE_ID',
        entityType: 'unit',
        entityId: unit.id,
        message: `Duplicate unit ID "${unit.id}".`,
      });
    }
    unitIds.add(unit.id);
    unitMap.set(unit.id, unit);

    if (!VALID_LEVELS.has(unit.level)) {
      push({
        severity: 'error',
        code: 'INVALID_LEVEL',
        entityType: 'unit',
        entityId: unit.id,
        message: `Unit "${unit.id}" declares invalid level "${String(unit.level)}".`,
      });
    }
    if (!unit.title.en?.trim() || !unit.title.ar?.trim()) {
      push({
        severity: 'error',
        code: 'MISSING_LOCALIZATION',
        entityType: 'unit',
        entityId: unit.id,
        message: `Unit "${unit.id}" is missing required en or ar title.`,
      });
    }
  }

  const vocabIds = new Set<string>();
  for (const item of vocab) {
    if (vocabIds.has(item.id)) {
      push({
        severity: 'error',
        code: 'DUPLICATE_ID',
        entityType: 'vocab',
        entityId: item.id,
        message: `Duplicate vocabulary ID "${item.id}".`,
      });
    }
    vocabIds.add(item.id);
  }

  const convIds = new Set<string>();
  for (const conv of conversations) {
    if (convIds.has(conv.id)) {
      push({
        severity: 'error',
        code: 'DUPLICATE_ID',
        entityType: 'conversation',
        entityId: conv.id,
        message: `Duplicate authentic conversation ID "${conv.id}".`,
      });
    }
    convIds.add(conv.id);
  }

  const lessonIds = new Set<string>();
  const lessonMap = new Map<string, EnrichedLesson>();
  const sectionIds = new Set<string>();
  const exerciseIds = new Set<string>();
  const objectiveIds = new Set<string>();

  let totalSections = 0;
  let totalExercises = 0;
  let totalObjectives = 0;

  for (const lesson of lessons) {
    if (lessonIds.has(lesson.id)) {
      push({
        severity: 'error',
        code: 'DUPLICATE_ID',
        entityType: 'lesson',
        entityId: lesson.id,
        message: `Duplicate lesson ID "${lesson.id}".`,
      });
    }
    lessonIds.add(lesson.id);
    lessonMap.set(lesson.id, lesson);

    // Rule 2: MISSING_LOCALIZATION
    if (!lesson.title.en?.trim() || !lesson.title.ar?.trim()) {
      push({
        severity: 'error',
        code: 'MISSING_LOCALIZATION',
        entityType: 'lesson',
        entityId: lesson.id,
        message: `Lesson "${lesson.id}" is missing required en or ar title.`,
      });
    }

    // Rule 3: INVALID_LEVEL
    if (!VALID_LEVELS.has(lesson.level)) {
      push({
        severity: 'error',
        code: 'INVALID_LEVEL',
        entityType: 'lesson',
        entityId: lesson.id,
        message: `Lesson "${lesson.id}" declares invalid level "${String(lesson.level)}".`,
      });
    }

    // Rule 4: BROKEN_REFERENCE (unitId) & Rule 10: LEVEL_MISMATCH
    const parentUnit = unitMap.get(lesson.unitId);
    if (!parentUnit) {
      push({
        severity: 'error',
        code: 'BROKEN_REFERENCE',
        entityType: 'lesson',
        entityId: lesson.id,
        message: `Lesson "${lesson.id}" references missing unit "${lesson.unitId}".`,
      });
    } else if (parentUnit.level !== lesson.level) {
      push({
        severity: 'error',
        code: 'LEVEL_MISMATCH',
        entityType: 'lesson',
        entityId: lesson.id,
        message: `Lesson "${lesson.id}" (${lesson.level}) does not match unit "${parentUnit.id}" (${parentUnit.level}).`,
      });
    }

    // Rule 5: MISSING_OBJECTIVE
    if (!lesson.structuredObjectives || lesson.structuredObjectives.length === 0) {
      push({
        severity: 'error',
        code: 'MISSING_OBJECTIVE',
        entityType: 'lesson',
        entityId: lesson.id,
        message: `Lesson "${lesson.id}" has no structured learning objectives.`,
      });
    } else {
      for (const obj of lesson.structuredObjectives) {
        totalObjectives += 1;
        if (objectiveIds.has(obj.id)) {
          push({
            severity: 'error',
            code: 'DUPLICATE_ID',
            entityType: 'objective',
            entityId: obj.id,
            message: `Duplicate objective ID "${obj.id}".`,
          });
        }
        objectiveIds.add(obj.id);
        if (!obj.statement.en?.trim() || !obj.statement.ar?.trim()) {
          push({
            severity: 'error',
            code: 'MISSING_LOCALIZATION',
            entityType: 'objective',
            entityId: obj.id,
            message: `Objective "${obj.id}" in lesson "${lesson.id}" lacks en or ar text.`,
          });
        }
        for (const sid of obj.skillIds) {
          if (!VALID_SKILLS.has(sid)) {
            push({
              severity: 'error',
              code: 'INVALID_SKILL',
              entityType: 'objective',
              entityId: obj.id,
              message: `Objective "${obj.id}" references invalid skill "${String(sid)}".`,
            });
          }
        }
      }
    }

    // Rule 9: INVALID_SKILL on lesson
    for (const sid of lesson.requiredSkills) {
      if (!VALID_SKILLS.has(sid)) {
        push({
          severity: 'error',
          code: 'INVALID_SKILL',
          entityType: 'lesson',
          entityId: lesson.id,
          message: `Lesson "${lesson.id}" references invalid skill "${String(sid)}".`,
        });
      }
    }

    // Rule 11: EMPTY_SECTION & Rule 8: MISSING_VOCAB_REFERENCE
    for (const section of lesson.sections) {
      totalSections += 1;
      if (sectionIds.has(section.id)) {
        push({
          severity: 'error',
          code: 'DUPLICATE_ID',
          entityType: 'section',
          entityId: section.id,
          message: `Duplicate section ID "${section.id}".`,
        });
      }
      sectionIds.add(section.id);

      const hasContent =
        Boolean(section.body?.en?.trim()) ||
        Boolean(section.body?.ar?.trim()) ||
        Boolean(section.vocabIds?.length) ||
        Boolean(section.examples?.length) ||
        Boolean(section.passage?.text?.trim()) ||
        Boolean(section.grammarPoint) ||
        Boolean(section.letters?.length);

      if (!hasContent) {
        push({
          severity: 'error',
          code: 'EMPTY_SECTION',
          entityType: 'section',
          entityId: section.id,
          message: `Section "${section.id}" in lesson "${lesson.id}" has no instructional content.`,
        });
      }

      for (const vid of section.vocabIds ?? []) {
        if (!vocabIds.has(vid)) {
          push({
            severity: 'error',
            code: 'MISSING_VOCAB_REFERENCE',
            entityType: 'section',
            entityId: section.id,
            message: `Section "${section.id}" references missing vocabulary ID "${vid}".`,
          });
        }
      }
    }

    // Rule 13: INCOMPLETE_EXERCISE
    for (const ex of lesson.exercises) {
      totalExercises += 1;
      if (exerciseIds.has(ex.id)) {
        push({
          severity: 'error',
          code: 'DUPLICATE_ID',
          entityType: 'exercise',
          entityId: ex.id,
          message: `Duplicate exercise ID "${ex.id}".`,
        });
      }
      exerciseIds.add(ex.id);

      const hasPrompt = Boolean(
        ex.prompt?.en?.trim() || ex.prompt?.ar?.trim() || ex.targetText?.trim()
      );
      const hasAnswer = Boolean(
        ex.correctOptionId?.trim() ||
          ex.correctAnswer?.trim() ||
          ex.acceptedAnswers?.length ||
          ex.matchingPairs?.length ||
          ex.correctOrder?.length ||
          ex.sampleAnswer?.trim() ||
          (ex.type === 'pronunciation' && (ex.targetText?.trim() || ex.audioText?.trim()))
      );
      if (!hasPrompt || !hasAnswer) {
        push({
          severity: 'error',
          code: 'INCOMPLETE_EXERCISE',
          entityType: 'exercise',
          entityId: ex.id,
          message: `Exercise "${ex.id}" in lesson "${lesson.id}" is missing a prompt or answer key.`,
        });
      }
    }

    // Rule 12: INCOMPLETE_TEACHER_PLAN
    const tp = lesson.teacherPlan;
    if (
      !tp ||
      tp.teacherObjectives.length === 0 ||
      tp.recommendedDurationMinutes <= 0 ||
      tp.explanationSequence.length === 0 ||
      tp.classroomActivities.length === 0
    ) {
      push({
        severity: 'error',
        code: 'INCOMPLETE_TEACHER_PLAN',
        entityType: 'lesson',
        entityId: lesson.id,
        message: `Lesson "${lesson.id}" has an incomplete teacher lesson plan.`,
      });
    }

    // Transparent quality warning for compact lessons with only 1 exercise
    if (lesson.exercises.length <= 1) {
      push({
        severity: 'warning',
        code: 'CONTENT_DEPTH',
        entityType: 'lesson',
        entityId: lesson.id,
        message: `Lesson "${lesson.id}" has only ${lesson.exercises.length} exercise(s) — candidate for enrichment.`,
      });
    }
  }

  // Cross-entity reference checks (units → lessons, levels → units, prerequisites, related, conversations)
  for (const level of levels) {
    for (const uid of level.unitIds) {
      if (!unitIds.has(uid)) {
        push({
          severity: 'error',
          code: 'BROKEN_REFERENCE',
          entityType: 'level',
          entityId: level.code,
          message: `Level "${level.code}" references missing unit "${uid}".`,
        });
      }
    }
  }

  for (const unit of units) {
    for (const lid of unit.lessonIds) {
      if (!lessonIds.has(lid)) {
        push({
          severity: 'error',
          code: 'BROKEN_REFERENCE',
          entityType: 'unit',
          entityId: unit.id,
          message: `Unit "${unit.id}" references missing lesson "${lid}".`,
        });
      }
    }
  }

  for (const lesson of lessons) {
    if (lesson.nextLessonId && !lessonIds.has(lesson.nextLessonId)) {
      push({
        severity: 'error',
        code: 'BROKEN_REFERENCE',
        entityType: 'lesson',
        entityId: lesson.id,
        message: `Lesson "${lesson.id}" nextLessonId "${lesson.nextLessonId}" does not exist.`,
      });
    }

    for (const rid of lesson.relatedLessonIds) {
      if (!lessonIds.has(rid)) {
        push({
          severity: 'error',
          code: 'BROKEN_REFERENCE',
          entityType: 'lesson',
          entityId: lesson.id,
          message: `Lesson "${lesson.id}" relatedLessonId "${rid}" does not exist.`,
        });
      }
    }

    for (const cid of lesson.authenticConversationIds) {
      if (!convIds.has(cid)) {
        push({
          severity: 'error',
          code: 'BROKEN_REFERENCE',
          entityType: 'lesson',
          entityId: lesson.id,
          message: `Lesson "${lesson.id}" references missing authentic conversation "${cid}".`,
        });
      }
    }

    // Rule 6: INVALID_PREREQUISITE
    for (const pid of lesson.prerequisites) {
      if (pid === lesson.id) {
        push({
          severity: 'error',
          code: 'INVALID_PREREQUISITE',
          entityType: 'lesson',
          entityId: lesson.id,
          message: `Lesson "${lesson.id}" lists itself as a prerequisite.`,
        });
        continue;
      }
      const prereq = lessonMap.get(pid);
      if (!prereq) {
        push({
          severity: 'error',
          code: 'INVALID_PREREQUISITE',
          entityType: 'lesson',
          entityId: lesson.id,
          message: `Lesson "${lesson.id}" requires missing prerequisite "${pid}".`,
        });
      } else if (LEVEL_INDEX[prereq.level] > LEVEL_INDEX[lesson.level]) {
        push({
          severity: 'warning',
          code: 'INVALID_PREREQUISITE',
          entityType: 'lesson',
          entityId: lesson.id,
          message: `Lesson "${lesson.id}" (${lesson.level}) depends on higher-level lesson "${pid}" (${prereq.level}).`,
        });
      }
    }
  }

  for (const conv of conversations) {
    for (const lid of conv.relatedLessonIds) {
      if (!lessonIds.has(lid)) {
        push({
          severity: 'error',
          code: 'BROKEN_REFERENCE',
          entityType: 'conversation',
          entityId: conv.id,
          message: `Authentic conversation "${conv.id}" references missing lesson "${lid}".`,
        });
      }
    }
    for (const sid of conv.skillIds) {
      if (!VALID_SKILLS.has(sid)) {
        push({
          severity: 'error',
          code: 'INVALID_SKILL',
          entityType: 'conversation',
          entityId: conv.id,
          message: `Authentic conversation "${conv.id}" references invalid skill "${String(sid)}".`,
        });
      }
    }
  }

  // Rule 7: CIRCULAR_DEPENDENCY
  const cycles = detectCircularDependencies(
    lessons.map((l) => ({ id: l.id, level: l.level, prerequisites: l.prerequisites }))
  );
  for (const c of cycles) {
    push({
      severity: 'error',
      code: 'CIRCULAR_DEPENDENCY',
      entityType: 'lesson',
      entityId: c.cycle[0],
      message: `Circular prerequisite dependency detected: ${c.cycle.join(' → ')}.`,
    });
  }

  const errorCount = issues.filter((i) => i.severity === 'error').length;
  const warningCount = issues.filter((i) => i.severity === 'warning').length;

  return {
    valid: errorCount === 0,
    errorCount,
    warningCount,
    issues,
    checkedCounts: {
      levels: levels.length,
      units: units.length,
      lessons: lessons.length,
      objectives: totalObjectives,
      sections: totalSections,
      exercises: totalExercises,
      vocab: vocab.length,
      conversations: conversations.length,
    },
  };
}
