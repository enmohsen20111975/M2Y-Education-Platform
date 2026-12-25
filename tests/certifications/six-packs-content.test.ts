import { readFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import { describe, expect, it } from "vitest";
import { lessonBlockSchema } from "@/domains/certifications/content-schema";

/**
 * CERT-ALL-CONTENT quality gate: validates every JSON file across the six
 * certification packs (cama, cre, pmp, six-sigma, mlt, crl) with strict Zod
 * schemas, reuses the canonical lessonBlockSchema from the certifications
 * domain, and enforces commercial minimums, global uniqueness, module-slug
 * referential integrity and balanced KaTeX delimiters — so the packs load
 * cleanly on main and render seamlessly with the KaTeX/BiDi engine.
 *
 * HARVEST-CERT-DEEP raised the lesson/question minimums for the harvested
 * packs (cama, cre, pmp, six-sigma) after merging the staged 24-section
 * scientific reference corpus; mlt/crl are untouched by that wave and keep
 * their original minimums.
 */

const PACKS = ["cama", "cre", "pmp", "six-sigma", "mlt", "crl"] as const;

const MINIMUMS: Record<(typeof PACKS)[number], {
  modules: number; lessons: number; questions: number;
  flashcards: number; formulas: number; caseStudies: number; cheatsheets: number;
}> = {
  cama: { modules: 4, lessons: 20, questions: 66, flashcards: 20, formulas: 6, caseStudies: 3, cheatsheets: 4 },
  cre: { modules: 5, lessons: 34, questions: 107, flashcards: 20, formulas: 10, caseStudies: 3, cheatsheets: 4 },
  pmp: { modules: 3, lessons: 20, questions: 68, flashcards: 20, formulas: 8, caseStudies: 3, cheatsheets: 4 },
  "six-sigma": { modules: 5, lessons: 22, questions: 74, flashcards: 20, formulas: 8, caseStudies: 3, cheatsheets: 4 },
  mlt: { modules: 4, lessons: 8, questions: 30, flashcards: 20, formulas: 6, caseStudies: 3, cheatsheets: 4 },
  crl: { modules: 4, lessons: 8, questions: 30, flashcards: 20, formulas: 6, caseStudies: 3, cheatsheets: 4 },
};

// ─────────────────────────── Schemas ───────────────────────────

const manifestSchema = z.object({
  slug: z.string().min(2),
  code: z.string().min(2),
  track: z.enum(["reliability", "management"]),
  titleAr: z.string().min(5),
  titleEn: z.string().min(5),
  issuingBody: z.string().min(3),
  badgeColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "badgeColor must be #RRGGBB"),
  summaryAr: z.string().min(50),
  summaryEn: z.string().min(50),
  targetAudienceAr: z.string().min(20),
  examInfo: z.object({
    questionsCount: z.number().int().min(10),
    durationMin: z.number().int().min(30),
    passScore: z.number().int().min(50).max(100),
    formatAr: z.string().min(10),
  }),
  pricing: z.object({
    displayPriceAr: z.string().min(3),
    displayPriceEn: z.string().min(3),
    productSlug: z.literal("CERTIFICATIONS"),
  }),
  freePreviewLessons: z.literal(2),
});

const lessonSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/, "lesson slug must be kebab-case"),
  titleAr: z.string().min(5),
  titleEn: z.string().min(5),
  estimatedMinutes: z.number().int().min(20).max(240),
  summaryAr: z.string().min(30),
  blocks: z.array(lessonBlockSchema).min(5),
});

const moduleSchema = z.object({
  index: z.number().int().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  titleAr: z.string().min(5),
  titleEn: z.string().min(5),
  weightPercent: z.number().min(0).max(100).optional(),
  summaryAr: z.string().min(20),
  lessons: z.array(lessonSchema).min(1),
});

const modulesFileSchema = z.object({ modules: z.array(moduleSchema).min(1) });

const questionSchema = z.object({
  id: z.string().min(5),
  moduleSlug: z.string().min(3),
  difficulty: z.enum(["foundation", "exam", "hard"]),
  textAr: z.string().min(20),
  options: z.tuple([z.string().min(1), z.string().min(1), z.string().min(1), z.string().min(1)]),
  correctIndex: z.number().int().min(0).max(3),
  explanationAr: z.string().min(60),
  reference: z.string().min(15),
});

const flashcardSchema = z.object({
  id: z.string().min(5),
  moduleSlug: z.string().min(3),
  frontAr: z.string().min(5),
  backAr: z.string().min(10),
  termEn: z.string().min(2).optional(),
});

const formulaVariableSchema = z.object({
  symbol: z.string().min(1),
  meaning: z.string().min(2),
  unit: z.string().min(1).optional(),
});

const formulaSchema = z.object({
  id: z.string().min(5),
  titleAr: z.string().min(5),
  latex: z.string().min(5),
  variables: z.array(formulaVariableSchema).min(1),
  applicationAr: z.string().min(30),
});

const caseStudySchema = z.object({
  id: z.string().min(5),
  titleAr: z.string().min(10),
  scenarioAr: z.string().min(60),
  challengeAr: z.string().min(30),
  solutionStepsAr: z.array(z.string().min(20)).min(4),
  keyTakeawayAr: z.string().min(30),
});

const cheatsheetSchema = z.object({
  id: z.string().min(5),
  titleAr: z.string().min(8),
  pointsAr: z.array(z.string().min(15)).min(4),
});

const studyAidsSchema = z.object({
  flashcards: z.array(flashcardSchema).min(1),
  formulas: z.array(formulaSchema).min(1),
  caseStudies: z.array(caseStudySchema).min(1),
  cheatsheets: z.array(cheatsheetSchema).min(1),
});

// ─────────────────────────── Loaders & helpers ───────────────────────────

function loadJson<T>(...segments: string[]): T {
  const filePath = path.join(process.cwd(), "content", "certifications", ...segments);
  return JSON.parse(readFileSync(filePath, "utf8")) as T;
}

/** KaTeX delimiter balance: display `$$` pairs removed first, then inline `$` count must be even. */
function hasBalancedDollarDelimiters(text: string): boolean {
  const withoutDisplay = text.split("$$").join("");
  const inlineCount = (withoutDisplay.match(/\$/g) ?? []).length;
  return inlineCount % 2 === 0;
}

/** A pure LaTeX string must have balanced braces and no KaTeX `$` delimiters. */
function isCleanPureLatex(latex: string): boolean {
  if (latex.includes("$")) return false;
  let depth = 0;
  for (let i = 0; i < latex.length; i += 1) {
    const char = latex[i];
    if (char === "\\") {
      i += 1; // skip escaped character (e.g. \{ \} \\)
      continue;
    }
    if (char === "{") depth += 1;
    if (char === "}") depth -= 1;
    if (depth < 0) return false;
  }
  return depth === 0;
}

const PLACEHOLDER_PATTERN = /TODO|Lorem|قريباً|قريبا|\.\.\.باقي|XXX/;

// ─────────────────────────── Tests ───────────────────────────

describe.each(PACKS)("%s certification pack", (slug) => {
  const manifest = loadJson<unknown>(slug, "manifest.json");
  const modulesFile = loadJson<unknown>(slug, "modules.json");
  const examBank = loadJson<unknown>(slug, "exam-bank.json");
  const studyAids = loadJson<unknown>(slug, "study-aids.json");
  const mins = MINIMUMS[slug];

  const parsedModules = modulesFileSchema.safeParse(modulesFile);
  const parsedExam = z.object({ questions: z.array(questionSchema) }).safeParse(examBank);
  const parsedAids = studyAidsSchema.safeParse(studyAids);

  const modules = parsedModules.success ? parsedModules.data.modules : [];
  const questions = parsedExam.success ? parsedExam.data.questions : [];
  const flashcards = parsedAids.success ? parsedAids.data.flashcards : [];
  const formulas = parsedAids.success ? parsedAids.data.formulas : [];
  const caseStudies = parsedAids.success ? parsedAids.data.caseStudies : [];
  const cheatsheets = parsedAids.success ? parsedAids.data.cheatsheets : [];
  const lessons = modules.flatMap((m) => m.lessons);
  const moduleSlugs = modules.map((m) => m.slug);

  it("manifest matches the shared CERT-ALL-CORE contract", () => {
    const result = manifestSchema.safeParse(manifest);
    const errors = result.success ? [] : result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
    expect(errors, errors.join("; ")).toEqual([]);
    if (result.success) {
      expect(result.data.slug).toBe(slug);
    }
  });

  it("modules.json parses with canonical lessonBlockSchema blocks and meets scale", () => {
    const errors = parsedModules.success ? [] : parsedModules.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
    expect(errors, errors.join("; ")).toEqual([]);
    expect(modules.length).toBeGreaterThanOrEqual(mins.modules);
    expect(lessons.length).toBeGreaterThanOrEqual(mins.lessons);
    for (const lesson of lessons) {
      expect(lesson.blocks.length, lesson.slug).toBeGreaterThanOrEqual(5);
      // teacher-grade structure: narrative + solved example + exam trap + summary
      const hasKeyPoints = lesson.blocks.some((b) => b.type === "key-points");
      const hasCallout = lesson.blocks.some((b) => b.type === "callout");
      const hasList = lesson.blocks.some((b) => b.type === "list");
      const hasHeading = lesson.blocks.some((b) => b.type === "heading");
      expect(hasKeyPoints, `key-points in ${lesson.slug}`).toBe(true);
      expect(hasCallout, `exam-trap callout in ${lesson.slug}`).toBe(true);
      expect(hasList, `structured list in ${lesson.slug}`).toBe(true);
      expect(hasHeading, `headings in ${lesson.slug}`).toBe(true);
    }
  });

  it("exam-bank.json parses and meets scale with valid answers & teaching explanations", () => {
    const errors = parsedExam.success ? [] : parsedExam.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
    expect(errors, errors.join("; ")).toEqual([]);
    expect(questions.length).toBeGreaterThanOrEqual(mins.questions);
    // difficulty mix: no single difficulty dominates completely
    const difficulties = new Set(questions.map((q) => q.difficulty));
    expect(difficulties.size).toBeGreaterThanOrEqual(2);
    // moduleSlug referential integrity
    for (const question of questions) {
      expect(moduleSlugs, question.id).toContain(question.moduleSlug);
    }
  });

  it("study-aids.json parses and meets FSRS/KaTeX/Case/Cheatsheet scale", () => {
    const errors = parsedAids.success ? [] : parsedAids.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
    expect(errors, errors.join("; ")).toEqual([]);
    expect(flashcards.length).toBeGreaterThanOrEqual(mins.flashcards);
    expect(formulas.length).toBeGreaterThanOrEqual(mins.formulas);
    expect(caseStudies.length).toBeGreaterThanOrEqual(mins.caseStudies);
    expect(cheatsheets.length).toBeGreaterThanOrEqual(mins.cheatsheets);
    // FSRS atomicity: crisp fronts, substantive backs
    for (const card of flashcards) {
      expect(card.frontAr.length, card.id).toBeLessThan(200);
      expect(card.backAr.length, card.id).toBeGreaterThan(15);
      expect(moduleSlugs, card.id).toContain(card.moduleSlug);
    }
    // KaTeX purity: pure LaTeX, balanced braces, variables documented
    for (const formula of formulas) {
      expect(isCleanPureLatex(formula.latex), `latex braces in ${formula.id}: ${formula.latex}`).toBe(true);
      expect(formula.variables.length, formula.id).toBeGreaterThanOrEqual(1);
    }
    for (const cs of caseStudies) {
      expect(cs.solutionStepsAr.length, cs.id).toBeGreaterThanOrEqual(4);
    }
  });

  it("every lesson text block keeps balanced KaTeX $ delimiters", () => {
    for (const lesson of lessons) {
      const texts = lesson.blocks.flatMap((block) => {
        switch (block.type) {
          case "heading":
          case "paragraph":
            return [block.text];
          case "callout":
            return [block.text, ...(block.title ? [block.title] : [])];
          case "list":
            return block.items;
          case "key-points":
            return block.items;
          default:
            return [];
        }
      });
      for (const text of texts) {
        expect(hasBalancedDollarDelimiters(text), `${lesson.slug}: ${text.slice(0, 60)}`).toBe(true);
      }
    }
  });

  it("zero placeholder text anywhere in the pack", () => {
    const raw = JSON.stringify({ modulesFile, examBank, studyAids });
    expect(PLACEHOLDER_PATTERN.test(raw), `${slug} contains placeholder text`).toBe(false);
  });
});

describe("six packs global integrity", () => {
  const allPacks = PACKS.map((slug) => ({
    slug,
    modules: modulesFileSchema.parse(loadJson<unknown>(slug, "modules.json")).modules,
    questions: z.object({ questions: z.array(questionSchema) }).parse(loadJson<unknown>(slug, "exam-bank.json")).questions,
    aids: studyAidsSchema.parse(loadJson<unknown>(slug, "study-aids.json")),
    manifest: manifestSchema.parse(loadJson<unknown>(slug, "manifest.json")),
  }));

  it("keeps lesson slugs globally unique across all six packs", () => {
    const slugs = allPacks.flatMap((p) => p.modules.flatMap((m) => m.lessons.map((l) => l.slug)));
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("keeps module slugs globally unique across all six packs", () => {
    const slugs = allPacks.flatMap((p) => p.modules.map((m) => m.slug));
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("keeps question ids and question texts globally unique across all six packs", () => {
    const ids = allPacks.flatMap((p) => p.questions.map((q) => q.id));
    const texts = allPacks.flatMap((p) => p.questions.map((q) => q.textAr));
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("keeps flashcard, formula, case-study and cheatsheet ids globally unique", () => {
    const fcIds = allPacks.flatMap((p) => p.aids.flashcards.map((c) => c.id));
    const fIds = allPacks.flatMap((p) => p.aids.formulas.map((f) => f.id));
    const csIds = allPacks.flatMap((p) => p.aids.caseStudies.map((c) => c.id));
    const shIds = allPacks.flatMap((p) => p.aids.cheatsheets.map((s) => s.id));
    expect(new Set(fcIds).size).toBe(fcIds.length);
    expect(new Set(fIds).size).toBe(fIds.length);
    expect(new Set(csIds).size).toBe(csIds.length);
    expect(new Set(shIds).size).toBe(shIds.length);
  });

  it("meets the commercial totals across all six packs", () => {
    const totalLessons = allPacks.reduce((sum, p) => sum + p.modules.reduce((s, m) => s + m.lessons.length, 0), 0);
    const totalQuestions = allPacks.reduce((sum, p) => sum + p.questions.length, 0);
    const totalFlashcards = allPacks.reduce((sum, p) => sum + p.aids.flashcards.length, 0);
    const totalFormulas = allPacks.reduce((sum, p) => sum + p.aids.formulas.length, 0);
    const totalCases = allPacks.reduce((sum, p) => sum + p.aids.caseStudies.length, 0);
    const totalSheets = allPacks.reduce((sum, p) => sum + p.aids.cheatsheets.length, 0);
    expect(totalLessons).toBeGreaterThanOrEqual(112);
    expect(totalQuestions).toBeGreaterThanOrEqual(375);
    expect(totalFlashcards).toBeGreaterThanOrEqual(120);
    expect(totalFormulas).toBeGreaterThanOrEqual(44);
    expect(totalCases).toBeGreaterThanOrEqual(18);
    expect(totalSheets).toBeGreaterThanOrEqual(24);
  });

  it("issues every question with a standards-based reference and a real WHY-explanation", () => {
    for (const pack of allPacks) {
      for (const question of pack.questions) {
        expect(question.explanationAr.length, question.id).toBeGreaterThan(60);
        expect(question.reference.length, question.id).toBeGreaterThan(15);
      }
      expect(pack.manifest.track === "reliability" || pack.manifest.track === "management").toBe(true);
    }
  });

  it("keeps per-pack module weights sane when declared (sum ≈ 100)", () => {
    for (const pack of allPacks) {
      const declared = pack.modules.filter((m) => m.weightPercent !== undefined);
      if (declared.length === pack.modules.length && declared.length > 0) {
        const sum = declared.reduce((s, m) => s + (m.weightPercent ?? 0), 0);
        expect(sum, `${pack.slug} weights sum`).toBeGreaterThanOrEqual(90);
        expect(sum, `${pack.slug} weights sum`).toBeLessThanOrEqual(110);
      }
    }
  });
});
