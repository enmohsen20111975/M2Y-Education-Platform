/**
 * Exam pool service (Wave S3-EDGE). Merges the graded question banks of all
 * three grades into one normalized exam pool:
 *  - Grade 12 (ثالثة ثانوي): the canonical Grade-12 curriculum packs
 *    (content/school/{math,physics}/*.json) via the canonical service.
 *  - Grades 10/11: the new authored packs via the grades service.
 * Cached through the shared ContentCache — one canonical merge, no re-reads.
 */

import { ContentCache } from "@/core/cache/content-cache";
import { getSubjectCurriculum } from "@/domains/school/core/curriculum-service";
import { SCHOOL_SUBJECTS } from "@/domains/school/core/types";
import { listGradeQuestionSources } from "@/domains/school/grades/grades-service";
import {
  EXAM_GRADES,
  type ExamGrade,
  type ExamQuestion,
  type ExamSubject,
} from "./exams-engine";

/**
 * Normalizes one question id into a globally-unique, deterministic key
 * (per-file ids alone may collide across packs).
 */
function compositeId(
  grade: ExamGrade,
  subject: ExamSubject,
  unitSlug: string,
  questionId: string,
): string {
  return `${grade}:${subject}:${unitSlug}:${questionId}`;
}

function buildPool(): ExamQuestion[] {
  const pool: ExamQuestion[] = [];

  // Grades 10/11 — authored packs.
  for (const source of listGradeQuestionSources()) {
    pool.push({
      id: compositeId(source.grade, source.subject, source.unitSlug, source.question.id),
      grade: source.grade,
      subject: source.subject,
      unitSlug: source.unitSlug,
      unitTitleAr: source.unitTitleAr,
      unitTitleEn: source.unitTitleEn,
      promptAr: source.question.promptAr,
      optionsAr: source.question.optionsAr,
      correctIndex: source.question.correctIndex,
      explanationStepsAr: source.question.explanationStepsAr,
      ...(source.question.trickWarningAr ? { trickWarningAr: source.question.trickWarningAr } : {}),
    });
  }

  // Grade 12 — canonical curriculum packs.
  for (const subject of SCHOOL_SUBJECTS) {
    const curriculum = getSubjectCurriculum(subject);
    for (const unit of curriculum.units) {
      for (const question of unit.practice) {
        pool.push({
          id: compositeId("grade12", subject, unit.slug, question.id),
          grade: "grade12",
          subject,
          unitSlug: unit.slug,
          unitTitleAr: unit.titleAr,
          unitTitleEn: unit.titleEn,
          promptAr: question.promptAr,
          optionsAr: question.optionsAr,
          correctIndex: question.correctIndex,
          explanationStepsAr: question.explanationStepsAr,
          ...(question.trickWarningAr ? { trickWarningAr: question.trickWarningAr } : {}),
        });
      }
    }
  }

  return pool;
}

const poolCache = new ContentCache<ExamQuestion[]>({
  name: "exam-question-pool",
  maxEntries: 2,
});

/** The full normalized pool (grades 10 + 11 + 12, math & physics). */
export function getExamPool(): ExamQuestion[] {
  return poolCache.getOrLoad("pool", buildPool);
}

export interface ExamUnitOption {
  unitSlug: string;
  unitTitleAr: string;
  unitTitleEn: string;
  questionCount: number;
}

const unitOptionsCache = new ContentCache<ExamUnitOption[]>({
  name: "exam-unit-options",
  maxEntries: 6,
});

/** Unit options for the By-Unit Focus filter (per grade + subject). */
export function listExamUnitOptions(grade: ExamGrade, subject: ExamSubject): ExamUnitOption[] {
  return unitOptionsCache.getOrLoad(`${grade}:${subject}`, () => {
    const units = new Map<string, ExamUnitOption>();
    for (const question of getExamPool()) {
      if (question.grade !== grade || question.subject !== subject) continue;
      const existing = units.get(question.unitSlug);
      if (existing) {
        existing.questionCount += 1;
      } else {
        units.set(question.unitSlug, {
          unitSlug: question.unitSlug,
          unitTitleAr: question.unitTitleAr,
          unitTitleEn: question.unitTitleEn,
          questionCount: 1,
        });
      }
    }
    return [...units.values()];
  });
}

export interface ExamPoolStats {
  total: number;
  byGrade: Record<ExamGrade, number>;
}

/** Observable counts (never faked — computed from the real pool). */
export function examPoolStats(): ExamPoolStats {
  const pool = getExamPool();
  const byGrade = Object.fromEntries(EXAM_GRADES.map((grade) => [grade, 0])) as Record<
    ExamGrade,
    number
  >;
  for (const question of pool) {
    byGrade[question.grade] += 1;
  }
  return { total: pool.length, byGrade };
}
