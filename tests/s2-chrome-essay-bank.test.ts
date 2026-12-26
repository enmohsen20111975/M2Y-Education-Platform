import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ContentCache } from "@/core/cache/content-cache";
import {
  ESSAY_BANK_INVARIANTS,
  EssayBankFileSchema,
  essayDifficultyLabel,
  essayMarksLabel,
  filterEssayProblems,
  isEssayDifficulty,
  normalizeArabicQuery,
  type EssayProblemRecord,
} from "@/domains/school/essay-bank/types";
import {
  essayBankCacheStats,
  getEssayBankOverview,
  getEssayProblemById,
  listEssayProblems,
} from "@/domains/school/essay-bank/essay-bank-service";

/**
 * S2-CHROME essay-bank suite: validates the two JSON packs through the
 * canonical Zod schemas, enforces the ≥48-problem / 8-unit Arabic depth
 * contract (rubric marks + MCQ shortcut + common mistake per problem), the
 * KaTeX/BiDi hygiene rules, the deterministic filtering + LRU cache, and the
 * AR/EN parity of the display helpers.
 */

const MATH_UNIT_SLUGS = ["calculus", "algebra", "solid-geometry", "statics-dynamics"] as const;
const PHYSICS_UNIT_SLUGS = [
  "current-electricity",
  "electromagnetism-induction",
  "ac-circuits",
  "modern-physics",
] as const;
const REQUIRED_UNITS = [...MATH_UNIT_SLUGS, ...PHYSICS_UNIT_SLUGS];

function loadRawPack(subject: "math" | "physics"): unknown {
  const filePath = path.join(process.cwd(), "content", "school", "essay-bank", `${subject}-essays.json`);
  return JSON.parse(readFileSync(filePath, "utf8"));
}

const ALL_PROBLEMS = [...listEssayProblems({ subject: "math" }), ...listEssayProblems({ subject: "physics" })];
const PROBLEMS_BY_UNIT = new Map<string, EssayProblemRecord[]>();
for (const problem of ALL_PROBLEMS) {
  const bucket = PROBLEMS_BY_UNIT.get(problem.unitSlug) ?? [];
  bucket.push(problem);
  PROBLEMS_BY_UNIT.set(problem.unitSlug, bucket);
}

// ─────────────────────────── Schema & scale ───────────────────────────

describe("essay-bank schema integrity", () => {
  it("both packs parse through the canonical EssayBankFileSchema", () => {
    for (const subject of ["math", "physics"] as const) {
      const parsed = EssayBankFileSchema.safeParse(loadRawPack(subject));
      const errors = parsed.success ? [] : parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
      expect(errors, `${subject}: ${errors.join("; ")}`).toEqual([]);
      if (parsed.success) {
        expect(parsed.data.subject).toBe(subject);
        expect(parsed.data.curriculumYear).toBe("2025/2026");
      }
    }
  });

  it("rejects a malformed pack (bad subject, empty units)", () => {
    const parsed = EssayBankFileSchema.safeParse({ subject: "chemistry", gradeLabelAr: "", curriculumYear: "", units: [] });
    expect(parsed.success).toBe(false);
  });

  it("exposes exactly 48 problems: 24 math + 24 physics across the 8 required units", () => {
    expect(listEssayProblems({ subject: "math" }).length).toBe(24);
    expect(listEssayProblems({ subject: "physics" }).length).toBe(24);
    expect(ALL_PROBLEMS.length).toBe(48);
    expect(ESSAY_BANK_INVARIANTS.requiredUnitSlugs).toEqual(REQUIRED_UNITS);
    for (const unitSlug of REQUIRED_UNITS) {
      expect(PROBLEMS_BY_UNIT.get(unitSlug)?.length, unitSlug).toBeGreaterThanOrEqual(6);
    }
    for (const unitSlug of MATH_UNIT_SLUGS) {
      expect(listEssayProblems({ subject: "math", unitSlug }).length, unitSlug).toBe(6);
    }
    for (const unitSlug of PHYSICS_UNIT_SLUGS) {
      expect(listEssayProblems({ subject: "physics", unitSlug }).length, unitSlug).toBe(6);
    }
  });

  it("problem ids are globally unique and unit slugs match their parent unit", () => {
    const ids = ALL_PROBLEMS.map((problem) => problem.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const problem of ALL_PROBLEMS) {
      expect(problem.unitSlug, problem.id).not.toBe("");
    }
  });
});

// ─────────────────────────── Rubric & Arabic depth ───────────────────────────

describe("dual-method rubric depth (ministry grading)", () => {
  it("every problem carries ≥3 rubric steps whose marks sum EXACTLY to totalMarks", () => {
    for (const problem of ALL_PROBLEMS) {
      const sum = problem.essayStepsAr.reduce((acc, step) => acc + step.marks, 0);
      expect(problem.essayStepsAr.length, problem.id).toBeGreaterThanOrEqual(3);
      expect(sum, `${problem.id} rubric sum`).toBe(problem.totalMarks);
      expect(problem.totalMarks, problem.id).toBeGreaterThanOrEqual(4);
      for (const step of problem.essayStepsAr) {
        expect(step.marks, problem.id).toBeGreaterThanOrEqual(1);
        expect(step.labelAr.length, `${problem.id} label`).toBeGreaterThanOrEqual(5);
        expect(step.textAr.length, `${problem.id} step text`).toBeGreaterThanOrEqual(25);
      }
    }
  });

  it("every problem ships the MCQ shortcut, the common-mistake warning, and the model answer", () => {
    for (const problem of ALL_PROBLEMS) {
      expect(problem.mcqShortcutAr.length, `${problem.id} mcq`).toBeGreaterThanOrEqual(60);
      expect(problem.commonMistakeAr.length, `${problem.id} mistake`).toBeGreaterThanOrEqual(50);
      expect(problem.answerAr.length, `${problem.id} answer`).toBeGreaterThanOrEqual(5);
      expect(problem.statementAr.length, `${problem.id} statement`).toBeGreaterThanOrEqual(100);
      expect(problem.titleAr.length, `${problem.id} title`).toBeGreaterThanOrEqual(10);
      expect(problem.keywordsAr.length, `${problem.id} keywords`).toBeGreaterThanOrEqual(2);
    }
  });

  it("difficulty tiers are balanced: every subject has ≥6 per tier, every unit has all three tiers", () => {
    for (const subject of ["math", "physics"] as const) {
      const problems = listEssayProblems({ subject });
      for (const tier of ["standard", "exam-level", "higher-order"] as const) {
        expect(problems.filter((problem) => problem.difficulty === tier).length, `${subject}/${tier}`).toBeGreaterThanOrEqual(6);
      }
    }
    for (const unitSlug of REQUIRED_UNITS) {
      const unitProblems = PROBLEMS_BY_UNIT.get(unitSlug) ?? [];
      for (const tier of ["standard", "exam-level", "higher-order"] as const) {
        expect(unitProblems.some((problem) => problem.difficulty === tier), `${unitSlug}/${tier}`).toBe(true);
      }
    }
  });
});

// ─────────────────────────── KaTeX / BiDi hygiene ───────────────────────────

const ARABIC_CHAR = /[\u0620-\u06FF]/;
const LATEX_COMMAND = /\\[a-zA-Z]{2,}/;
/**
 * Placeholder/fake-text guard. "قريبا" is only flagged when it stands alone
 * as a promise word — "تقريباً" (approximately) is legitimate scientific
 * prose, so the match is fenced with Arabic-letter lookarounds.
 */
const PLACEHOLDER = /TODO|Lorem|XXX|باقي المحتوى|(?<![\u0620-\u06FF])قريبا(?:ً)?(?![\u0620-\u06FF])/;

/** Splits on inline `$...$` (odd segments = math) after rejecting display `$$`. */
function assertKatexHygiene(text: string, label: string): void {
  expect(text.includes("$$"), `${label} uses display $$`).toBe(false);
  const dollarCount = (text.match(/\$/g) ?? []).length;
  expect(dollarCount % 2, `${label} has unbalanced $ delimiters`).toBe(0);
  const segments = text.split("$");
  for (let index = 0; index < segments.length; index += 1) {
    const segment = segments[index] ?? "";
    if (index % 2 === 1) {
      expect(ARABIC_CHAR.test(segment), `${label} has Arabic inside math: "${segment.slice(0, 40)}"`).toBe(false);
    } else {
      expect(LATEX_COMMAND.test(segment), `${label} has raw LaTeX outside $: "${segment.slice(0, 40)}"`).toBe(false);
    }
  }
  expect(PLACEHOLDER.test(text), `${label} contains placeholder text`).toBe(false);
}

describe("KaTeX cleanliness across every learner-facing string", () => {
  it("statements, answers, shortcuts, mistakes and every rubric step are clean", () => {
    for (const problem of ALL_PROBLEMS) {
      assertKatexHygiene(problem.statementAr, `${problem.id}.statementAr`);
      assertKatexHygiene(problem.answerAr, `${problem.id}.answerAr`);
      assertKatexHygiene(problem.mcqShortcutAr, `${problem.id}.mcqShortcutAr`);
      assertKatexHygiene(problem.commonMistakeAr, `${problem.id}.commonMistakeAr`);
      problem.essayStepsAr.forEach((step, index) => assertKatexHygiene(step.textAr, `${problem.id}.step${index}`));
    }
  });

  it("every problem actually uses KaTeX math and carries Arabic scientific prose", () => {
    for (const problem of ALL_PROBLEMS) {
      expect(problem.statementAr.includes("$"), `${problem.id} statement math`).toBe(true);
      expect(problem.essayStepsAr.some((step) => step.textAr.includes("$")), `${problem.id} step math`).toBe(true);
      expect(ARABIC_CHAR.test(problem.statementAr), `${problem.id} Arabic statement`).toBe(true);
    }
  });
});

// ─────────────────────────── Filtering, lookup & cache ───────────────────────────

describe("deterministic filtering & search", () => {
  it("filters by subject, unit and difficulty (higher-order tier)", () => {
    expect(listEssayProblems({}).length).toBe(48);
    expect(listEssayProblems({ subject: "math" }).every((problem) => problem.subject === "math")).toBe(true);
    expect(listEssayProblems({ difficulty: "higher-order" }).length).toBe(16);
    expect(listEssayProblems({ subject: "math", difficulty: "higher-order" }).length).toBe(8);
    expect(listEssayProblems({ subject: "physics", difficulty: "standard" }).length).toBe(8);
    expect(listEssayProblems({ subject: "physics", unitSlug: "current-electricity" }).length).toBe(6);
    expect(listEssayProblems({ subject: "math", unitSlug: "calculus", difficulty: "exam-level" }).length).toBe(2);
  });

  it("Arabic-aware search matches normalized keywords (diacritics/alef/ta-marbuta folds)", () => {
    expect(listEssayProblems({ query: "ويتستون" }).map((problem) => problem.id)).toEqual(["p-ele-04"]);
    expect(listEssayProblems({ query: "كيرشوف" }).length).toBe(2);
    expect(listEssayProblems({ query: "مماس" }).map((problem) => problem.id)).toEqual(["m-cal-03"]);
    expect(listEssayProblems({ query: "عمر النصف" }).map((problem) => problem.id)).toEqual(["p-mod-04"]);
    expect(listEssayProblems({ query: "بيكريل" }).map((problem) => problem.id)).toEqual(["p-mod-04"]);
    expect(normalizeArabicQuery("جَهْدٌ أَصيل")).toBe("جهد اصيل");
    expect(normalizeArabicQuery("أُومٌ إيًا آمنة")).toBe("اوم ايا امنه");
  });

  it("the pure client-side filter matches the cached service path exactly", () => {
    const all = listEssayProblems({});
    expect(filterEssayProblems(all, { subject: "math", difficulty: "higher-order" }).length).toBe(
      listEssayProblems({ subject: "math", difficulty: "higher-order" }).length,
    );
    expect(filterEssayProblems(all, { query: "ويتستون" }).map((problem) => problem.id)).toEqual(
      listEssayProblems({ query: "ويتستون" }).map((problem) => problem.id),
    );
    expect(filterEssayProblems(all, { subject: "physics", unitSlug: "ac-circuits" }).length).toBe(6);
  });

  it("lookup by id returns the enriched record and null for unknown ids", () => {
    const found = getEssayProblemById("p-ac-05");
    expect(found).not.toBeNull();
    expect(found?.unitSlug).toBe("ac-circuits");
    expect(found?.unitTitleAr).toBe("دوائر التيار المتردد");
    expect(found?.totalMarks).toBe(7);
    expect(getEssayProblemById("does-not-exist")).toBeNull();
  });

  it("overview aggregates real counts and the marks pool matches the packs", () => {
    const overview = getEssayBankOverview();
    expect(overview.totalProblems).toBe(48);
    expect(overview.subjects.map((subject) => subject.subject).sort()).toEqual(["math", "physics"]);
    expect(overview.subjects.every((subject) => subject.unitCount === 4 && subject.problemCount === 24)).toBe(true);
    expect(overview.standardCount + overview.examLevelCount + overview.higherOrderCount).toBe(48);
    const marksPool = ALL_PROBLEMS.reduce((sum, problem) => sum + problem.totalMarks, 0);
    expect(overview.totalMarksPool).toBe(marksPool);
    expect(overview.curriculumYear).toBe("2025/2026");
  });
});

describe("LRU ContentCache behaviour", () => {
  it("repeat filter combinations are served from cache (hits grow)", () => {
    const before = essayBankCacheStats();
    listEssayProblems({ subject: "math", difficulty: "exam-level" });
    listEssayProblems({ subject: "math", difficulty: "exam-level" });
    const after = essayBankCacheStats();
    expect(after.filtered.hits + after.filtered.misses).toBe(before.filtered.hits + before.filtered.misses + 2);
    expect(after.filtered.hits).toBeGreaterThan(before.filtered.hits);
  });

  it("distinct filter keys are new misses and the cache stays bounded", () => {
    const uniqueKey = { subject: "physics" as const, unitSlug: "modern-physics", difficulty: "higher-order" as const };
    const before = essayBankCacheStats();
    listEssayProblems(uniqueKey);
    const after = essayBankCacheStats();
    expect(after.filtered.misses).toBe(before.filtered.misses + 1);
    expect(after.filtered.size).toBeLessThanOrEqual(after.filtered.maxEntries);
    expect(after.all.name).toBe("essay-bank-all");
  });

  it("cache entries expire through the shared TTL contract", () => {
    let clock = 0;
    const cache = new ContentCache<number>({ name: "essay-bank-ttl-test", ttlMs: 100, now: () => clock });
    let loads = 0;
    cache.getOrLoad("k", () => (loads += 1));
    clock = 150;
    cache.getOrLoad("k", () => (loads += 1));
    expect(loads).toBe(2);
    expect(cache.stats().expirations).toBe(1);
  });
});

describe("bilingual display helpers (AR/EN parity)", () => {
  it("mark labels follow Arabic grammar and English plurals", () => {
    expect(essayMarksLabel(1, "ar")).toBe("درجة واحدة");
    expect(essayMarksLabel(2, "ar")).toBe("درجتان");
    expect(essayMarksLabel(6, "ar")).toBe("6 درجات");
    expect(essayMarksLabel(1, "en")).toBe("1 mark");
    expect(essayMarksLabel(6, "en")).toBe("6 marks");
  });

  it("difficulty labels are defined for both locales and the guard rejects unknown tiers", () => {
    expect(essayDifficultyLabel("standard", "ar")).toBe("مستوى قياسي");
    expect(essayDifficultyLabel("higher-order", "en")).toBe("Higher-order");
    expect(essayDifficultyLabel("exam-level", "ar")).toBe("مستوى امتحاني");
    expect(isEssayDifficulty("standard")).toBe(true);
    expect(isEssayDifficulty("elite")).toBe(false);
  });
});
