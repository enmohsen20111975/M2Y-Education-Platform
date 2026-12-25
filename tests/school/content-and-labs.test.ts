import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CurriculumFileSchema, type CurriculumFile } from "@/domains/school/core/types";
import { getSchoolOverview } from "@/domains/school/core/curriculum-service";
import {
  derivativeAt,
  evalFunction,
  findRoots,
  quadraticVertex,
  trapezoidArea,
} from "@/app/school/labs/math-helpers";
import { projectileResult, trajectoryAt } from "@/app/school/labs/physics-helpers";

/**
 * Wave C2 verification: the expanded school content (≥24 lessons, ≥120 graded
 * questions, per-area richness, global uniqueness, common-mistake notes) and
 * the numeric accuracy of the two Active Learning Labs' pure helpers.
 */

const CONTENT_ROOT = path.join(process.cwd(), "content", "school");
const AREA_FILES: ReadonlyArray<{ area: string; file: string }> = [
  { area: "math/algebra", file: "content/school/math/algebra.json" },
  { area: "math/calculus", file: "content/school/math/calculus.json" },
  { area: "math/geometry", file: "content/school/math/geometry.json" },
  { area: "physics/mechanics", file: "content/school/physics/mechanics.json" },
  { area: "physics/electricity", file: "content/school/physics/electricity.json" },
  { area: "physics/modern-physics", file: "content/school/physics/modern-physics.json" },
];

const FILES: Array<{ area: string; curriculum: CurriculumFile }> = AREA_FILES.map(({ area, file }) => {
  const raw: unknown = JSON.parse(fs.readFileSync(path.join(process.cwd(), file), "utf8"));
  const parsed = CurriculumFileSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error(`Invalid curriculum file ${file}: ${parsed.error.message}`);
  }
  return { area, curriculum: parsed.data };
});

describe("expanded curriculum content (Wave C2)", () => {
  it("reaches at least 24 lessons and 120 graded questions overall", () => {
    const overview = getSchoolOverview();
    expect(overview.totalLessons).toBeGreaterThanOrEqual(24);
    expect(overview.totalPractice).toBeGreaterThanOrEqual(120);
    expect(overview.totalUnits).toBe(12); // canonical 6 files × 2 units — unchanged
  });

  it("gives every subject area 4–5 lessons and ≥20 practice questions", () => {
    for (const { area, curriculum } of FILES) {
      const lessons = curriculum.units.reduce((sum, unit) => sum + unit.lessons.length, 0);
      const practice = curriculum.units.reduce((sum, unit) => sum + unit.practice.length, 0);
      expect(lessons, `${area} lessons`).toBeGreaterThanOrEqual(4);
      expect(lessons, `${area} lessons`).toBeLessThanOrEqual(5);
      expect(practice, `${area} questions`).toBeGreaterThanOrEqual(20);
    }
  });

  it("gives every unit ≥2 lessons and ≥10 questions", () => {
    for (const { curriculum } of FILES) {
      for (const unit of curriculum.units) {
        expect(unit.lessons.length, unit.slug).toBeGreaterThanOrEqual(2);
        expect(unit.practice.length, unit.slug).toBeGreaterThanOrEqual(10);
      }
    }
  });

  it("keeps every lesson rich: objectives, KaTeX formulas, worked examples, notes", () => {
    for (const { curriculum } of FILES) {
      for (const unit of curriculum.units) {
        for (const lesson of unit.lessons) {
          expect(lesson.objectivesAr.length, lesson.slug).toBeGreaterThanOrEqual(2);
          expect(lesson.formulasLatex.length, lesson.slug).toBeGreaterThanOrEqual(3);
          expect(
            lesson.formulasLatex.every((formula) => formula.includes("\\")),
            `${lesson.slug} formulas are KaTeX-ready`,
          ).toBe(true);
          expect(lesson.workedExamples.length, lesson.slug).toBeGreaterThanOrEqual(1);
          expect(lesson.keyNotesAr.length, lesson.slug).toBeGreaterThanOrEqual(2);
        }
      }
    }
  });

  it("flags a common student mistake (خطأ شائع) in every lesson", () => {
    for (const { curriculum } of FILES) {
      for (const unit of curriculum.units) {
        for (const lesson of unit.lessons) {
          expect(
            lesson.keyNotesAr.some((note) => note.includes("خطأ شائع")),
            `${lesson.slug} is missing a common-mistake note`,
          ).toBe(true);
        }
      }
    }
  });

  it("makes every question fully gradable with distinct options and explanations", () => {
    for (const { curriculum } of FILES) {
      for (const unit of curriculum.units) {
        for (const question of unit.practice) {
          expect(question.optionsAr.length).toBe(4);
          expect(new Set(question.optionsAr).size).toBe(4);
          expect(question.correctIndex).toBeGreaterThanOrEqual(0);
          expect(question.correctIndex).toBeLessThanOrEqual(3);
          expect(question.explanationStepsAr.length, question.id).toBeGreaterThanOrEqual(2);
          expect(question.promptAr.length, question.id).toBeGreaterThan(5);
        }
      }
    }
  });

  it("keeps lesson slugs and question ids unique across all six files", () => {
    const lessonSlugs: string[] = [];
    const questionIds: string[] = [];
    for (const { curriculum } of FILES) {
      for (const unit of curriculum.units) {
        lessonSlugs.push(...unit.lessons.map((lesson) => lesson.slug));
        questionIds.push(...unit.practice.map((question) => question.id));
      }
    }
    expect(new Set(lessonSlugs).size).toBe(lessonSlugs.length);
    expect(new Set(questionIds).size).toBe(questionIds.length);
    expect(lessonSlugs.length).toBeGreaterThanOrEqual(24);
    expect(questionIds.length).toBeGreaterThanOrEqual(120);
  });
});

describe("function plotter math helpers", () => {
  it("evaluates each function kind correctly", () => {
    expect(evalFunction("linear", { a: 2, b: 3, c: 0 }, 4)).toBe(11);
    expect(evalFunction("quadratic", { a: 1, b: -5, c: 6 }, 2)).toBe(0);
    expect(evalFunction("cubic", { a: 1, b: 0, c: -1 }, 2)).toBe(6);
    expect(evalFunction("sine", { a: 1, b: 1, c: 0 }, 0)).toBeCloseTo(0, 12);
    expect(evalFunction("cosine", { a: 1, b: 1, c: 0 }, 0)).toBeCloseTo(1, 12);
  });

  it("finds exact quadratic roots analytically", () => {
    const roots = findRoots("quadratic", { a: 1, b: -5, c: 6 }, -10, 10);
    expect(roots).toHaveLength(2);
    expect(roots[0]).toBeCloseTo(2, 9);
    expect(roots[1]).toBeCloseTo(3, 9);
    expect(findRoots("quadratic", { a: 1, b: 0, c: 5 }, -10, 10)).toHaveLength(0);
  });

  it("finds cubic and trig roots numerically inside the window", () => {
    const cubicRoots = findRoots("cubic", { a: 1, b: 0, c: -1 }, -3, 3);
    expect(cubicRoots.map((root) => Number(root.toFixed(6)))).toEqual([-1, 0, 1]);
    const sineRoots = findRoots("sine", { a: 1, b: 1, c: 0 }, 0.01, 7);
    expect(sineRoots).toHaveLength(2); // π and 2π inside (0.01, 7]
    expect(sineRoots[0]).toBeCloseTo(Math.PI, 6);
    expect(sineRoots[1]).toBeCloseTo(2 * Math.PI, 6);
  });

  it("computes the quadratic vertex exactly", () => {
    const vertex = quadraticVertex(1, -2, 1);
    expect(vertex).toEqual({ x: 1, y: 0 });
    expect(quadraticVertex(0, 3, 1)).toBeNull();
    const shifted = quadraticVertex(2, -8, 3);
    expect(shifted?.x).toBeCloseTo(2, 12);
    expect(shifted?.y).toBeCloseTo(-5, 12);
  });

  it("differentiates accurately (central difference)", () => {
    expect(derivativeAt("quadratic", { a: 1, b: -2, c: 1 }, 3)).toBeCloseTo(4, 8);
    expect(derivativeAt("linear", { a: 2, b: 3, c: 0 }, 100)).toBeCloseTo(2, 8);
    expect(derivativeAt("cubic", { a: 1, b: 0, c: 0 }, 2)).toBeCloseTo(12, 8);
    expect(derivativeAt("sine", { a: 1, b: 1, c: 0 }, 0)).toBeCloseTo(1, 6);
    expect(derivativeAt("cosine", { a: 1, b: 1, c: 0 }, 0)).toBeCloseTo(0, 6);
  });

  it("estimates the area under the curve with the trapezoidal rule", () => {
    expect(trapezoidArea("linear", { a: 0, b: 1, c: 0 }, 0, 2, 100)).toBeCloseTo(2, 12);
    expect(trapezoidArea("quadratic", { a: 1, b: 0, c: 0 }, 0, 3, 1000)).toBeCloseTo(9, 4);
    expect(trapezoidArea("linear", { a: 2, b: 0, c: 0 }, 0, 3, 100)).toBeCloseTo(9, 12);
    expect(trapezoidArea("sine", { a: 1, b: 1, c: 0 }, 0, Math.PI, 2000)).toBeCloseTo(2, 3);
  });
});

describe("motion lab physics helpers", () => {
  const INPUT = { v0: 20, angleDeg: 30, g: 10, mass: 2 };

  it("rejects invalid inputs loudly", () => {
    expect(() => projectileResult({ ...INPUT, v0: 0 })).toThrow();
    expect(() => projectileResult({ ...INPUT, g: -9.81 })).toThrow();
    expect(() => projectileResult({ ...INPUT, mass: 0 })).toThrow();
    expect(() => projectileResult({ ...INPUT, angleDeg: 120 })).toThrow();
  });

  it("solves the ideal projectile exactly", () => {
    const result = projectileResult(INPUT, 200);
    expect(result.vx).toBeCloseTo(20 * Math.cos(Math.PI / 6), 12);
    expect(result.vy0).toBeCloseTo(10, 12);
    expect(result.flightTime).toBeCloseTo(2, 12);
    expect(result.maxHeight).toBeCloseTo(5, 12);
    expect(result.range).toBeCloseTo(20 * Math.cos(Math.PI / 6) * 2, 12);
    expect(result.points).toHaveLength(201);
  });

  it("keeps the total mechanical energy constant along the flight", () => {
    const result = projectileResult(INPUT, 200);
    for (const point of result.points) {
      expect(point.ke + point.pe).toBeCloseTo(result.totalEnergy, 6);
    }
  });

  it("starts and lands at ground level with the same speed (symmetry)", () => {
    const result = projectileResult(INPUT, 200);
    const first = result.points[0];
    const last = result.points[result.points.length - 1];
    expect(first.y).toBeCloseTo(0, 9);
    expect(last.y).toBeCloseTo(0, 9);
    expect(first.ke).toBeCloseTo(last.ke, 6);
    expect(last.v).toBeCloseTo(first.v, 9);
  });

  it("interpolates the live trajectory state (used by the animation)", () => {
    const result = projectileResult(INPUT, 200);
    const apex = trajectoryAt(result, result.flightTime / 2);
    expect(apex.y).toBeCloseTo(result.maxHeight, 9);
    expect(apex.vy).toBeCloseTo(0, 9);
    const end = trajectoryAt(result, result.flightTime);
    expect(end.x).toBeCloseTo(result.range, 9);
    const clampedPast = trajectoryAt(result, result.flightTime + 10);
    expect(clampedPast.x).toBeCloseTo(result.range, 9);
  });

  it("does not let mass change the trajectory, only the energies", () => {
    const light = projectileResult({ ...INPUT, mass: 1 }, 50);
    const heavy = projectileResult({ ...INPUT, mass: 8 }, 50);
    expect(heavy.range).toBeCloseTo(light.range, 12);
    expect(heavy.totalEnergy).toBeCloseTo(light.totalEnergy * 8, 9);
  });
});
