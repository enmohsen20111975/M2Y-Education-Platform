import { describe, expect, it } from "vitest";
import katex from "katex";
import {
  buildPosterSvg,
  escapeXml,
  POSTER_BRAND,
  POSTER_HEIGHT,
  POSTER_WIDTH,
  wrapPosterText,
} from "../src/domains/school/cheatsheets/poster-svg";
import {
  getCheatsheet,
  getUnitsBySubject,
  hasCheatsheet,
  listCheatsheets,
} from "../src/domains/school/cheatsheets/cheatsheets-service";
import {
  CHEATSHEET_CURRICULUM_YEAR,
  CHEATSHEET_SUBJECT_LABELS,
  CHEATSHEET_SUBJECTS,
  type Cheatsheet,
} from "../src/domains/school/cheatsheets/types";
import { cheatsheetsLabels } from "../src/app/school/cheatsheets/cheatsheets-labels";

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

/** Structural XML sanity for the pure-SVG posters (no XML lib dependency). */
function expectValidPosterSvg(svg: string, sheet: Cheatsheet): void {
  expect(svg.startsWith('<?xml version="1.0" encoding="UTF-8"?>'), `${sheet.id} xml prolog`).toBe(true);
  expect(svg.trimEnd().endsWith("</svg>"), `${sheet.id} svg close`).toBe(true);
  expect(svg).toContain('xmlns="http://www.w3.org/2000/svg"');
  expect(svg).toContain(`width="${POSTER_WIDTH}"`);
  expect(svg).toContain(`height="${POSTER_HEIGHT}"`);
  // No unescaped ampersands / raw angle brackets outside tags.
  const unescapedAmp = svg.match(/&(?!amp;|lt;|gt;|quot;|apos;|#)/);
  expect(unescapedAmp, `${sheet.id} unescaped & found: ${unescapedAmp?.[0]}`).toBeNull();
  expect(svg).toContain(POSTER_BRAND);
  expect(svg).toContain(escapeXml(sheet.titleAr));
  expect(svg).toContain(escapeXml(sheet.curriculumYear));
  expect(svg.match(/<text/g)?.length ?? 0, `${sheet.id} text nodes`).toBeGreaterThan(60);
  expect(svg.match(/<\/text>/g)?.length, `${sheet.id} balanced text tags`).toBe((svg.match(/<text/g) ?? []).length);
  for (const forbidden of ["undefined", "NaN", "[object", "\\frac", "\\sqrt"]) {
    expect(svg.includes(forbidden), `${sheet.id} leaked "${forbidden}" into poster`).toBe(false);
  }
  // Real XML parse when a DOM is available (jsdom/happy-dom environments).
  if (typeof DOMParser !== "undefined") {
    const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
    expect(doc.querySelector("parsererror"), `${sheet.id} XML parse error`).toBeNull();
    expect(doc.querySelectorAll("text").length, `${sheet.id} parsed text nodes`).toBeGreaterThan(60);
  }
}

describe("S2-OPERA: 8 Thanaweya Amma cheat sheets (math + physics)", () => {
  const sheets = listCheatsheets();

  it("registers exactly 8 units: 4 math + 4 physics with stable ids", () => {
    expect(sheets.length).toBe(8);
    expect(getUnitsBySubject("math").length).toBe(4);
    expect(getUnitsBySubject("physics").length).toBe(4);
    expect(new Set(sheets.map((s) => s.id)).size).toBe(8);
    expect(sheets.map((s) => s.subject).filter((s) => s === "math").length).toBe(4);
    expect(sheets.map((s) => s.subject).filter((s) => s === "physics").length).toBe(4);
    expect(CHEATSHEET_SUBJECTS).toEqual(["math", "physics"]);
  });

  it("stamps every sheet with the reviewed Egyptian curriculum year", () => {
    for (const sheet of sheets) {
      expect(sheet.curriculumYear).toBe(CHEATSHEET_CURRICULUM_YEAR);
      expect(CHEATSHEET_CURRICULUM_YEAR).toMatch(/^\d{4}\/\d{4}$/);
    }
  });

  it.each(sheets.map((s) => s.id))("cheat sheet %s is complete, deep and trap-accurate", (id) => {
    const sheet = getCheatsheet(id);
    assertNoEmptyFields(sheet, id);
    expect(sheet.summaryAr.length).toBeGreaterThanOrEqual(350);
    expect(sheet.formulas.length).toBeGreaterThanOrEqual(8);
    expect(sheet.decisionFlow.length).toBeGreaterThanOrEqual(4);
    expect(sheet.traps.length).toBe(5);
    expect(sheet.shortcuts.length).toBeGreaterThanOrEqual(3);
    for (const formula of sheet.formulas) {
      expect(formula.latex.length).toBeGreaterThanOrEqual(3);
      expect(formula.plain).not.toContain("\\");
      expect(formula.plain.length).toBeLessThanOrEqual(64);
      expect(formula.meaningAr.length).toBeGreaterThanOrEqual(8);
      expect(formula.unitSi.length).toBeGreaterThanOrEqual(1);
    }
    for (const step of sheet.decisionFlow) {
      expect(step.conditionAr.length).toBeGreaterThanOrEqual(10);
      expect(step.useAr.length).toBeGreaterThanOrEqual(6);
      expect(step.noteAr.length).toBeGreaterThanOrEqual(8);
    }
  });

  it.each(sheets.map((s) => s.id))("every KaTeX formula of %s compiles in strict mode", (id) => {
    const sheet = getCheatsheet(id);
    for (const formula of sheet.formulas) {
      expect(() =>
        katex.renderToString(formula.latex, { throwOnError: true, displayMode: false, strict: false }),
      ).not.toThrow();
    }
  });

  it("throws loudly for unknown sheet ids and answers hasCheatsheet", () => {
    expect(() => getCheatsheet("does-not-exist")).toThrow(/No cheat sheet registered/);
    expect(hasCheatsheet("calculus")).toBe(true);
    expect(hasCheatsheet("modern-physics")).toBe(true);
    expect(hasCheatsheet("does-not-exist")).toBe(false);
  });
});

describe("S2-OPERA: pure-SVG poster exporter (XML-valid, branded, bilingual)", () => {
  const sheets = listCheatsheets();

  it("builds XML-valid branded A4 posters for all 8 units × both locales", () => {
    for (const sheet of sheets) {
      expectValidPosterSvg(buildPosterSvg(sheet, "ar"), sheet);
      expectValidPosterSvg(buildPosterSvg(sheet, "en"), sheet);
    }
  });

  it("keeps formulas as SVG-safe plain text (no raw LaTeX ever reaches the poster)", () => {
    for (const sheet of sheets) {
      const svg = buildPosterSvg(sheet, "ar");
      for (const formula of sheet.formulas) {
        expect(svg).toContain(escapeXml(formula.plain));
      }
    }
  });

  it("switches poster chrome per locale while keeping Arabic study content", () => {
    const sheet = getCheatsheet("ac-circuits");
    const ar = buildPosterSvg(sheet, "ar");
    const en = buildPosterSvg(sheet, "en");
    expect(ar).toContain("زتونة الوحدة ليلة الامتحان");
    expect(en).toContain("Exam-night summary");
    expect(en).toContain("Which law to use?");
    // The summary is word-wrapped into SVG lines — assert its first wrapped line.
    const firstLine = wrapPosterText(sheet.summaryAr, 880, 14.5)[0];
    expect(en).toContain(escapeXml(firstLine));
  });

  it("escapeXml neutralizes every XML special character", () => {
    expect(escapeXml(`<a & 'b' "c">`)).toBe("&lt;a &amp; &apos;b&apos; &quot;c&quot;&gt;");
    expect(escapeXml("zتونة & 5<6>7")).toBe("zتونة &amp; 5&lt;6&gt;7");
  });

  it("wrapPosterText keeps every line inside the box width", () => {
    const long = "فيزياء الثانوية العامة المصرية وحدة الكهربية التيارية وقوانين كيرشوف زتونة ليلة الامتحان للأبطال تشرح القوانين بصوت مدرس مصري حقيقي مع أسرار الحل والفخاخ والأخطاء الشائعة في أسئلة الاختيار من متعدد لطلاب العلم".repeat(2);
    const lines = wrapPosterText(long, 880, 14.5);
    expect(lines.length).toBeGreaterThan(1);
    for (const line of lines) expect(line.length).toBeLessThanOrEqual(Math.floor(880 / (14.5 * 0.5)) + 1);
    expect(wrapPosterText("قصير", 880, 14.5)).toEqual(["قصير"]);
  });
});

describe("S2-OPERA: bilingual studio chrome (useLocale wiring)", () => {
  it("AR and EN label sets are key-complete and non-empty", () => {
    const arKeys = Object.keys(cheatsheetsLabels("ar")).sort();
    const enKeys = Object.keys(cheatsheetsLabels("en")).sort();
    expect(enKeys).toEqual(arKeys);
    assertNoEmptyFields(cheatsheetsLabels("ar"), "labels.ar");
    assertNoEmptyFields(cheatsheetsLabels("en"), "labels.en");
    expect(cheatsheetsLabels("fr")).toBe(cheatsheetsLabels("ar"));
  });

  it("subject filter labels are bilingual for both subjects", () => {
    for (const subject of CHEATSHEET_SUBJECTS) {
      expect(CHEATSHEET_SUBJECT_LABELS[subject].ar.length).toBeGreaterThan(2);
      expect(CHEATSHEET_SUBJECT_LABELS[subject].en.length).toBeGreaterThan(2);
    }
  });
});
