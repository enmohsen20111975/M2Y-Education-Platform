import { describe, expect, it } from "vitest";
import { CALCULATORS } from "@/domains/engineering/calculators/core/registry";
import {
  getEngineeringGuide,
  listEngineeringGuides,
  type EngineeringGuide,
} from "@/domains/engineering/calculators/core/engineering-guides";

/**
 * Wave S1 — Edge: the Engineering Standard & Field Guide layer must cover
 * 100% of the canonical calculator registry with complete bilingual content
 * (standard reference + when-to-use + design guidance + field tip) and zero
 * empty fields in either locale.
 */

const GUIDE_TEXT_FIELDS: Array<keyof Omit<EngineeringGuide, "slug">> = [
  "standardRef",
  "whenToUseAr",
  "whenToUseEn",
  "designGuidanceAr",
  "designGuidanceEn",
  "fieldTipAr",
  "fieldTipEn",
];

function isNonEmptyText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

describe("engineering-guides — 100% registry coverage", () => {
  it("provides a guide for every calculator slug in the canonical registry", () => {
    expect(CALCULATORS.length).toBe(20);
    for (const calculator of CALCULATORS) {
      const guide = getEngineeringGuide(calculator.slug);
      expect(guide, `missing guide for "${calculator.slug}"`).toBeDefined();
      expect(guide?.slug).toBe(calculator.slug);
    }
  });

  it("has no extra guides beyond the canonical registry slugs", () => {
    const registrySlugs = new Set(CALCULATORS.map((calculator) => calculator.slug));
    const guideSlugs = listEngineeringGuides().map((guide) => guide.slug);
    expect(guideSlugs.length).toBe(CALCULATORS.length);
    for (const slug of guideSlugs) {
      expect(registrySlugs.has(slug), `guide "${slug}" has no registered calculator`).toBe(true);
    }
  });

  it("exactly matches the canonical registry slug set (no drift)", () => {
    const registrySlugs = [...CALCULATORS.map((calculator) => calculator.slug)].sort();
    const guideSlugs = [...listEngineeringGuides().map((guide) => guide.slug)].sort();
    expect(guideSlugs).toEqual(registrySlugs);
  });
});

describe("engineering-guides — bilingual parity and zero empty fields", () => {
  it("keeps every guide field non-empty in every guide", () => {
    for (const guide of listEngineeringGuides()) {
      for (const field of GUIDE_TEXT_FIELDS) {
        expect(isNonEmptyText(guide[field]), `"${guide.slug}.${field}" must be a non-empty string`).toBe(true);
      }
    }
  });

  it("keeps a real international standard reference for every calculator", () => {
    for (const guide of listEngineeringGuides()) {
      expect(guide.standardRef.length).toBeGreaterThanOrEqual(4);
      expect(/[A-Z]/.test(guide.standardRef), `"${guide.slug}" standardRef must cite a standard`).toBe(true);
    }
  });

  it("keeps Arabic and English guidance meaningfully different and substantial", () => {
    for (const guide of listEngineeringGuides()) {
      expect(guide.whenToUseAr.length).toBeGreaterThanOrEqual(40);
      expect(guide.whenToUseEn.length).toBeGreaterThanOrEqual(40);
      expect(guide.designGuidanceAr.length).toBeGreaterThanOrEqual(60);
      expect(guide.designGuidanceEn.length).toBeGreaterThanOrEqual(60);
      expect(guide.fieldTipAr.length).toBeGreaterThanOrEqual(40);
      expect(guide.fieldTipEn.length).toBeGreaterThanOrEqual(40);
      expect(guide.whenToUseAr).not.toBe(guide.whenToUseEn);
      expect(guide.designGuidanceAr).not.toBe(guide.designGuidanceEn);
    }
  });

  it("cites at least one recognised standards body or code across the suite", () => {
    const bodies = ["IEC", "IEEE", "NEC", "ISO", "ASME", "ANSI", "ACI", "ASHRAE", "AGMA", "ASTM", "SMACNA", "SEMI", "MIL", "ECP"];
    const allRefs = listEngineeringGuides().map((guide) => guide.standardRef).join(" | ");
    const covered = bodies.filter((body) => allRefs.includes(body));
    expect(covered.length, `bodies covered: ${covered.join(", ")}`).toBeGreaterThanOrEqual(8);
  });
});

describe("engineering-guides — API surface", () => {
  it("returns undefined for unknown slugs without throwing", () => {
    expect(getEngineeringGuide("does-not-exist")).toBeUndefined();
  });

  it("exposes the full ordered list identical to lookup results", () => {
    const list = listEngineeringGuides();
    expect(list.length).toBe(20);
    for (const guide of list) {
      expect(getEngineeringGuide(guide.slug)).toEqual(guide);
    }
  });
});
