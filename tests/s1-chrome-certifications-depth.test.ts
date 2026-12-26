import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  CERTIFICATION_SLUGS,
  CERTIFICATION_CATALOG,
  getCatalogEntry,
} from "@/domains/certifications/catalog-registry";
import {
  CONTENT_LANGUAGE_BADGES,
  computeCertificationLanguageProfiles,
  contentLanguageMode,
  multiCertPackArabicRatio,
  cmrpPillarsArabicRatio,
} from "@/domains/certifications/language-profile";
import { getMultiCertPack, isPackDirectoryPresent } from "@/domains/certifications/multi-cert-content";
import { loadCmrpContent } from "@/domains/certifications/cmrp-content";
import { validateContentInvariants } from "@/domains/certifications/content-schema";
import { validatePackInvariants } from "@/domains/certifications/multi-cert-content";

/**
 * Wave S1-CHROME-CERTIFICATIONS-UNITY-AND-DEPTH quality gate:
 *  1. Schema integrity — zero regression: every pack still loads through the
 *     canonical loaders/invariants (CMRP seed keys untouched).
 *  2. Arabic scientific depth — every lesson in cmrp/cama/cre/pmp carries a
 *     teacher-grade Arabic executive summary, a bilingual key-terminology
 *     glossary, exam traps, and a measurable Arabic character floor.
 *  3. Language transparency badges — computed (never declared) for all 7
 *     tracks with the three documented Arabic labels.
 *  4. Unified study flow — consistent tabs, useLocale() wiring, the repaired
 *     multi-cert lesson route, and CMRP legacy routes 100% intact.
 */

const repoRoot = process.cwd();

function repoFile(relativePath: string): string {
  return readFileSync(path.join(repoRoot, relativePath), "utf8");
}

const ARABIC_CHAR = /[\u0600-\u06FF]/; // non-global: safe for .test()
const ARABIC_CHAR_GLOBAL = /[\u0600-\u06FF]/g; // global: safe for .match()
const LATIN_CHAR = /[A-Za-z]/; // non-global: safe for .test()

function arabicCount(text: string): number {
  return (text.match(ARABIC_CHAR_GLOBAL) ?? []).length;
}

/** Balanced KaTeX delimiters in prose (escaped `\$` and display `$$` handled). */
function hasBalancedDollarDelimiters(text: string): boolean {
  const withoutEscaped = text.replace(/\\\$/g, "");
  const withoutDisplay = withoutEscaped.split("$$").join("");
  return (withoutDisplay.match(/\$/g) ?? []).length % 2 === 0;
}

/** Raw TypeScript leakage must never reach learner-facing JSON. */
const TS_LEAK_PATTERNS: Array<[RegExp, string]> = [
  [/export\s+const/, "export const"],
  [/\bPrisma\b/, "Prisma"],
  [/require\s*\(/, "require("],
  [/^\s*import\s/, "import statement"],
];

function collectBlockTexts(block: unknown): string[] {
  const texts: string[] = [];
  if (typeof block !== "object" || block === null) return texts;
  const b = block as Record<string, unknown>;
  if (typeof b.text === "string") texts.push(b.text);
  if (typeof b.title === "string") texts.push(b.title);
  if (typeof b.tip === "string") texts.push(b.tip);
  if (typeof b.note === "string") texts.push(b.note);
  if (typeof b.result === "string") texts.push(b.result);
  if (typeof b.teacherNote === "string") texts.push(b.teacherNote);
  if (typeof b.commonMistake === "string") texts.push(b.commonMistake);
  if (typeof b.caption === "string") texts.push(b.caption);
  if (Array.isArray(b.items)) texts.push(...(b.items as string[]));
  if (Array.isArray(b.given)) texts.push(...(b.given as string[]));
  if (Array.isArray(b.steps)) {
    for (const step of b.steps as Array<{ label: string; detail: string }>) {
      texts.push(step.label, step.detail);
    }
  }
  return texts;
}

// ─────────────────────────── 1. Schema integrity ───────────────────────────

describe("schema integrity — zero regression across the 7 certifications", () => {
  it("validates the catalog registry (all 7 entries resolve and parse)", () => {
    expect(CERTIFICATION_SLUGS).toEqual([
      "cmrp", "cama", "cre", "mlt", "crl", "pmp", "six-sigma",
    ]);
    expect(CERTIFICATION_CATALOG).toHaveLength(7);
    for (const slug of CERTIFICATION_SLUGS) {
      expect(getCatalogEntry(slug), `catalog entry ${slug}`).toBeTruthy();
    }
  });

  it("loads the CMRP pack through the canonical loader with seed-grade invariants", () => {
    const content = loadCmrpContent();
    expect(content.pillars).toHaveLength(5);
    validateContentInvariants(content.pillars, { minLessonsPerPillar: 9, minQuestionsPerPillar: 45 });
    const slugs = content.pillars.flatMap((p) => p.lessons.map((l) => l.slug));
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("loads all six multi-cert packs through invariants (coming-soon never faked)", () => {
    for (const slug of ["cama", "cre", "pmp", "six-sigma", "mlt", "crl"]) {
      expect(isPackDirectoryPresent(slug), `pack dir: ${slug}`).toBe(true);
      const result = getMultiCertPack(slug);
      expect(result.status, slug).toBe("ready");
      if (result.status === "ready") {
        validatePackInvariants(result.pack);
      }
    }
  });
});

// ─────────────────────────── 2. Arabic scientific depth ───────────────────────────

interface LessonLike {
  slug: string;
  summaryAr: string;
  blocks: Array<Record<string, unknown>> & { type: string };
}

function packLessons(slug: string): LessonLike[] {
  if (slug === "cmrp") {
    return loadCmrpContent().pillars.flatMap((p) => p.lessons as unknown as LessonLike[]);
  }
  const result = getMultiCertPack(slug);
  if (result.status !== "ready") throw new Error(`pack ${slug} not ready`);
  return result.pack.modules.flatMap((m) => m.lessons as unknown as LessonLike[]);
}

const DEPTH_PACKS = ["cmrp", "cama", "cre", "pmp"] as const;

const WORKED_EXAMPLE_MINIMUMS: Record<(typeof DEPTH_PACKS)[number], number> = {
  cmrp: 24,
  cama: 12,
  cre: 23,
  pmp: 8,
};

const EXAM_TIP_MINIMUMS: Record<(typeof DEPTH_PACKS)[number], number> = {
  cmrp: 24,
  cama: 12,
  cre: 24,
  pmp: 11,
};

const MIN_ARABIC_CHARS_PER_LESSON = 700;

describe.each(DEPTH_PACKS)("Arabic scientific depth — %s", (slug) => {
  const lessons = packLessons(slug);

  it("equips EVERY lesson with a teacher-grade Arabic executive summary callout", () => {
    for (const lesson of lessons) {
      const exec = lesson.blocks.find(
        (b) => b.type === "callout" && String(b.title ?? "").includes("الملخص التنفيذي"),
      ) as { text?: string } | undefined;
      expect(exec, `exec summary in ${lesson.slug}`).toBeTruthy();
      const text = exec?.text ?? "";
      expect(text.length, `exec summary length ${lesson.slug}`).toBeGreaterThanOrEqual(150);
      expect(arabicCount(text), `exec summary Arabic ${lesson.slug}`).toBeGreaterThanOrEqual(125);
    }
  });

  it("equips EVERY lesson with a bilingual key-terminology glossary (5+ terms)", () => {
    for (const lesson of lessons) {
      const headIdx = lesson.blocks.findIndex(
        (b) => b.type === "heading" && String(b.text ?? "").includes("المصطلحات المفتاحية"),
      );
      expect(headIdx, `glossary heading in ${lesson.slug}`).toBeGreaterThanOrEqual(0);
      const glossList = lesson.blocks
        .slice(headIdx + 1)
        .find((b) => b.type === "list") as { items?: string[] } | undefined;
      expect(glossList, `glossary list in ${lesson.slug}`).toBeTruthy();
      const items = glossList?.items ?? [];
      expect(items.length, `glossary terms in ${lesson.slug}`).toBeGreaterThanOrEqual(5);
      for (const item of items) {
        expect(item.length, `glossary item in ${lesson.slug}`).toBeGreaterThanOrEqual(20);
        expect(LATIN_CHAR.test(item) && ARABIC_CHAR.test(item), `bilingual term in ${lesson.slug}`).toBe(true);
      }
    }
  });

  it("keeps exam traps present in every lesson (exam-tip block or trap callout)", () => {
    for (const lesson of lessons) {
      // C1-authored lessons carry traps as non-summary callouts; harvested
      // lessons carry dedicated exam-tip blocks. Both are exam traps.
      const trap = lesson.blocks.find(
        (b) =>
          b.type === "exam-tip" ||
          (b.type === "callout" && !String(b.title ?? "").includes("الملخص التنفيذي")),
      ) as { tip?: string; text?: string } | undefined;
      expect(trap, `exam trap in ${lesson.slug}`).toBeTruthy();
      const trapText = trap?.tip ?? trap?.text ?? "";
      expect(trapText.length, `exam trap text ${lesson.slug}`).toBeGreaterThan(10);
    }
  });

  it(`holds a real Arabic character floor (${MIN_ARABIC_CHARS_PER_LESSON}+ per lesson)`, () => {
    for (const lesson of lessons) {
      let arabic = arabicCount(lesson.summaryAr);
      for (const block of lesson.blocks) {
        for (const text of collectBlockTexts(block)) arabic += arabicCount(text);
      }
      expect(arabic, `Arabic depth in ${lesson.slug}`).toBeGreaterThanOrEqual(MIN_ARABIC_CHARS_PER_LESSON);
    }
  });

  it("keeps summaryAr non-empty for every lesson (list-view value)", () => {
    for (const lesson of lessons) {
      expect(lesson.summaryAr.length, `summaryAr in ${lesson.slug}`).toBeGreaterThanOrEqual(30);
    }
  });

  it(`scales worked examples (>= ${WORKED_EXAMPLE_MINIMUMS[slug]}) and exam tips (>= ${EXAM_TIP_MINIMUMS[slug]})`, () => {
    const worked = lessons.reduce(
      (sum, l) => sum + l.blocks.filter((b) => b.type === "worked-example").length,
      0,
    );
    const tips = lessons.reduce(
      (sum, l) => sum + l.blocks.filter((b) => b.type === "exam-tip").length,
      0,
    );
    expect(worked).toBeGreaterThanOrEqual(WORKED_EXAMPLE_MINIMUMS[slug]);
    expect(tips).toBeGreaterThanOrEqual(EXAM_TIP_MINIMUMS[slug]);
  });

  it("keeps authored prose KaTeX-safe and free of TypeScript leakage", () => {
    for (const lesson of lessons) {
      for (const block of lesson.blocks) {
        for (const text of collectBlockTexts(block)) {
          expect(hasBalancedDollarDelimiters(text), `KaTeX balance ${lesson.slug}: ${text.slice(0, 50)}`).toBe(true);
          for (const [pattern, label] of TS_LEAK_PATTERNS) {
            expect(pattern.test(text), `TS leak (${label}) in ${lesson.slug}: ${text.slice(0, 50)}`).toBe(false);
          }
        }
      }
    }
  });
});

// ─────────────────────────── 3. Language transparency badges ───────────────────────────

describe("content-language transparency across all 7 tracks", () => {
  const profiles = computeCertificationLanguageProfiles(CERTIFICATION_SLUGS);

  it("computes a real profile for every registered certification (never null, never faked)", () => {
    for (const slug of CERTIFICATION_SLUGS) {
      const profile = profiles[slug];
      expect(profile, `profile for ${slug}`).toBeTruthy();
      expect(profile!.ratioPercent).toBeGreaterThanOrEqual(0);
      expect(profile!.ratioPercent).toBeLessThanOrEqual(100);
      expect(["ar-primary", "bilingual", "en-ref"]).toContain(profile!.mode);
    }
  });

  it("exposes exactly the three documented Arabic badge labels", () => {
    expect(CONTENT_LANGUAGE_BADGES["ar-primary"].labelAr).toBe("عربي + إنجليزي");
    expect(CONTENT_LANGUAGE_BADGES.bilingual.labelAr).toBe("ثنائي اللغة");
    expect(CONTENT_LANGUAGE_BADGES["en-ref"].labelAr).toBe("مرجع إنجليزي بشرح عربي");
    for (const spec of Object.values(CONTENT_LANGUAGE_BADGES)) {
      expect(spec.descriptionAr.length).toBeGreaterThan(30);
    }
  });

  it("maps measured ratios to modes with the documented thresholds", () => {
    expect(contentLanguageMode(0.56)).toBe("ar-primary");
    expect(contentLanguageMode(0.55)).toBe("ar-primary");
    expect(contentLanguageMode(0.31)).toBe("bilingual");
    expect(contentLanguageMode(0.3)).toBe("bilingual");
    expect(contentLanguageMode(0.29)).toBe("en-ref");
  });

  it("measures packs through the real loaders (CMRP pillars + multi-cert modules)", () => {
    const cmrp = loadCmrpContent();
    expect(cmrpPillarsArabicRatio(cmrp.pillars)).toBeGreaterThan(0);
    const cama = getMultiCertPack("cama");
    expect(cama.status).toBe("ready");
    if (cama.status === "ready") {
      expect(multiCertPackArabicRatio(cama.pack.modules)).toBeGreaterThan(0);
    }
  });

  it("declares the badge on the catalog cards, the [slug] experience and CMRP surfaces", () => {
    const catalogView = repoFile("src/app/certifications/catalog-view.tsx");
    expect(catalogView).toContain("ContentLanguageBadge");
    expect(catalogView).toContain("languageProfile");
    const experience = repoFile("src/app/certifications/[slug]/multi-cert-experience.tsx");
    expect(experience).toContain("ContentLanguageBadge");
    expect(experience).toContain("languageProfile");
    const courseView = repoFile("src/app/certifications/cmrp/course-view.tsx");
    expect(courseView).toContain("ContentLanguageBadge");
    const cmrpPage = repoFile("src/app/certifications/cmrp/page.tsx");
    expect(cmrpPage).toContain("cmrpPillarsArabicRatio");
    const badgeComponent = repoFile("src/app/certifications/content-language-badge.tsx");
    expect(badgeComponent).toContain("CONTENT_LANGUAGE_BADGES");
  });
});

// ─────────────────────────── 4. Unified study flow & AR/EN wiring ───────────────────────────

describe("unified study flow across all 7 certifications", () => {
  it("repairs the multi-cert lesson route (was a 404 gap)", () => {
    const page = repoFile("src/app/certifications/[slug]/lessons/[lessonSlug]/page.tsx");
    expect(page).toContain("MultiCertLessonPageClient");
    const view = repoFile("src/app/certifications/[slug]/lessons/[lessonSlug]/lesson-detail-view.tsx");
    expect(view).toContain("/api/v1/certifications/${slug}/lessons/${lessonSlug}");
    expect(view).toContain("LessonViewer");
    expect(view).toContain("useLocale");
  });

  it("keeps the lessons tab pointing at the now-existing lesson pages", () => {
    const lessonsTab = repoFile("src/app/certifications/[slug]/tabs/lessons-tab.tsx");
    expect(lessonsTab).toContain("/certifications/${slug}/lessons/${lesson.slug}");
  });

  it("keeps all CMRP legacy routes 100% intact", () => {
    for (const file of [
      "src/app/certifications/cmrp/page.tsx",
      "src/app/certifications/cmrp/exam/page.tsx",
      "src/app/certifications/cmrp/flashcards/page.tsx",
      "src/app/certifications/cmrp/lessons/[lessonId]/page.tsx",
      "src/app/api/v1/certifications/cmrp/exam/route.ts",
      "src/app/api/v1/certifications/cmrp/lessons/[lessonId]/route.ts",
    ]) {
      expect(() => repoFile(file), `exists: ${file}`).not.toThrow();
    }
  });

  it("wires the unified study tab bar into every CMRP study surface", () => {
    const bar = repoFile("src/app/certifications/study-tabs-bar.tsx");
    expect(bar).toContain("useLocale");
    expect(bar).toContain("CMRP_STUDY_TABS");
    for (const surface of [
      "src/app/certifications/cmrp/course-view.tsx",
      "src/app/certifications/cmrp/flashcards/flashcards-view.tsx",
      "src/app/certifications/cmrp/exam/exam-view.tsx",
    ]) {
      expect(repoFile(surface), `StudyTabsBar in ${surface}`).toContain("StudyTabsBar");
    }
  });

  it("covers the documented study destinations (curriculum, flashcards/formulas, exam, certificate)", () => {
    const bar = repoFile("src/app/certifications/study-tabs-bar.tsx");
    expect(bar).toContain("/certifications/cmrp");
    expect(bar).toContain("/certifications/cmrp/flashcards");
    expect(bar).toContain("/certifications/cmrp/exam");
    expect(bar).toContain("/dashboard");
  });

  it("keeps the multi-cert tab set aligned with the documented study flow", () => {
    const experience = repoFile("src/app/certifications/[slug]/multi-cert-experience.tsx");
    for (const tab of [
      'value="overview"', 'value="lessons"', 'value="exam"', 'value="flashcards"',
      'value="formulas"', 'value="case-studies"', 'value="cheatsheets"',
    ]) {
      expect(experience, `tab ${tab} in multi-cert experience`).toContain(tab);
    }
  });

  it("wires useLocale() across the certification UI surfaces (AR/EN toggle works)", () => {
    for (const file of [
      "src/app/certifications/catalog-view.tsx",
      "src/app/certifications/[slug]/multi-cert-experience.tsx",
      "src/app/certifications/[slug]/lessons/[lessonSlug]/lesson-detail-view.tsx",
      "src/app/certifications/cmrp/course-view.tsx",
      "src/app/certifications/study-tabs-bar.tsx",
    ]) {
      expect(repoFile(file), `useLocale in ${file}`).toContain("useLocale");
    }
  });

  it("never imports PrismaClient outside the canonical DAL", () => {
    for (const file of [
      "src/app/certifications/content-language-badge.tsx",
      "src/app/certifications/study-tabs-bar.tsx",
      "src/app/certifications/catalog-view.tsx",
      "src/app/certifications/[slug]/multi-cert-experience.tsx",
      "src/app/certifications/[slug]/lessons/[lessonSlug]/lesson-detail-view.tsx",
      "src/domains/certifications/language-profile.ts",
    ]) {
      expect(repoFile(file), `PrismaClient leak in ${file}`).not.toContain("PrismaClient");
    }
  });

  it("keeps every touched UI file within the Constitution §5 limit (300 lines)", () => {
    for (const file of [
      "src/app/certifications/page.tsx",
      "src/app/certifications/catalog-view.tsx",
      "src/app/certifications/content-language-badge.tsx",
      "src/app/certifications/study-tabs-bar.tsx",
      "src/app/certifications/[slug]/page.tsx",
      "src/app/certifications/[slug]/multi-cert-experience.tsx",
      "src/app/certifications/[slug]/lessons/[lessonSlug]/page.tsx",
      "src/app/certifications/[slug]/lessons/[lessonSlug]/lesson-detail-view.tsx",
      "src/app/certifications/cmrp/page.tsx",
      "src/app/certifications/cmrp/course-view.tsx",
      "src/app/certifications/cmrp/exam/exam-view.tsx",
      "src/app/certifications/cmrp/flashcards/flashcards-view.tsx",
      "src/domains/certifications/language-profile.ts",
    ]) {
      const lines = repoFile(file).split("\n").length;
      const isCore = file.startsWith("src/domains/");
      expect(lines, `${file} line count`).toBeLessThanOrEqual(isCore ? 400 : 300);
    }
  });
});
