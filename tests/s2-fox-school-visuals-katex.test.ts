import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { CurriculumFileSchema } from "../src/domains/school/core/types";
import type {
  DiagramBlockContent,
  MindMapBlockContent,
} from "../src/domains/certifications/content-schema";

/**
 * S2-FOX-SCHOOL-DIAGRAMS-MINDMAPS-KATEX verification:
 * 1. ≥25 mind-map + ≥25 diagram blocks across all 70 lessons (schema-valid).
 * 2. ≥1 mind-map per unit; every svg:<preset> reference resolves to a preset.
 * 3. ZERO unwrapped raw LaTeX / $$-markdown / mixed x-س pollution in prose.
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
  lesson: {
    formulasLatex?: string[];
    blocks?: Array<{ type: string; [k: string]: unknown }>;
    [k: string]: unknown;
  };
}

function loadLessons(): LessonEntry[] {
  const out: LessonEntry[] = [];
  for (const rel of FILES) {
    const data = JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8")) as {
      units: Array<{ slug: string; lessons: Array<Record<string, unknown>> }>;
    };
    for (const unit of data.units) {
      for (const lesson of unit.lessons) {
        out.push({ file: path.basename(rel), unitSlug: unit.slug, lessonSlug: lesson.slug as string, lesson });
      }
    }
  }
  return out;
}

const AR = "\u0621-\u064a";
const AR_CLASS = `[${AR}]`;
/** LaTeX commands that must never appear OUTSIDE $...$ delimiters in prose. */
const RAW_LATEX = /lim_\{|\\frac\{|\\int\b|\\sum_|\\sqrt|\\vec\{|\\theta|\\Delta|\\omega|\\sin|\\cos|\\tan|\\log|\\text\{|\\Rightarrow|\\binom|\\left|\\bar|\\hat|\\varepsilon|\\lambda|\\tau|\\Phi|\\Omega/;
function collectProseStrings(node: unknown, out: string[]): void {
  if (typeof node === "string") out.push(node);
  else if (Array.isArray(node)) node.forEach((item) => collectProseStrings(item, out));
  else if (node && typeof node === "object") {
    for (const [key, value] of Object.entries(node)) {
      if (key === "formulasLatex" || key === "latex" || key === "math") continue; // pure-LaTeX fields
      collectProseStrings(value, out);
    }
  }
}

describe("S2-FOX content schema integrity (canonical LessonViewer blocks)", () => {
  it("all 8 curriculum files parse through the canonical zod schema", () => {
    for (const rel of FILES) {
      const raw = JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));
      const parsed = CurriculumFileSchema.safeParse(raw);
      expect(parsed.success, `${rel} must satisfy CurriculumFileSchema`).toBe(true);
    }
  });

  it("the full curriculum still carries all 70 lessons across 20 units", () => {
    const lessons = loadLessons();
    expect(lessons.length).toBe(70);
    expect(new Set(lessons.map((entry) => `${entry.file}|${entry.unitSlug}`)).size).toBe(20);
  });
});

describe("S2-FOX visual enrichment — mind-map & diagram counts", () => {
  const lessons = loadLessons();
  const mindMaps: Array<{ entry: LessonEntry; block: MindMapBlockContent; index: number }> = [];
  const diagrams: Array<{ entry: LessonEntry; block: DiagramBlockContent; index: number }> = [];

  for (const entry of lessons) {
    (entry.lesson.blocks ?? []).forEach((block, index) => {
      if (block.type === "mind-map") mindMaps.push({ entry, block: block as unknown as MindMapBlockContent, index });
      if (block.type === "diagram") diagrams.push({ entry, block: block as unknown as DiagramBlockContent, index });
    });
  }

  it("delivers at least 25 mind-map blocks and at least 25 diagram blocks", () => {
    expect(mindMaps.length).toBeGreaterThanOrEqual(25);
    expect(diagrams.length).toBeGreaterThanOrEqual(25);
  });

  it("covers every one of the 20 units with at least one mind-map", () => {
    const unitSet = new Set(mindMaps.map(({ entry }) => `${entry.file}|${entry.unitSlug}`));
    expect(unitSet.size).toBe(20);
  });

  it("validates every mind-map block against the canonical structure", () => {
    for (const { entry, block } of mindMaps) {
      expect(block.title.length, `${entry.lessonSlug} mm title`).toBeGreaterThan(2);
      expect(block.root.length, `${entry.lessonSlug} mm root`).toBeGreaterThan(2);
      expect(block.branches.length, `${entry.lessonSlug} mm branches`).toBeGreaterThanOrEqual(1);
      for (const branch of block.branches) {
        expect(branch.label.length).toBeGreaterThan(1);
        expect(Array.isArray(branch.children)).toBe(true);
        expect(branch.children.length).toBeGreaterThan(0);
        if (branch.color) expect(["emerald", "blue", "amber", "violet", "rose"]).toContain(branch.color);
      }
    }
  });

  it("validates every diagram block and its technical svg preset coverage", () => {
    const presetsSource = fs.readFileSync(path.join(ROOT, "src/components/shared/lesson/diagram-presets.tsx"), "utf8");
    const definedPresets = new Set(
      [...presetsSource.matchAll(/^ {2}"?([a-z0-9-]+)"?: \(<g>/gm)].map((m) => m[1])
    );
    expect(definedPresets.size).toBeGreaterThanOrEqual(25);
    const referenced = new Set<string>();
    for (const { entry, block } of diagrams) {
      expect(block.nodes.length, `${entry.lessonSlug} dg nodes`).toBeGreaterThanOrEqual(2);
      expect(["flow", "comparison", "hierarchy", "cycle"]).toContain(block.variant);
      for (const node of block.nodes) {
        expect(node.id.length, `${entry.lessonSlug} node id`).toBeGreaterThan(0);
        expect(node.label.length).toBeGreaterThan(0);
      }
      const firstId = block.nodes[0].id;
      if (firstId.startsWith("svg:")) {
        const preset = firstId.slice(4);
        referenced.add(preset);
        expect(definedPresets.has(preset), `preset ${preset} must exist in diagram-presets.tsx`).toBe(true);
      }
    }
    expect(referenced.size).toBeGreaterThanOrEqual(25);
  });

  it("mandated topics are all covered by technical diagrams", () => {
    const presets = diagrams.map(({ block }) => block.nodes[0].id);
    for (const required of [
      "svg:limits-tangent", // limits / tangent slopes
      "svg:area-curve", // integrals / area under curve
      "svg:vector-3d", // 3D vectors
      "svg:incline-friction", // statics force triangle
      "svg:projectile", // projectile motion
      "svg:ohm-circuit", "svg:series-parallel", // Ohm / Kirchhoff circuits
      "svg:faraday-coil", // magnetic flux / Faraday coil
      "svg:dynamo-transformer", // AC dynamo / transformer
      "svg:photoelectric", // photoelectric effect
      "svg:bohr-levels", // Bohr energy levels
    ]) {
      expect(presets, `${required} must be present in content`).toContain(required);
    }
  });
});

describe("S2-FOX KaTeX hygiene — zero raw/mixed pollution", () => {
  it("has zero unwrapped raw LaTeX, $$-markdown, or odd $ counts in prose", () => {
    const violations: string[] = [];
    const lessons = loadLessons();
    for (const { file, lessonSlug, lesson } of lessons) {
      const prose: string[] = [];
      for (const [key, value] of Object.entries(lesson)) {
        if (key === "formulasLatex") continue; // pure-LaTeX field by design
        collectProseStrings(value, prose);
      }
      for (const text of prose) {
        if (!text) continue;
        const outside = text.split(/\$[^$]*\$/).join("");
        if (RAW_LATEX.test(outside)) violations.push(`${file}|${lessonSlug} RAW: ${text.slice(0, 60)}`);
        if (text.includes("**") || text.includes("$$")) violations.push(`${file}|${lessonSlug} MD/$$: ${text.slice(0, 60)}`);
        if (text.split("$").length % 2 === 0) violations.push(`${file}|${lessonSlug} ODD$: ${text.slice(0, 60)}`);
        for (const seg of text.match(/\$([^$]*)\$/g) ?? []) {
          const inner = seg.slice(1, -1);
          if ((inner.match(/\{/g) ?? []).length !== (inner.match(/\}/g) ?? []).length) {
            violations.push(`${file}|${lessonSlug} BRACE: ${seg.slice(0, 60)}`);
          }
          if (/[²³⁴°√₀₁₂⁻]/.test(inner)) violations.push(`${file}|${lessonSlug} UNICODE: ${seg.slice(0, 60)}`);
          const bareMath = inner.replace(/\\text\{[^}]*\}/g, ""); // Arabic inside \text{} is the canonical style
          if (new RegExp(AR_CLASS).test(bareMath)) violations.push(`${file}|${lessonSlug} AR-IN-$: ${seg.slice(0, 60)}`);
        }
      }
    }
    expect(violations, violations.slice(0, 8).join("\n")).toEqual([]);
  });

  it("has zero x/س mixed formulas (boundary-safe scan)", () => {
    const lessons = loadLessons();
    const violations: string[] = [];
    const mixedRe = new RegExp(`(?<![${AR}])س(?![${AR}])[0-9^\\u00b2\\u00b3+\\-\\u2212=]|[=(]\\s*س(?![${AR}])`);
    for (const { file, lessonSlug, lesson } of lessons) {
      const prose: string[] = [];
      collectProseStrings(lesson, prose);
      for (const text of prose) {
        if (mixedRe.test(text)) violations.push(`${file}|${lessonSlug}: ${text.slice(0, 60)}`);
      }
    }
    expect(violations, violations.slice(0, 8).join("\n")).toEqual([]);
  });

  it("keeps formulasLatex pure: balanced braces, no $ delimiters, no emptied text{}", () => {
    const lessons = loadLessons();
    for (const { file, lessonSlug, lesson } of lessons) {
      for (const formula of lesson.formulasLatex ?? []) {
        expect(formula.includes("$"), `${file}|${lessonSlug} formula must not embed $`).toBe(false);
        expect((formula.match(/\{/g) ?? []).length, `${file}|${lessonSlug} brace balance`).toBe((formula.match(/\}/g) ?? []).length);
        expect(formula.includes("\\text{}")).toBe(false);
      }
    }
  });
});
