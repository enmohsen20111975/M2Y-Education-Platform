import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  buildDiagnosticReport,
  buildDiagnosticSet,
  DIAGNOSTIC_DURATIONS,
  diagnosticQuestionBudget,
  gradeDiagnosticAnswers,
} from "../src/domains/school/question-bank/diagnostic";
import {
  getQuestionBankOverview,
  listQuestionBankQuestions,
} from "../src/domains/school/question-bank/question-bank-service";
import {
  classifyMastery,
  buildRemedialLinks,
  MASTERY_THRESHOLDS,
  filterQuestionBankQuestions,
} from "../src/domains/school/question-bank/types";
import { CurriculumFileSchema } from "../src/domains/school/core/types";
import { QUESTION_BANK_TEXT } from "../src/app/school/question-bank/question-bank-i18n";

/**
 * S4-CHROME verification (clean lessons + 350+ worked examples + question bank):
 * 1. Every one of the 70 lessons carries ≥5 worked examples (≥350 total).
 * 2. New tier-labeled examples are 100% KaTeX-clean (no regressions against
 *    the Fox hygiene rules inside the most-edited field: workedExamples).
 * 3. The bank aggregates ALL 281 canonical MCQs with subject/unit/lesson
 *    metadata, filters deterministically, and builds balanced timed sets.
 * 4. buildDiagnosticReport classifies mastery and emits remedial links.
 * 5. The unit study surface stays clean (no embedded practice panel) and the
 *    gateway routes to /school/question-bank, /school/essay-bank, /school/exams.
 */

const ROOT = path.join(__dirname, "..");
const FILES = [
  "content/school/math/algebra.json",
  "content/school/math/calculus.json",
  "content/school/math/geometry.json",
  "content/school/math/mechanics-math.json",
  "content/school/physics/electricity.json",
  "content/school/physics/electromagnetism.json",
  "content/school/physics/mechanics.json",
  "content/school/physics/modern-physics.json",
] as const;

interface LessonEntry {
  file: string;
  unitSlug: string;
  lessonSlug: string;
  lesson: { workedExamples: Array<{ problemAr: string; stepsAr: string[]; finalAnswerAr: string }>; [k: string]: unknown };
}

function loadLessons(): LessonEntry[] {
  const out: LessonEntry[] = [];
  for (const rel of FILES) {
    const data = JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8")) as {
      units: Array<{ slug: string; lessons: LessonEntry["lesson"][] }>;
    };
    for (const unit of data.units) {
      for (const lesson of unit.lessons) {
        const slug = (lesson as { [k: string]: unknown }).slug;
        expect(typeof slug, `${rel} lesson slug`).toBe("string");
        out.push({ file: path.basename(rel), unitSlug: unit.slug, lessonSlug: slug as string, lesson });
      }
    }
  }
  return out;
}

const RAW_LATEX = /lim_\{|\\frac\{|\\int\b|\\sum_|\\sqrt|\\vec\{|\\theta|\\Delta|\\omega|\\sin|\\cos|\\tan|\\log|\\text\{|\\Rightarrow|\\binom|\\left|\\bar|\\hat|\\varepsilon|\\lambda|\\tau|\\Phi|\\Omega/;
const AR_CLASS = "\u0621-\u064a"; // bare range — embedded as [${AR_CLASS}] exactly like the Fox test
const MIXED_SIN_RE = new RegExp(`(?<![${AR_CLASS}])س(?![${AR_CLASS}])[0-9^\\u00b2\\u00b3+\\-\\u2212=]|[=(]\\s*س(?![${AR_CLASS}])`);

describe("S4 — worked examples scale: ≥350 total, ≥5 per lesson, schema-valid", () => {
  const lessons = loadLessons();

  it("keeps the canonical curriculum contract intact across all 8 files", () => {
    for (const rel of FILES) {
      const raw = JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));
      const parsed = CurriculumFileSchema.safeParse(raw);
      expect(parsed.success, `${rel} must satisfy CurriculumFileSchema`).toBe(true);
    }
    expect(lessons.length).toBe(70);
  });

  it("delivers at least 350 worked examples with a floor of 5 per lesson", () => {
    const total = lessons.reduce((sum, entry) => sum + entry.lesson.workedExamples.length, 0);
    expect(total).toBeGreaterThanOrEqual(350);
    for (const entry of lessons) {
      expect(
        entry.lesson.workedExamples.length,
        `${entry.file}|${entry.lessonSlug} must carry ≥5 worked examples`,
      ).toBeGreaterThanOrEqual(5);
    }
  });

  it("every worked example is structurally complete (problem, steps, final answer)", () => {
    for (const entry of lessons) {
      for (const example of entry.lesson.workedExamples) {
        expect(example.problemAr.length, `${entry.file}|${entry.lessonSlug}`).toBeGreaterThan(3);
        expect(example.stepsAr.length).toBeGreaterThanOrEqual(1);
        expect(example.finalAnswerAr.length).toBeGreaterThan(1);
      }
    }
  });
});

describe("S4 — worked examples KaTeX hygiene inside the expanded field", () => {
  const lessons = loadLessons();

  it("has zero raw LaTeX, odd-$, unicode-math or Arabic-in-math in workedExamples", () => {
    const violations: string[] = [];
    for (const { file, lessonSlug, lesson } of lessons) {
      const texts: string[] = [];
      for (const example of lesson.workedExamples) {
        texts.push(example.problemAr, ...example.stepsAr, example.finalAnswerAr);
      }
      for (const text of texts) {
        const label = `${file}|${lessonSlug}`;
        if (text.split("$").length % 2 === 0) violations.push(`${label} ODD$: ${text.slice(0, 50)}`);
        if (text.includes("**") || text.includes("$$")) violations.push(`${label} MD/$$: ${text.slice(0, 50)}`);
        const outside = text.split(/\$[^$]*\$/).join("");
        if (RAW_LATEX.test(outside)) violations.push(`${label} RAW: ${text.slice(0, 50)}`);
        if (MIXED_SIN_RE.test(text)) violations.push(`${label} MIXED-س: ${text.slice(0, 50)}`);
        for (const segment of text.match(/\$([^$]*)\$/g) ?? []) {
          const inner = segment.slice(1, -1);
          if ((inner.match(/\{/g) ?? []).length !== (inner.match(/\}/g) ?? []).length) {
            violations.push(`${label} BRACE: ${segment.slice(0, 50)}`);
          }
          if (/[²³⁴°√₀₁₂₃₄⁻⁺]/.test(inner)) violations.push(`${label} UNICODE: ${segment.slice(0, 50)}`);
          const bareMath = inner.replace(/\\text\{[^}]*\}/g, "");
          if (new RegExp(AR_CLASS).test(bareMath)) violations.push(`${label} AR-IN-$: ${segment.slice(0, 50)}`);
        }
      }
    }
    expect(violations, violations.slice(0, 8).join("\n")).toEqual([]);
  });

  it("progression labels mark the new tiered examples consistently", () => {
    // Every lesson's later examples include at least one tier label and the
    // ministry-exam idea tier appears across the expanded curriculum.
    const labels = ["[تأسيسي]", "[تطبيقي]", "[امتحاني]"];
    let examTierCount = 0;
    for (const entry of lessons) {
      const labeled = entry.lesson.workedExamples.filter((example) =>
        labels.some((label) => example.problemAr.startsWith(label)),
      );
      expect(labeled.length, `${entry.file}|${entry.lessonSlug} tier labels`).toBeGreaterThanOrEqual(2);
      for (const label of labels) {
        const withLabel = entry.lesson.workedExamples.filter((example) => example.problemAr.startsWith(label));
        expect(withLabel.length, `${entry.file}|${entry.lessonSlug} at most one ${label}`).toBeLessThanOrEqual(1);
      }
      const orderedIndices = labels.map((label) =>
        entry.lesson.workedExamples.findIndex((example) => example.problemAr.startsWith(label)),
      );
      const present = orderedIndices.filter((index) => index >= 0);
      expect([...present].sort((a, b) => a - b)).toEqual(present);
      if (entry.lesson.workedExamples.some((example) => example.problemAr.startsWith("[امتحاني]"))) examTierCount += 1;
    }
    expect(examTierCount).toBeGreaterThanOrEqual(2);
  });
});

describe("S4 — question-bank aggregation & filtering", () => {
  const overview = getQuestionBankOverview();
  const all = listQuestionBankQuestions();

  it("aggregates every canonical MCQ from the 8 packs with full metadata", () => {
    expect(overview.totalQuestions).toBe(281);
    expect(overview.totalUnits).toBe(20);
    expect(overview.totalLessons).toBe(70);
    expect(all.length).toBe(281);
    for (const question of all) {
      expect(["math", "physics"]).toContain(question.subject);
      expect(question.unitSlug.length).toBeGreaterThan(0);
      expect(question.unitTitleAr.length).toBeGreaterThan(0);
      expect(question.optionsAr.length).toBe(4);
      expect(question.correctIndex).toBeGreaterThanOrEqual(0);
      expect(question.correctIndex).toBeLessThanOrEqual(3);
      expect(question.explanationStepsAr.length).toBeGreaterThanOrEqual(1);
    }
    expect(overview.attributedQuestions).toBeGreaterThanOrEqual(250);
    expect(all.filter((question) => question.lessonSlug !== null).length).toBe(overview.attributedQuestions);
    expect(overview.units.every((unit) => unit.questionCount > 0)).toBe(true);
  });

  it("filters by subject, unit, lesson and Arabic-aware search deterministically", () => {
    const math = filterQuestionBankQuestions(all, { subject: "math" });
    expect(math.length).toBeGreaterThan(0);
    expect(math.every((question) => question.subject === "math")).toBe(true);

    const unitSlug = overview.units.find((unit) => unit.subject === "math")!.slug;
    const unitQuestions = filterQuestionBankQuestions(all, { subject: "math", unitSlug });
    expect(unitQuestions.length).toBe(overview.units.find((unit) => unit.slug === unitSlug)!.questionCount);

    const withLesson = all.find((question) => question.lessonSlug !== null)!;
    const lessonQuestions = filterQuestionBankQuestions(all, { subject: withLesson.subject, unitSlug: withLesson.unitSlug, lessonSlug: withLesson.lessonSlug });
    expect(lessonQuestions.length).toBeGreaterThan(0);
    expect(lessonQuestions.every((question) => question.lessonSlug === withLesson.lessonSlug)).toBe(true);

    const search = filterQuestionBankQuestions(all, { query: "أوم" });
    expect(search.length).toBeGreaterThan(0);
    // Repeated calls stay identical (deterministic service path).
    expect(filterQuestionBankQuestions(all, { query: "أوم" }).map((question) => question.id)).toEqual(search.map((question) => question.id));
  });
});

describe("S4 — timed diagnostic set builder", () => {
  const all = listQuestionBankQuestions();

  it("exposes the owner-mandated duration budgets (15/30/45 minutes)", () => {
    expect(DIAGNOSTIC_DURATIONS.map((option) => option.minutes)).toEqual([15, 30, 45]);
    expect(diagnosticQuestionBudget(15)).toBe(12);
    expect(diagnosticQuestionBudget(30)).toBe(24);
    expect(diagnosticQuestionBudget(45)).toBe(36);
  });

  it("builds balanced, unique, deterministic multi-unit mixes", () => {
    for (const { minutes, questions } of DIAGNOSTIC_DURATIONS) {
      const set = buildDiagnosticSet(all, minutes);
      expect(set.length).toBe(questions);
      expect(new Set(set.map((entry) => entry.id)).size).toBe(questions);
      expect(new Set(set.map((entry) => `${entry.subject}|${entry.unitSlug}`)).size).toBeGreaterThanOrEqual(Math.min(10, questions));
      expect(JSON.stringify(buildDiagnosticSet(all, minutes).map((entry) => entry.id))).toBe(JSON.stringify(set.map((entry) => entry.id)));
    }
  });
});

describe("S4 — buildDiagnosticReport: pinpoint weakness classification & remedial plan", () => {
  const all = listQuestionBankQuestions();
  const set = buildDiagnosticSet(all, 30);

  it("grades deterministically and counts unanswered as incorrect", () => {
    const answers: Record<string, number> = {};
    for (const question of set) answers[question.id] = question.correctIndex;
    const outcomes = gradeDiagnosticAnswers(set, answers);
    expect(outcomes.every((outcome) => outcome.isCorrect)).toBe(true);

    const halfAnswers: Record<string, number> = {};
    set.forEach((question, index) => {
      if (index % 2 === 0) halfAnswers[question.id] = question.correctIndex;
    });
    const halfOutcomes = gradeDiagnosticAnswers(set, halfAnswers);
    expect(halfOutcomes.filter((outcome) => outcome.chosenIndex === null).length).toBe(set.length - Math.ceil(set.length / 2));
    expect(halfOutcomes.every((outcome) => outcome.isCorrect === (outcome.chosenIndex !== null))).toBe(true);
  });

  it("classifies mastery exactly at the 80%/50% boundaries", () => {
    expect(classifyMastery(MASTERY_THRESHOLDS.strongMinPct)).toBe("strong");
    expect(classifyMastery(MASTERY_THRESHOLDS.strongMinPct - 0.1)).toBe("needs-review");
    expect(classifyMastery(MASTERY_THRESHOLDS.reviewMinPct)).toBe("needs-review");
    expect(classifyMastery(MASTERY_THRESHOLDS.reviewMinPct - 0.1)).toBe("weakness-hotspot");
    expect(classifyMastery(100)).toBe("strong");
    expect(classifyMastery(0)).toBe("weakness-hotspot");
  });

  it("produces a perfect-score report with an empty remedial plan", () => {
    const answers: Record<string, number> = {};
    for (const question of set) answers[question.id] = question.correctIndex;
    const report = buildDiagnosticReport(set, answers);
    expect(report.scorePct).toBe(100);
    expect(report.remedialPlan).toEqual([]);
    expect(report.units.every((unit) => unit.mastery === "strong")).toBe(true);
  });

  it("pinpoints weakness hotspots with exact accuracy and remedial links", () => {
    const answers: Record<string, number> = {};
    // Wrong answers concentrated in the first third of the mix (multi-unit).
    set.forEach((question, index) => {
      answers[question.id] = index < set.length / 3 ? (question.correctIndex + 1) % 4 : question.correctIndex;
    });
    const report = buildDiagnosticReport(set, answers);
    expect(report.scorePct).toBeLessThan(100);
    expect(report.remedialPlan.length).toBeGreaterThan(0);
    // Weakest-first ordering.
    const planAccuracies = report.remedialPlan.map((action) => action.accuracyPct);
    expect([...planAccuracies].sort((a, b) => a - b)).toEqual(planAccuracies);

    const weakest = report.remedialPlan[0];
    const expected = buildRemedialLinks(weakest.subject, weakest.unitSlug);
    expect(weakest.lessonHref).toBe(`/school/${weakest.subject}/${weakest.unitSlug}`);
    expect(weakest.lessonHref).toBe(expected.lessonHref);
    expect(weakest.cheatsheetHref).toBe("/school/cheatsheets");
    expect(weakest.foundationsHref).toBe("/school/foundations");
    expect(weakest.practiceHref).toBe(`/school/question-bank?subject=${weakest.subject}&unit=${weakest.unitSlug}`);
    expect(["needs-review", "weakness-hotspot"]).toContain(weakest.mastery);

    // Per-unit accuracy math is exact: correct/total over the unit's full mix.
    for (const unit of report.units) {
      const unitQuestions = set.filter((question) => question.subject === unit.subject && question.unitSlug === unit.unitSlug);
      const correct = unitQuestions.filter((question) => answers[question.id] === question.correctIndex).length;
      expect(unit.total).toBe(unitQuestions.length);
      expect(unit.correct).toBe(correct);
      expect(unit.accuracyPct).toBe(Math.round((correct / unitQuestions.length) * 1000) / 10);
      expect(unit.lessons.every((lesson) => lesson.accuracyPct === Math.round((lesson.correct / lesson.total) * 1000) / 10)).toBe(true);
    }
  });
});

describe("S4 — clean study surface & question-bank UI contracts", () => {
  const unitView = fs.readFileSync(path.join(ROOT, "src/app/school/[subject]/[unitSlug]/unit-view.tsx"), "utf8");
  const banner = fs.readFileSync(path.join(ROOT, "src/app/school/[subject]/[unitSlug]/practice-gateway-banner.tsx"), "utf8");
  const qbPage = fs.readFileSync(path.join(ROOT, "src/app/school/question-bank/page.tsx"), "utf8");

  it("removes embedded practice from the unit reading flow", () => {
    expect(unitView).not.toContain("PracticePanel");
    expect(unitView).toContain("PracticeGatewayBanner");
    expect(fs.existsSync(path.join(ROOT, "src/app/school/[subject]/[unitSlug]/practice-panel.tsx"))).toBe(false);
    // The server-graded API surface stays untouched for other consumers/tests.
    expect(fs.existsSync(path.join(ROOT, "src/app/api/v1/school/subjects/[subject]/route.ts"))).toBe(true);
  });

  it("the gateway routes drills, essays and timed exams to their dedicated wings", () => {
    expect(banner).toContain("/school/question-bank?subject=${subject}&unit=${unit.slug}");
    expect(banner).toContain('"/school/essay-bank"');
    expect(banner).toContain('"/school/exams"');
  });

  it("the question-bank page ships the Suspense boundary for query-param reading", () => {
    expect(qbPage).toContain("<Suspense");
    expect(qbPage).toContain("QuestionBankView");
    const view = fs.readFileSync(path.join(ROOT, "src/app/school/question-bank/question-bank-view.tsx"), "utf8");
    expect(view).toContain("useSearchParams");
    expect(view).toContain('searchParams?.get("subject")');
    expect(view).toContain('searchParams?.get("unit")');
  });

  it("keeps the question-bank chrome structurally bilingual", () => {
    for (const [key, pair] of Object.entries(QUESTION_BANK_TEXT)) {
      expect(typeof pair.ar, `ar for ${key}`).toBe("string");
      expect(pair.ar.length, `non-empty ar for ${key}`).toBeGreaterThan(1);
      expect(typeof pair.en, `en for ${key}`).toBe("string");
      expect(pair.en.length, `non-empty en for ${key}`).toBeGreaterThan(1);
    }
  });
});
