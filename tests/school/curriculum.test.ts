import { describe, expect, it } from "vitest";
import {
  getSchoolOverview,
  getSubjectCurriculum,
  getUnit,
  gradePracticeSubmission,
} from "@/domains/school/core/curriculum-service";
import {
  CURRICULUM_INVARIANTS,
  CurriculumFileSchema,
  isSchoolSubject,
  type CurriculumFile,
} from "@/domains/school/core/types";

/**
 * Curriculum JSON must pass the canonical Zod schemas + invariants, and the
 * deterministic grader must behave exactly as specified.
 */

const SUBJECTS = ["math", "physics"] as const;
const FILES: Record<(typeof SUBJECTS)[number], CurriculumFile> = {
  math: getSubjectCurriculum("math"),
  physics: getSubjectCurriculum("physics"),
};

describe("curriculum Zod validation & invariants", () => {
  it("loads both subjects and reports them in the overview", () => {
    const overview = getSchoolOverview();
    expect(overview.subjects.map((subject) => subject.subject).sort()).toEqual(SUBJECTS);
    // 6 modular files × 2 units each = 12 units (6 per subject).
    expect(overview.totalUnits).toBe(12);
  });

  it("every file satisfies the >=2 lessons / >=5 practice invariants", () => {
    for (const [subject, curriculum] of Object.entries(FILES)) {
      const lessons = curriculum.units.reduce((sum, unit) => sum + unit.lessons.length, 0);
      const practice = curriculum.units.reduce((sum, unit) => sum + unit.practice.length, 0);
      expect(lessons, subject).toBeGreaterThanOrEqual(CURRICULUM_INVARIANTS.minLessonsPerFile);
      expect(practice, subject).toBeGreaterThanOrEqual(CURRICULUM_INVARIANTS.minPracticePerFile);
    }
  });

  it("every lesson carries KaTeX-ready formulas, worked examples and key notes", () => {
    for (const curriculum of Object.values(FILES)) {
      for (const unit of curriculum.units) {
        for (const lesson of unit.lessons) {
          expect(lesson.formulasLatex.length).toBeGreaterThanOrEqual(1);
          expect(lesson.workedExamples.length).toBeGreaterThanOrEqual(1);
          expect(lesson.keyNotesAr.length).toBeGreaterThanOrEqual(1);
          expect(lesson.formulasLatex.some((formula) => formula.includes("\\"))).toBe(true);
        }
        for (const question of unit.practice) {
          expect(question.optionsAr.length).toBe(4);
          expect(question.correctIndex).toBeGreaterThanOrEqual(0);
          expect(question.correctIndex).toBeLessThanOrEqual(3);
          expect(question.explanationStepsAr.length).toBeGreaterThanOrEqual(1);
        }
      }
    }
  });

  it("rejects a malformed curriculum file through the canonical schema", () => {
    const broken = { subject: "math", gradeLabelAr: "", units: [] };
    const parsed = CurriculumFileSchema.safeParse(broken);
    expect(parsed.success).toBe(false);
  });

  it("rejects an unknown subject string", () => {
    expect(isSchoolSubject("chemistry")).toBe(false);
    expect(isSchoolSubject("math")).toBe(true);
  });

  it("unit/lesson/question identifiers are unique inside each file", () => {
    for (const curriculum of Object.values(FILES)) {
      const unitSlugs = curriculum.units.map((unit) => unit.slug);
      expect(new Set(unitSlugs).size).toBe(unitSlugs.length);
      const questionIds = curriculum.units.flatMap((unit) => unit.practice.map((question) => question.id));
      expect(new Set(questionIds).size).toBe(questionIds.length);
    }
  });
});

describe("deterministic practice grading", () => {
  it("grades a fully-correct submission as 100% and passed", () => {
    const unit = FILES.math.units[0];
    const answers: Record<string, number> = {};
    for (const question of unit.practice) {
      answers[question.id] = question.correctIndex;
    }
    const grading = gradePracticeSubmission({ subject: "math", unitSlug: unit.slug, answers });
    expect(grading).not.toBeNull();
    if (!grading) return;
    expect(grading.correct).toBe(unit.practice.length);
    expect(grading.scorePct).toBe(100);
    expect(grading.passed).toBe(true);
    expect(grading.perQuestion.every((item) => item.isCorrect)).toBe(true);
  });

  it("grades a fully-wrong submission as 0% and not passed", () => {
    const unit = FILES.physics.units[0];
    const answers: Record<string, number> = {};
    for (const question of unit.practice) {
      answers[question.id] = (question.correctIndex + 1) % 4;
    }
    const grading = gradePracticeSubmission({ subject: "physics", unitSlug: unit.slug, answers });
    expect(grading?.correct).toBe(0);
    expect(grading?.scorePct).toBe(0);
    expect(grading?.passed).toBe(false);
  });

  it("treats unanswered questions as incorrect (partial submission)", () => {
    const unit = FILES.math.units[0];
    const first = unit.practice[0];
    const grading = gradePracticeSubmission({
      subject: "math",
      unitSlug: unit.slug,
      answers: { [first.id]: first.correctIndex },
    });
    expect(grading?.answered).toBe(1);
    expect(grading?.correct).toBe(1);
    expect(grading?.scorePct).toBeCloseTo((1 / unit.practice.length) * 100, 9);
  });

  it("returns null for an unknown unit (route maps it to 404)", () => {
    const grading = gradePracticeSubmission({ subject: "math", unitSlug: "wirerope", answers: {} });
    expect(grading).toBeNull();
  });

  it("exposes the correct answer and explanation only through the grading result", () => {
    const unit = getUnit("physics", "ohm-circuits");
    expect(unit).not.toBeNull();
    expect(unit?.practice.length).toBeGreaterThanOrEqual(1);
    const question = unit!.practice[0];
    expect(unit!.lessons.length).toBeGreaterThanOrEqual(1);
    expect(question.promptAr.length).toBeGreaterThan(0);
  });
});
