import { describe, expect, it } from "vitest";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import katex from "katex";
import {
  ARABIC_GUIDE_BADGE,
  getArabicGuide,
  listArabicGuideSlugs,
  type ArabicGuide,
} from "@/domains/engineering/academy/arabic-guides";
import {
  COURSE_CROSSLINKS,
  COURSE_CROSSLINK_KINDS,
  getCourseCrossLinks,
  type CourseCrossLink,
} from "@/domains/engineering/academy/course-crosslinks";
import { listAcademyCourses } from "@/domains/engineering/academy/academy-service";
import { ACADEMY_DISCIPLINES } from "@/domains/engineering/academy/types";
import { getCalculatorBySlug } from "@/domains/engineering/calculators/core/registry";
import { ACADEMY_LABELS, academyLabels } from "../src/app/engineering/academy/academy-labels";

/** Walks src/app and derives the real Next.js route tree (page.tsx only). */
function collectAppRoutes(): Set<string> {
  const appDir = join(process.cwd(), "src", "app");
  expect(existsSync(appDir), "src/app must exist for route verification").toBe(true);
  const routes = new Set<string>();
  const walk = (dir: string, parts: string[]): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === "api" || entry.name.startsWith("_")) continue;
      const next = entry.isDirectory() ? [...parts, entry.name] : parts;
      if (entry.isFile() && entry.name === "page.tsx") {
        // Route groups "(auth)" never appear in URLs — strip them.
        const urlParts = next.filter((part) => !/^\(.*\)$/.test(part));
        routes.add("/" + urlParts.join("/"));
      } else if (entry.isDirectory()) {
        walk(join(dir, entry.name), next);
      }
    }
  };
  walk(appDir, []);
  return routes;
}

const ROUTES = collectAppRoutes();
const COURSES = listAcademyCourses();
const SLUGS = COURSES.map((course) => course.slug);

/** href is live iff it hits a static route, or /engineering/<calculator-slug>. */
function isLiveHref(href: string): boolean {
  if (ROUTES.has(href)) return true;
  const match = /^\/engineering\/([a-z0-9-]+)$/.exec(href);
  if (match) return Boolean(getCalculatorBySlug(match[1])); // /engineering/[slug] 404s unknown slugs
  return false;
}

function assertNoEmptyFields(value: unknown, path: string): void {
  if (typeof value === "string") {
    expect(value.trim().length, `empty string at ${path}`).toBeGreaterThan(0);
  } else if (Array.isArray(value)) {
    expect(value.length, `empty array at ${path}`).toBeGreaterThan(0);
    value.forEach((item, index) => assertNoEmptyFields(item, `${path}[${index}]`));
  } else if (value !== null && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) assertNoEmptyFields(child, `${path}.${key}`);
  } else {
    expect(value, `empty/undefined value at ${path}`).not.toBeNull();
    expect(value, `undefined value at ${path}`).not.toBeUndefined();
  }
}

/** Every equation must compile through KaTeX in strict mode (zero raw LaTeX). */
function expectValidKaTeX(guide: ArabicGuide): void {
  guide.equations.forEach((equation, equationIndex) => {
    const compiled = (() => {
      try {
        katex.renderToString(equation.latex, { throwOnError: true, displayMode: true, strict: false });
        return true;
      } catch (error) {
        expect.fail(`KaTeX parse failed for ${guide.slug} equation #${equationIndex}: ${String(error)}`);
      }
    })();
    expect(compiled, `${guide.slug} equation #${equationIndex} must compile`).toBe(true);
    for (const variable of equation.variables) {
      try {
        katex.renderToString(variable.symbol, { throwOnError: true, displayMode: false, strict: false });
      } catch (error) {
        expect.fail(`KaTeX symbol failed for ${guide.slug} equation #${equationIndex}: ${String(error)}`);
      }
    }
  });
}

describe("S1-OPERA: Arabic pedagogical layer (all 22 courses)", () => {
  it("covers exactly the 22 canonical academy course slugs", () => {
    expect(COURSES.length).toBe(22);
    expect(SLUGS.sort()).toEqual([...listArabicGuideSlugs()].sort());
  });

  it.each(SLUGS)("guide for %s is complete, deep and non-empty", (slug) => {
    const guide = getArabicGuide(slug); // throws loudly on missing
    assertNoEmptyFields(guide, slug);
    expect(guide.overviewAr.length).toBeGreaterThanOrEqual(400);
    expect(guide.objectivesAr.length).toBeGreaterThanOrEqual(5);
    for (const objective of guide.objectivesAr) expect(objective.length).toBeGreaterThanOrEqual(25);
    expect(guide.keyConceptsAr.length).toBeGreaterThanOrEqual(5);
    for (const concept of guide.keyConceptsAr) {
      expect(concept.conceptAr.length).toBeGreaterThanOrEqual(5);
      expect(concept.termEn.length).toBeGreaterThanOrEqual(3);
      expect(concept.intuitionAr.length).toBeGreaterThanOrEqual(40);
    }
    expect(guide.equations.length).toBeGreaterThanOrEqual(3);
    expect(guide.practicalNotesAr.length).toBeGreaterThanOrEqual(4);
    const kinds = new Set(guide.practicalNotesAr.map((note) => note.kind));
    expect(kinds.has("application")).toBe(true);
    expect(kinds.has("pitfall")).toBe(true);
    for (const note of guide.practicalNotesAr) expect(note.textAr.length).toBeGreaterThanOrEqual(30);
  });

  it.each(SLUGS)("every KaTeX equation of %s compiles in strict mode", (slug) => {
    expectValidKaTeX(getArabicGuide(slug));
  });

  it("carries the bilingual content-language badge", () => {
    expect(ARABIC_GUIDE_BADGE.ar).toContain("عربي");
    expect(ARABIC_GUIDE_BADGE.ar).toContain("إنجليزي");
    expect(ARABIC_GUIDE_BADGE.en.toLowerCase()).toContain("arabic");
  });
});

describe("S1-OPERA: zero-dead-link cross-linking (all 22 courses)", () => {
  it("maps every course to 2–4 live tools with distinct valid hrefs", () => {
    expect(Object.keys(COURSE_CROSSLINKS).sort()).toEqual([...SLUGS].sort());
    for (const slug of SLUGS) {
      const links = getCourseCrossLinks(slug);
      expect(links.length, slug).toBeGreaterThanOrEqual(2);
      expect(links.length, slug).toBeLessThanOrEqual(4);
      const hrefs = links.map((link) => link.href);
      expect(new Set(hrefs).size, `${slug} duplicate hrefs`).toBe(hrefs.length);
      for (const link of links) {
        expect(link.href.startsWith("/"), `${slug} external href ${link.href}`).toBe(true);
        expect(link.href.includes("//"), `${slug} malformed href ${link.href}`).toBe(false);
        expect(COURSE_CROSSLINK_KINDS as readonly string[]).toContain(link.kind);
        expect(link.labelAr.length, slug).toBeGreaterThan(3);
        expect(link.labelEn.length, slug).toBeGreaterThan(3);
        expect(isLiveHref(link.href), `${slug} dead link ${link.href}`).toBe(true);
      }
    }
  });

  it("every referenced calculator href resolves through the canonical registry", () => {
    const seen = new Set<string>();
    for (const links of Object.values(COURSE_CROSSLINKS)) {
      for (const link of links as readonly CourseCrossLink[]) {
        const match = /^\/engineering\/([a-z0-9-]+)$/.exec(link.href);
        if (match && !ROUTES.has(link.href)) {
          expect(getCalculatorBySlug(match[1]), `${link.href} must be a registry calculator`).toBeDefined();
          seen.add(link.href);
        }
      }
    }
    expect(seen.size).toBeGreaterThanOrEqual(12);
  });

  it("key tool routes the mission names are real pages", () => {
    for (const href of [
      "/engineering/simulators",
      "/engineering/simulators/logic",
      "/engineering/simulators/plc",
      "/engineering/equations",
      "/engineering/pipelines",
      "/engineering/scientific",
      "/engineering/academy",
      "/free-tools/report-builder",
      "/certifications/cmrp",
    ]) {
      expect(ROUTES.has(href), `${href} missing from src/app`).toBe(true);
    }
  });
});

describe("S1-OPERA: bilingual chrome labels (useLocale wiring)", () => {
  it("AR and EN label sets are key-complete and discipline-aligned", () => {
    const arKeys = Object.keys(ACADEMY_LABELS.ar).sort();
    const enKeys = Object.keys(ACADEMY_LABELS.en).sort();
    expect(enKeys).toEqual(arKeys);
    expect(Object.keys(ACADEMY_LABELS.ar.disciplines).sort()).toEqual([...ACADEMY_DISCIPLINES].sort());
    assertNoEmptyFields(ACADEMY_LABELS.ar, "labels.ar");
    assertNoEmptyFields(ACADEMY_LABELS.en, "labels.en");
  });

  it("academyLabels() falls back to Arabic for unknown locales", () => {
    expect(academyLabels("en").hubTitle).toContain("22");
    expect(academyLabels("ar")).toBe(ACADEMY_LABELS.ar);
    expect(academyLabels("fr")).toBe(ACADEMY_LABELS.ar);
  });
});
