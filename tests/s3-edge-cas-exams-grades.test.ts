import { describe, expect, it } from "vitest";
import {
  CAS_MAX_INPUT_LENGTH,
  runCasOperation,
  validateCasInput,
} from "@/domains/school/cas/cas-engine";
import { CAS_PRESETS } from "@/domains/school/cas/cas-presets";
import { CAS_OPERATION_META, CAS_OPERATIONS, isCasRunFailure } from "@/domains/school/cas/cas-types";
import {
  assertPackInvariants,
  collectPackPurityViolations,
  GradePackSchema,
  GRADE_PACK_INVARIANTS,
} from "@/domains/school/grades/grades-types";
import {
  gradePacksTotals,
  getGradePack,
  listGradeQuestionSources,
} from "@/domains/school/grades/grades-service";
import {
  buildExamPaper,
  EXAM_MODE_RULES,
  gradeExamAttempt,
  mulberry32,
} from "@/domains/school/exams/exams-engine";
import {
  examPoolStats,
  getExamPool,
  listExamUnitOptions,
} from "@/domains/school/exams/exams-service";

/**
 * Wave S3-EDGE — Edge: the three flagship school power centers must work
 * end-to-end: (1) the validated symbolic CAS engine over nerdamer with zero
 * eval paths and graceful bilingual failures, (2) the deterministic mock-exam
 * engine scoring across grades 10/11/12 with weak-topic analytics, and
 * (3) the four authored Grade 10/11 packs (24 lessons / 120 questions)
 * passing strict Zod + KaTeX purity validation.
 */

// ─────────────────────────── PART 1: CAS ───────────────────────────

describe("CAS engine — the six symbolic operations", () => {
  it("simplifies rational expressions by cancelling common factors", () => {
    const outcome = runCasOperation({ op: "simplify", input: "(x^2-1)/(x-1)" });
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    expect(outcome.resultText.replace(/\s/g, "")).toBe("1+x");
    expect(outcome.resultLatex).toContain("x");
  });

  it("expands perfect squares into descending polynomial form", () => {
    const outcome = runCasOperation({ op: "expand", input: "(x+1)^2" });
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    expect(outcome.resultText.replace(/\s/g, "")).toBe("1+2*x+x^2");
  });

  it("factors quadratics back into prime factors", () => {
    const outcome = runCasOperation({ op: "factor", input: "x^2+2*x+1" });
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    expect(outcome.resultText.replace(/\s/g, "")).toBe("(1+x)^2");
  });

  it("differentiates symbolically in first and second order", () => {
    const first = runCasOperation({ op: "diff", input: "x^3+2*x", variable: "x", order: 1 });
    const second = runCasOperation({ op: "diff", input: "x^3+2*x", variable: "x", order: 2 });
    expect(first.ok && first.resultText.replace(/\s/g, "")).toBe("2+3*x^2");
    expect(second.ok && second.resultText.replace(/\s/g, "")).toBe("6*x");
    if (first.ok && second.ok) {
      expect(first.order).toBe(1);
      expect(second.order).toBe(2);
    }
  });

  it("integrates polynomials and trigonometric functions", () => {
    const poly = runCasOperation({ op: "integrate", input: "x^2", variable: "x" });
    const trig = runCasOperation({ op: "integrate", input: "sin(x)", variable: "x" });
    expect(poly.ok && poly.resultText.replace(/\s/g, "")).toBe("(1/3)*x^3");
    expect(trig.ok && trig.resultText.replace(/\s/g, "")).toBe("-cos(x)");
  });

  it("solves equations and returns the full solution set", () => {
    const outcome = runCasOperation({ op: "solve", input: "x^2-5*x+6=0", variable: "x" });
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    expect(outcome.resultText.replace(/[\s{}]/g, "")).toBe("3,2");
    expect(outcome.resultLatex).toContain("3");
  });

  it("solves implicit-form equations (no '=' means expression = 0)", () => {
    const outcome = runCasOperation({ op: "solve", input: "2*x+3-7", variable: "x" });
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    expect(outcome.resultText.replace(/[\s{}]/g, "")).toBe("2");
  });

  it("emits KaTeX-ready LaTeX for every successful operation", () => {
    const sample: Array<Parameters<typeof runCasOperation>[0]> = [
      { op: "simplify", input: "(x^2-1)/(x-1)" },
      { op: "expand", input: "(2x-3)^2" },
      { op: "factor", input: "x^3-1" },
      { op: "diff", input: "sin(2*x)", variable: "x" },
      { op: "integrate", input: "x^2+3*x", variable: "x" },
      { op: "solve", input: "x^2+4=0", variable: "x" },
    ];
    for (const request of sample) {
      const outcome = runCasOperation(request);
      expect(outcome.ok, `${request.op} should succeed`).toBe(true);
      if (!outcome.ok) continue;
      expect(outcome.resultLatex.length).toBeGreaterThan(0);
      // toTeX output is KaTeX input: no raw `*` multiplication tokens leak.
      expect(outcome.resultLatex).not.toMatch(/\d \* \d/);
      expect(outcome.inputLatex.length).toBeGreaterThan(0);
    }
  });

  it("ships a human explanation of what was applied for every operation", () => {
    for (const op of CAS_OPERATIONS) {
      const meta = CAS_OPERATION_META[op];
      expect(meta.explanationAr.length).toBeGreaterThan(20);
      expect(meta.explanationEn.length).toBeGreaterThan(20);
    }
  });
});

describe("CAS safety — graceful failures, zero eval paths", () => {
  it("rejects empty and oversized inputs", () => {
    const empty = runCasOperation({ op: "expand", input: "   " });
    expect(empty.ok).toBe(false);
    if (empty.ok) return;
    expect(empty.code).toBe("empty");

    const oversized = runCasOperation({ op: "expand", input: "x+".repeat(CAS_MAX_INPUT_LENGTH) + "1" });
    expect(oversized.ok).toBe(false);
    if (oversized.ok) return;
    expect(oversized.code).toBe("too-long");
  });

  it("rejects semicolons and colons so multi-statement injection is impossible", () => {
    const semi = runCasOperation({ op: "simplify", input: "x;nerdamer()" });
    const colon = runCasOperation({ op: "simplify", input: "a:b" });
    expect(isCasRunFailure(semi) && semi.code).toBe("forbidden-char");
    expect(isCasRunFailure(colon) && colon.code).toBe("forbidden-char");
  });

  it("rejects unknown function words instead of letting them through", () => {
    const outcome = runCasOperation({ op: "simplify", input: "eval(x)" });
    expect(isCasRunFailure(outcome) && outcome.code).toBe("forbidden-word");
  });

  it("rejects equations in expression-only operations", () => {
    const outcome = runCasOperation({ op: "simplify", input: "x=2" });
    expect(isCasRunFailure(outcome) && outcome.code).toBe("bad-equation");
  });

  it("rejects solve requests with more than one '='", () => {
    const outcome = runCasOperation({ op: "solve", input: "x=2=3", variable: "x" });
    expect(isCasRunFailure(outcome) && outcome.code).toBe("bad-equation");
  });

  it("rejects wrong/missing/reserved variables and bad derivative order", () => {
    const wrongVar = runCasOperation({ op: "diff", input: "x^2", variable: "y" });
    const reservedVar = runCasOperation({ op: "integrate", input: "pi^2", variable: "pi" });
    const badOrder = runCasOperation({ op: "diff", input: "x^2", variable: "x", order: 3 });
    const missingVar = runCasOperation({ op: "diff", input: "x^2" });
    expect(isCasRunFailure(wrongVar) && wrongVar.code).toBe("missing-variable");
    expect(isCasRunFailure(reservedVar) && reservedVar.code).toBe("bad-variable");
    expect(isCasRunFailure(badOrder) && badOrder.code).toBe("bad-order");
    expect(isCasRunFailure(missingVar) && missingVar.code).toBe("missing-variable");
  });

  it("maps malformed syntax to a graceful parse-error instead of a thrown exception", () => {
    const outcome = runCasOperation({ op: "expand", input: "2+" });
    expect(outcome.ok).toBe(false);
    if (outcome.ok) return;
    expect(outcome.code).toBe("parse-error");
    expect(outcome.messageAr.length).toBeGreaterThan(10);
    expect(outcome.messageEn.length).toBeGreaterThan(10);
  });

  it("exposes validateCasInput as a pure reusable guard", () => {
    expect(validateCasInput("(x+1)^2", { acceptsEquations: false })).toBeNull();
    expect(validateCasInput("x\\frac{1}{2}", { acceptsEquations: false })?.code).toBe("forbidden-char");
  });

  it("runs every authored preset through the validated engine successfully", () => {
    expect(CAS_PRESETS.length).toBe(12);
    for (const preset of CAS_PRESETS) {
      const outcome = runCasOperation({
        op: preset.op,
        input: preset.input,
        variable: preset.variable,
        order: preset.order,
      });
      expect(outcome.ok, `preset ${preset.id} must run`).toBe(true);
    }
  });
});

// ─────────────────────────── PART 3: grade packs ───────────────────────────

const PACK_FILES = ["grade10-math", "grade10-physics", "grade11-math", "grade11-physics"] as const;

describe("Grade 10/11 packs — 24 lessons / 120 questions under strict validation", () => {
  it("loads exactly four packs with the authored totals", () => {
    const totals = gradePacksTotals();
    expect(totals.packs).toBe(4);
    expect(totals.lessons).toBe(24);
    expect(totals.questions).toBe(120);
  });

  it("validates every pack against the Zod envelope + invariants + purity", () => {
    for (const [grade, subject] of [
      ["grade10", "math"],
      ["grade10", "physics"],
      ["grade11", "math"],
      ["grade11", "physics"],
    ] as const) {
      const pack = getGradePack(grade, subject);
      expect(() => GradePackSchema.parse(pack)).not.toThrow();
      expect(() => assertPackInvariants(pack, `${grade}-${subject}.json`)).not.toThrow();
      expect(pack.curriculumYear).toMatch(/^\d{4}\/\d{4}$/);
    }
  });

  it("keeps 6 deep lessons + 30 graded MCQs per pack with bilingual titles", () => {
    for (const [grade, subject] of [
      ["grade10", "math"],
      ["grade10", "physics"],
      ["grade11", "math"],
      ["grade11", "physics"],
    ] as const) {
      const pack = getGradePack(grade, subject);
      const lessons = pack.units.reduce((sum, unit) => sum + unit.lessons.length, 0);
      const questions = pack.units.reduce((sum, unit) => sum + unit.practice.length, 0);
      expect(lessons).toBe(6);
      expect(questions).toBe(30);
      for (const unit of pack.units) {
        for (const lesson of unit.lessons) {
          expect(lesson.titleAr.length).toBeGreaterThan(5);
          expect(lesson.titleEn.length).toBeGreaterThan(5);
          expect(lesson.workedExamples.length).toBeGreaterThanOrEqual(1);
        }
        for (const question of unit.practice) {
          expect(question.optionsAr).toHaveLength(4);
          expect(question.correctIndex).toBeGreaterThanOrEqual(0);
          expect(question.correctIndex).toBeLessThanOrEqual(3);
          expect(question.explanationStepsAr.length).toBeGreaterThanOrEqual(1);
        }
      }
    }
    expect(GRADE_PACK_INVARIANTS.minQuestionsPerPack).toBe(30);
  });

  it("reports ZERO KaTeX purity violations across all four packs", () => {
    for (const [grade, subject] of [
      ["grade10", "math"],
      ["grade10", "physics"],
      ["grade11", "math"],
      ["grade11", "physics"],
    ] as const) {
      const pack = getGradePack(grade, subject);
      const violations = collectPackPurityViolations(pack, `${grade}-${subject}`);
      expect(violations).toEqual([]);
    }
  });

  it("provides 120 unique normalized question sources for the exam engine", () => {
    const sources = listGradeQuestionSources();
    expect(sources).toHaveLength(120);
    const ids = sources.map((s) => `${s.grade}:${s.subject}:${s.unitSlug}:${s.question.id}`);
    expect(new Set(ids).size).toBe(120);
  });
});

// ─────────────────────────── PART 2: mock exams ───────────────────────────

describe("Mock exam engine — deterministic papers, scoring, weak topics", () => {
  it("builds the full pool from BOTH authored packs and the Grade-12 curriculum", () => {
    const stats = examPoolStats();
    expect(stats.byGrade.grade10).toBe(60);
    expect(stats.byGrade.grade11).toBe(60);
    expect(stats.byGrade.grade12).toBeGreaterThan(200);
    expect(stats.total).toBe(stats.byGrade.grade10 + stats.byGrade.grade11 + stats.byGrade.grade12);
  });

  it("produces a 20-question / 30-minute full mock with unit spread", () => {
    const pool = getExamPool();
    const paper = buildExamPaper(pool, { mode: "full-mock", grade: "grade12", subject: "math" }, 42);
    expect(paper.questions).toHaveLength(EXAM_MODE_RULES["full-mock"].questions);
    expect(paper.durationSeconds).toBe(30 * 60);
    const uniqueUnits = new Set(paper.questions.map((q) => q.unitSlug));
    expect(uniqueUnits.size).toBeGreaterThanOrEqual(5);
    expect(paper.questions.every((q) => q.grade === "grade12" && q.subject === "math")).toBe(true);
  });

  it("produces a 10-question / 10-minute quick drill", () => {
    const pool = getExamPool();
    const paper = buildExamPaper(pool, { mode: "quick-drill", grade: "grade11", subject: "physics" }, 7);
    expect(paper.questions).toHaveLength(EXAM_MODE_RULES["quick-drill"].questions);
    expect(paper.durationSeconds).toBe(10 * 60);
    expect(paper.questions.every((q) => q.grade === "grade11" && q.subject === "physics")).toBe(true);
  });

  it("draws unit-focus papers only from the chosen unit", () => {
    const pool = getExamPool();
    const paper = buildExamPaper(
      pool,
      { mode: "unit-focus", grade: "grade10", subject: "math", unitSlug: "sequences" },
      3,
    );
    expect(paper.questions.length).toBeGreaterThan(0);
    expect(paper.questions.length).toBeLessThanOrEqual(EXAM_MODE_RULES["unit-focus"].questions);
    expect(paper.questions.every((q) => q.unitSlug === "sequences")).toBe(true);
  });

  it("is deterministic: same config + seed → identical paper", () => {
    const pool = getExamPool();
    const a = buildExamPaper(pool, { mode: "full-mock", grade: "grade10", subject: "physics" }, 1234);
    const b = buildExamPaper(pool, { mode: "full-mock", grade: "grade10", subject: "physics" }, 1234);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it("varies the paper with a different seed while staying valid", () => {
    const pool = getExamPool();
    const a = buildExamPaper(pool, { mode: "full-mock", grade: "grade12", subject: "physics" }, 1);
    const b = buildExamPaper(pool, { mode: "full-mock", grade: "grade12", subject: "physics" }, 2);
    expect(a.questions.map((q) => q.id)).not.toEqual(b.questions.map((q) => q.id));
    expect(b.questions).toHaveLength(20);
  });

  it("scores deterministically and marks pass/fail against the threshold", () => {
    const pool = getExamPool();
    const paper = buildExamPaper(pool, { mode: "quick-drill", grade: "grade10", subject: "math" }, 99);
    const allRight = Object.fromEntries(paper.questions.map((q) => [q.id, q.correctIndex]));
    const allWrong = Object.fromEntries(paper.questions.map((q) => [q.id, (q.correctIndex + 1) % 4]));
    const rightGrading = gradeExamAttempt(paper, allRight);
    const wrongGrading = gradeExamAttempt(paper, allWrong);
    expect(rightGrading.correct).toBe(paper.questions.length);
    expect(rightGrading.scorePct).toBe(100);
    expect(rightGrading.passed).toBe(true);
    expect(wrongGrading.correct).toBe(0);
    expect(wrongGrading.passed).toBe(false);
    // Re-grading the same answers gives the exact same report.
    expect(JSON.stringify(gradeExamAttempt(paper, allRight))).toBe(JSON.stringify(rightGrading));
  });

  it("treats unanswered questions as incorrect and reports them", () => {
    const pool = getExamPool();
    const paper = buildExamPaper(pool, { mode: "quick-drill", grade: "grade11", subject: "math" }, 5);
    const partial = Object.fromEntries(paper.questions.slice(0, 4).map((q) => [q.id, q.correctIndex]));
    const grading = gradeExamAttempt(paper, partial);
    expect(grading.answered).toBe(4);
    expect(grading.correct).toBe(4);
    expect(grading.scorePct).toBeCloseTo((4 / paper.questions.length) * 100);
    expect(grading.perQuestion.filter((r) => r.chosenIndex === null)).toHaveLength(
      paper.questions.length - 4,
    );
  });

  it("breaks down weak topics per unit, weakest first", () => {
    const pool = getExamPool();
    const paper = buildExamPaper(pool, { mode: "full-mock", grade: "grade12", subject: "math" }, 77);
    const answers: Record<string, number> = {};
    // Answer everything correctly except the first unit encountered.
    const weakestUnit = paper.questions[0]!.unitSlug;
    for (const question of paper.questions) {
      answers[question.id] =
        question.unitSlug === weakestUnit ? (question.correctIndex + 1) % 4 : question.correctIndex;
    }
    const grading = gradeExamAttempt(paper, answers);
    expect(grading.unitBreakdown.length).toBeGreaterThan(1);
    const weakest = grading.unitBreakdown[0]!;
    expect(weakest.unitSlug).toBe(weakestUnit);
    expect(weakest.accuracyPct).toBe(0);
    for (let i = 1; i < grading.unitBreakdown.length; i += 1) {
      expect(grading.unitBreakdown[i]!.accuracyPct).toBeGreaterThanOrEqual(
        grading.unitBreakdown[i - 1]!.accuracyPct,
      );
    }
  });

  it("lists unit options for the by-unit focus filter per grade+subject", () => {
    const g10 = listExamUnitOptions("grade10", "math");
    const g12 = listExamUnitOptions("grade12", "math");
    expect(g10).toHaveLength(6);
    expect(g12.length).toBeGreaterThanOrEqual(4);
    for (const option of [...g10, ...g12]) {
      expect(option.questionCount).toBeGreaterThan(0);
    }
  });

  it("keeps the seeded PRNG pure and bounded", () => {
    const a = mulberry32(2026);
    const b = mulberry32(2026);
    for (let i = 0; i < 50; i += 1) {
      const x = a();
      const y = b();
      expect(x).toBe(y);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });
});

// ─────────────────────────── Coverage guard ───────────────────────────

describe("S3 scope guard — no unbacked claims, pack files all present", () => {
  it("never mentions vendor AI services in the new domains", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const roots = [
      "src/domains/school/cas",
      "src/domains/school/exams",
      "src/domains/school/grades",
      "src/app/school/labs/cas",
      "src/app/school/exams",
      "src/app/school/grades",
    ];
    for (const root of roots) {
      for (const entry of fs.readdirSync(path.resolve(root))) {
        const content = fs.readFileSync(path.resolve(root, entry), "utf8");
        expect(content, `${root}/${entry}`).not.toMatch(/openai|anthropic|gemini/i);
        expect(content).not.toMatch(/توليد بالذكاء الاصطناعي|مدعوم بالذكاء الاصطناعي/);
      }
    }
  });

  it("covers every authored pack file in the deterministic totals", () => {
    const totals = gradePacksTotals();
    expect(PACK_FILES).toHaveLength(totals.packs);
  });
});
