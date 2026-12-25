import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadCmrpContent } from "@/domains/certifications/cmrp-content";
import { validateContentInvariants } from "@/domains/certifications/content-schema";
import {
  CMRP_PILLAR_LABELS,
  loadFlashcards,
} from "@/app/certifications/cmrp/flashcards/flashcards-content";

/**
 * Wave C1 content-quality gate for the commercial-grade CMRP track.
 * The seed/e2e suite proves the DB journey stays green; this suite proves the
 * CONTENT itself is exam-ready at commercial scale:
 *   - 49 deep lessons (9–11 per SMRP pillar, 25 authored + 24 harvested)
 *     with key takeaways blocks;
 *   - 237 unique SMRP-style questions (45–54 per pillar, 150 authored + 87
 *     harvested) with meaningful explanations, references and a
 *     numerical-KPI mix per pillar;
 *   - 61 active-recall flashcards with formulas/benchmarks and unique ids;
 *   - the flashcards studio is wired into the learner surface.
 */

const repoRoot = process.cwd();

function repoFile(relativePath: string): string {
  return readFileSync(path.join(repoRoot, relativePath), "utf8");
}

describe("CMRP curriculum scale and structure", () => {
  const content = loadCmrpContent();

  it("parses every pillar file through the canonical zod schema", () => {
    // loadCmrpContent() already threw if any file failed pillarContentSchema.
    expect(content.pillars).toHaveLength(5);
    expect(content.pillars.map((pillar) => pillar.pillar.index)).toEqual([1, 2, 3, 4, 5]);
  });

  it("holds the commercial minimums: 9+ deep lessons per pillar, 49+ total", () => {
    // Strict cross-file invariants (loader validates with the seed minimums;
    // the commercial wave requires deeper coverage). HARVEST-CERT-DEEP raised
    // the minimums after merging the staged 24-section scientific corpus:
    // the canonical bank now ships 49 lessons (9–11 per pillar).
    validateContentInvariants(content.pillars, { minLessonsPerPillar: 9, minQuestionsPerPillar: 45 });
    const totalLessons = content.pillars.reduce((sum, pillar) => sum + pillar.lessons.length, 0);
    expect(totalLessons).toBeGreaterThanOrEqual(49);
    for (const pillar of content.pillars) {
      expect(pillar.lessons.length, `pillar ${pillar.pillar.index}`).toBeGreaterThanOrEqual(9);
    }
  });

  it("gives every lesson bilingual titles, a summary and key takeaways blocks", () => {
    for (const pillar of content.pillars) {
      for (const lesson of pillar.lessons) {
        expect(lesson.titleAr.length, lesson.slug).toBeGreaterThan(5);
        expect(lesson.titleEn.length, lesson.slug).toBeGreaterThan(5);
        expect(lesson.summaryAr.length, lesson.slug).toBeGreaterThan(20);
        const hasKeyPoints = lesson.blocks.some((block) => block.type === "key-points");
        const hasParagraph = lesson.blocks.some((block) => block.type === "paragraph");
        expect(hasKeyPoints, `key-points in ${lesson.slug}`).toBe(true);
        expect(hasParagraph, `paragraph body in ${lesson.slug}`).toBe(true);
        expect(lesson.estimatedMinutes, lesson.slug).toBeGreaterThanOrEqual(20);
      }
    }
  });

  it("keeps lesson slugs globally unique (seed idempotency keys)", () => {
    const slugs = content.pillars.flatMap((pillar) => pillar.lessons.map((lesson) => lesson.slug));
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});

describe("CMRP exam bank quality", () => {
  const content = loadCmrpContent();
  const allQuestions = content.pillars.flatMap((pillar) =>
    pillar.questions.map((question) => ({ pillarIndex: pillar.pillar.index, ...question })),
  );

  it("scales to 237+ unique questions with 45+ per pillar", () => {
    expect(allQuestions.length).toBeGreaterThanOrEqual(237);
    for (const pillar of content.pillars) {
      expect(pillar.questions.length, `pillar ${pillar.pillar.index}`).toBeGreaterThanOrEqual(45);
    }
    const texts = allQuestions.map((question) => question.textAr);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("gives every question exactly 4 options and a valid correct index", () => {
    for (const question of allQuestions) {
      expect(question.options).toHaveLength(4);
      expect(question.correctIndex).toBeGreaterThanOrEqual(0);
      expect(question.correctIndex).toBeLessThanOrEqual(3);
    }
  });

  it("never ships an empty or token explanation — every answer teaches WHY", () => {
    for (const question of allQuestions) {
      expect(question.explanationAr.length, question.textAr.slice(0, 40)).toBeGreaterThan(60);
      expect(question.reference.length, question.textAr.slice(0, 40)).toBeGreaterThan(10);
    }
  });

  it("keeps a numerical KPI-calculation mix in every pillar (not just concepts)", () => {
    for (const pillar of content.pillars) {
      const numerical = pillar.questions.filter((question) => /\d/.test(question.textAr)).length;
      expect(
        numerical,
        `pillar ${pillar.pillar.index} numerical questions`,
      ).toBeGreaterThanOrEqual(4);
    }
  });

  it("anchors every question to the SMRP Body of Knowledge", () => {
    for (const question of allQuestions) {
      expect(question.reference).toContain("SMRP Body of Knowledge");
    }
  });
});

describe("CMRP flashcards & KPI drill content", () => {
  const { cards } = loadFlashcards();

  it("ships 60+ high-yield cards with globally unique ids", () => {
    expect(cards.length).toBeGreaterThanOrEqual(60);
    const ids = cards.map((card) => card.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("covers all five pillars (10+ cards each) across KPI and concept categories", () => {
    for (const pillar of CMRP_PILLAR_LABELS) {
      const pillarCards = cards.filter((card) => card.pillarIndex === pillar.index);
      expect(pillarCards.length, `pillar ${pillar.index}`).toBeGreaterThanOrEqual(10);
    }
    expect(cards.filter((card) => card.category === "kpi").length).toBeGreaterThanOrEqual(20);
    expect(cards.filter((card) => card.category === "concept").length).toBeGreaterThanOrEqual(20);
  });

  it("equips every KPI card with a formula and benchmark, and every card with a real definition", () => {
    for (const card of cards) {
      expect(card.definitionAr.length, card.id).toBeGreaterThan(30);
      if (card.category === "kpi") {
        expect(card.formula, `formula on ${card.id}`).toBeTruthy();
        expect(card.formula!.length, card.id).toBeGreaterThan(5);
        expect(card.benchmark, `benchmark on ${card.id}`).toBeTruthy();
      }
      expect(card.termAr.length, card.id).toBeGreaterThan(2);
      expect(card.termEn.length, card.id).toBeGreaterThan(2);
    }
  });
});

describe("manifest & learner-surface wiring", () => {
  const content = loadCmrpContent();

  it("keeps commercial manifest invariants (pricing, free preview, exam sizing)", () => {
    expect(content.manifest.freePreviewLessons).toBe(2);
    expect(content.manifest.exam.passScore).toBe(70);
    expect(content.manifest.exam.durationMin).toBeGreaterThanOrEqual(150);
    expect(content.manifest.pricing.paymentMethods.length).toBeGreaterThanOrEqual(2);
  });

  it("links the flashcards studio from the CMRP overview surface", () => {
    const overviewView = repoFile("src/app/certifications/cmrp/overview-view.tsx");
    expect(overviewView).toContain("/certifications/cmrp/flashcards");
    for (const file of [
      "src/app/certifications/cmrp/flashcards/page.tsx",
      "src/app/certifications/cmrp/flashcards/flashcards-view.tsx",
      "src/app/certifications/cmrp/flashcards/use-flashcards.ts",
      "src/app/certifications/cmrp/flashcards/flashcards-content.ts",
    ]) {
      expect(() => repoFile(file), `exists: ${file}`).not.toThrow();
    }
  });
});
