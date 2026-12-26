import { describe, expect, it } from "vitest";
import { ALL_MODULES, LEVELS, moduleById, modulesByLevel, totalModules, totalMinutes } from "../src/domains/school/foundations/foundations-service";
import { ALL_FORMULAS, BRANCHES, branchCount, groupsOf, searchFormulas, totalFormulas } from "../src/domains/school/formulas/formulas-service";
import {
  magnetismEngine, opticsEngine, frictionEngine, potentialEngine,
  transformerEngine, doubleSlitEngine, FRICTION_SURFACES,
} from "../src/domains/school/interactive-suite/engines-physics";
import {
  MATH_FUNCTIONS, mathFnValue, numericalDerivative, derivativeScan,
  riemannEngine, vectorsEngine, trigEngine, trigCurveSamples,
} from "../src/domains/school/interactive-suite/engines-math";
import {
  ELEMENTS_36, elementBySymbol, shellOccupancy, acidsBasesEngine,
  equilibriumEngine, cellEngine, dnaEngine, photosynthesisEngine,
} from "../src/domains/school/interactive-suite/engines-chembio";

/** S3-FOX: foundations bootcamp + formula encyclopedia + 16 deterministic simulators. */
describe("S3-FOX Part 1 — cumulative foundations bootcamp", () => {
  it("delivers all 12 cumulative modules with rich pedagogical content", () => {
    expect(totalModules()).toBe(12);
    for (const mod of ALL_MODULES) {
      expect(mod.understandAr.length, `${mod.id} understand`).toBeGreaterThanOrEqual(2);
      expect(mod.rules.length, `${mod.id} rules`).toBeGreaterThanOrEqual(3);
      expect(mod.examples.length, `${mod.id} examples`).toBe(2);
      expect(mod.checks.length, `${mod.id} checks`).toBe(2);
      expect(mod.fatalMistake.warningAr.length, `${mod.id} fatal mistake`).toBeGreaterThan(20);
      expect(mod.visual.length).toBeGreaterThan(3);
    }
    expect(totalMinutes()).toBeGreaterThan(60);
  });

  it("groups the 12 modules across the three school levels", () => {
    expect(LEVELS.length).toBe(3);
    for (const level of LEVELS) {
      const modules = modulesByLevel(level.id);
      expect(modules.length, `${level.id} has modules`).toBeGreaterThanOrEqual(2);
    }
    const levels = new Set(ALL_MODULES.map((mod) => mod.level));
    expect([...levels].sort()).toEqual(["elementary", "preparatory", "secondary"]);
  });

  it("resolves modules by id and keeps unique ordering", () => {
    expect(moduleById("vectors-sign-rules")?.order).toBe(12);
    const orders = ALL_MODULES.map((mod) => mod.order).sort((a, b) => a - b);
    expect(orders).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  });

  it("mandated curriculum topics are all present", () => {
    const ids = ALL_MODULES.map((mod) => mod.id);
    for (const required of ["fractions-ratios", "exponents-roots", "expansion-factoring", "equations-inequalities", "logarithms", "areas-volumes", "triangles-similarity", "circle-geometry", "trig-unit-circle", "coordinate-geometry", "si-units", "vectors-sign-rules"]) {
      expect(ids, `module ${required}`).toContain(required);
    }
  });
});

describe("S3-FOX Part 2 — unified visual formula encyclopedia", () => {
  it("curates at least 90 formulas across all 9 branches", () => {
    expect(totalFormulas()).toBeGreaterThanOrEqual(90);
    expect(BRANCHES.length).toBe(9);
    const branchIds = BRANCHES.map((branch) => branch.id);
    expect([...new Set(ALL_FORMULAS.map((formula) => formula.branch))].sort()).toEqual([...branchIds].sort());
    for (const branch of BRANCHES) {
      expect(branchCount(branch.id), `${branch.id} count`).toBeGreaterThanOrEqual(7);
    }
  });

  it("gives every formula a visual, variables with units, and when-to-use guidance", () => {
    for (const formula of ALL_FORMULAS) {
      expect(formula.visual.length, `${formula.id} visual`).toBeGreaterThan(3);
      expect(formula.whenToUseAr.length, `${formula.id} when`).toBeGreaterThan(10);
      expect(formula.variables.length, `${formula.id} variables`).toBeGreaterThanOrEqual(1);
      expect(formula.titleAr.length).toBeGreaterThan(3);
      expect(formula.titleEn.length).toBeGreaterThan(3);
      expect(formula.latex.includes("$"), `${formula.id} latex is pure`).toBe(false);
    }
  });

  it("searches instantly across Arabic, English & symbols, and filters by branch", () => {
    expect(searchFormulas("", "all").length).toBe(totalFormulas());
    expect(searchFormulas("قانون أوم", "all").map((f) => f.id)).toContain("e-ohm");
    expect(searchFormulas("ohm", "all").map((f) => f.id)).toContain("e-ohm");
    expect(searchFormulas("F", "statics").every((f) => f.branch === "statics")).toBe(true);
    expect(searchFormulas("لا يوجد شيء كهذا أبداً 12321", "all").length).toBe(0);
    const foundations = searchFormulas("", "foundations");
    expect(foundations.length).toBeGreaterThan(12);
    expect(groupsOf("dynamics").length).toBeGreaterThan(2);
    expect(groupsOf("foundations").length).toBeGreaterThan(4);
  });
});

describe("S3-FOX Part 3 — 16 deterministic simulators (ported engines)", () => {
  it("physics 1: magnetism follows B = μ₀I/2πr and F = BIL sinθ", () => {
    const out = magnetismEngine({ currentA: 10, distanceM: 0.1, coilTurns: 20, angleDeg: 90 });
    expect(out.wireFieldT).toBeCloseTo((4 * Math.PI * 1e-7 * 10) / (2 * Math.PI * 0.1), 15);
    expect(magnetismEngine({ currentA: 10, distanceM: 0.1, coilTurns: 20, angleDeg: 0 }).forcePerMeter).toBeCloseTo(0, 12);
    expect(magnetismEngine({ currentA: 10, distanceM: 0.1, coilTurns: 20, angleDeg: 90 }).forcePerMeter).toBeGreaterThan(0);
  });

  it("physics 2: optics obeys 1/f = 1/do + 1/di with magnification", () => {
    const out = opticsEngine({ element: "convex-lens", focalLengthCm: 10, objectDistanceCm: 30, objectHeightCm: 2 });
    expect(out.imageDistanceCm).toBeCloseTo(15, 6);
    expect(out.magnification).toBeCloseTo(-0.5, 6);
    expect(out.imageTypeAr).toContain("حقيقية");
    const diverging = opticsEngine({ element: "concave-lens", focalLengthCm: 10, objectDistanceCm: 30, objectHeightCm: 2 });
    expect(diverging.imageDistanceCm).toBeLessThan(0);
    expect(diverging.imageTypeAr).toContain("وهمية");
  });

  it("physics 3: friction respects static limit then kinetic plateau", () => {
    const stuck = frictionEngine({ surfaceId: "wood", massKg: 10, appliedForceN: 20, inclineDeg: 0 });
    expect(stuck.stateAr).toContain("ساكن");
    expect(stuck.netForceN).toBe(0);
    const moving = frictionEngine({ surfaceId: "wood", massKg: 10, appliedForceN: 80, inclineDeg: 0 });
    expect(moving.acceleration).toBeCloseTo((80 - 0.3 * 10 * 9.8) / 10, 9);
    const incline = frictionEngine({ surfaceId: "ice", massKg: 10, appliedForceN: 0, inclineDeg: 30 });
    expect(incline.weightParallelN).toBeCloseTo(10 * 9.8 * 0.5, 9);
    expect(FRICTION_SURFACES.length).toBeGreaterThanOrEqual(4);
  });

  it("physics 4: electric potential superposes algebraically (V) and vectorially (E)", () => {
    const out = potentialEngine({ charges: [{ xCm: 30, yCm: 50, chargeNanoC: 5 }, { xCm: 70, yCm: 50, chargeNanoC: -5 }], probeXCm: 50, probeYCm: 50 });
    expect(out.potentialV).toBeCloseTo(0, 6);
    expect(out.fieldMag).toBeGreaterThan(0);
    const single = potentialEngine({ charges: [{ xCm: 30, yCm: 50, chargeNanoC: 5 }], probeXCm: 30, probeYCm: 80 });
    expect(single.potentialV).toBeGreaterThan(0);
    expect(single.contributions.length).toBe(1);
  });

  it("physics 5: transformer obeys Vs/Vp = Ns/Np with efficiency", () => {
    const out = transformerEngine({ primaryVoltageV: 220, primaryTurns: 1000, secondaryTurns: 100, secondaryLoadOhm: 22, efficiencyPct: 100 });
    expect(out.secondaryVoltageV).toBeCloseTo(22, 9);
    expect(out.secondaryCurrentA).toBeCloseTo(1, 9);
    expect(out.typeAr).toContain("خافض");
    const stepUp = transformerEngine({ primaryVoltageV: 100, primaryTurns: 100, secondaryTurns: 500, secondaryLoadOhm: 50, efficiencyPct: 90 });
    expect(stepUp.secondaryVoltageV).toBeCloseTo(500, 9);
    expect(stepUp.typeAr).toContain("رافع");
    expect(stepUp.outputPowerW).toBeLessThan(stepUp.inputPowerW);
  });

  it("physics 6: double slit spacing Δy = λL/d and fringe position m·Δy", () => {
    const out = doubleSlitEngine({ wavelengthNm: 600, slitSeparationUm: 20, screenDistanceCm: 100, fringeIndex: 2 });
    expect(out.fringeSpacingMm).toBeCloseTo((600e-9 * 1 / 20e-6) * 1000, 6);
    expect(out.fringePositionMm).toBeCloseTo(2 * out.fringeSpacingMm, 9);
    expect(out.pathDifferenceM).toBeCloseTo(2 * 600e-9, 18);
    expect(out.intensityProfile.length).toBe(61);
    expect(Math.max(...out.intensityProfile.map((p) => p.intensity))).toBeCloseTo(1, 9);
  });

  it("math 1: derivatives are accurate (polynomial & trig) and scan converges", () => {
    expect(numericalDerivative("parabola", 2)).toBeCloseTo(1, 4); // f = x²−3x → 2x−3 = 1
    expect(numericalDerivative("poly", 1)).toBeCloseTo(-4.5, 3); // f = .5x³−4x²+2x → 1.5−8+2 = −4.5
    expect(numericalDerivative("sine", 0)).toBeCloseTo(3, 3);
    const scan = derivativeScan("sine", 0, 6.28, 50);
    expect(scan.length).toBe(51);
    expect(MATH_FUNCTIONS.length).toBe(5);
  });

  it("math 2: Riemann sums converge to exact integrals as n grows", () => {
    const coarse = riemannEngine({ fnId: "parabola", from: 0, to: 3, rectangles: 5, method: "midpoint" });
    const fine = riemannEngine({ fnId: "parabola", from: 0, to: 3, rectangles: 300, method: "midpoint" });
    expect(fine.area).toBeCloseTo(-4.5, 2); // ∫₀³ (x²−3x) dx = 9 − 13.5 = −4.5
    expect(Math.abs(fine.area + 4.5)).toBeLessThan(Math.abs(coarse.area + 4.5));
    const trapezoid = riemannEngine({ fnId: "parabola", from: 0, to: 3, rectangles: 300, method: "trapezoid" });
    expect(trapezoid.area).toBeCloseTo(-4.5, 2);
    expect(mathFnValue("reciprocal", 0)).toBeNaN();
  });

  it("math 3: vectors resolve, combine and dot correctly", () => {
    const out = vectorsEngine({ magnitudeA: 3, angleADeg: 0, magnitudeB: 4, angleBDeg: 90 });
    expect(out.resultantMag).toBeCloseTo(5, 12);
    expect(out.resultantAngleDeg).toBeCloseTo(53.13, 2);
    expect(out.dotProduct).toBeCloseTo(0, 12);
    const same = vectorsEngine({ magnitudeA: 3, angleADeg: 0, magnitudeB: 4, angleBDeg: 0 });
    expect(same.resultantMag).toBeCloseTo(7, 12);
    expect(same.dotProduct).toBeCloseTo(12, 12);
  });

  it("math 4: trig values, quadrants & reference angles are exact", () => {
    const q1 = trigEngine({ angleDeg: 30 });
    expect(q1.sin).toBeCloseTo(0.5, 12);
    expect(q1.cos).toBeCloseTo(Math.sqrt(3) / 2, 12);
    const q2 = trigEngine({ angleDeg: 150 });
    expect(q2.sin).toBeCloseTo(0.5, 12);
    expect(q2.cos).toBeCloseTo(-Math.sqrt(3) / 2, 12);
    expect(q2.quadrantAr).toContain("الثاني");
    expect(q2.referenceDeg).toBe(30);
    expect(trigEngine({ angleDeg: 90 }).tan).toBeNull();
    expect(trigCurveSamples(2, 72).length).toBe(73);
  });

  it("chem 1: periodic table data, lookup & shell occupancy", () => {
    const sodium = elementBySymbol("Na");
    expect(sodium?.z).toBe(11);
    expect(sodium?.group).toBe(1);
    expect(shellOccupancy(11)).toEqual([2, 8, 1]);
    expect(shellOccupancy(1)).toEqual([1]);
    expect(ELEMENTS_36.length).toBeGreaterThanOrEqual(25);
    expect(elementBySymbol("XX")).toBeUndefined();
  });

  it("chem 2: pH math with neutralization endpoint", () => {
    const neutral = acidsBasesEngine({ acidConcentrationM: 0.1, acidVolumeMl: 50, baseConcentrationM: 0.1, baseVolumeMl: 50 });
    expect(neutral.ph).toBeCloseTo(7, 6);
    expect(neutral.neutralized).toBe(true);
    const acidic = acidsBasesEngine({ acidConcentrationM: 0.1, acidVolumeMl: 100, baseConcentrationM: 0.1, baseVolumeMl: 0 });
    expect(acidic.ph).toBeCloseTo(1, 5);
    const basic = acidsBasesEngine({ acidConcentrationM: 0, acidVolumeMl: 0, baseConcentrationM: 0.1, baseVolumeMl: 100 });
    expect(basic.ph).toBeCloseTo(13, 5);
  });

  it("chem 3: equilibrium relaxes toward Kc and reports the shift", () => {
    const out = equilibriumEngine({ initialAMol: 2, initialBMol: 0, kc: 3 });
    expect(out.quotientQ).toBeCloseTo(3, 1);
    expect(out.curve.length).toBe(25);
    expect(out.finalA + out.finalB).toBeCloseTo(2, 6);
    expect(out.shiftAr.length).toBeGreaterThan(10);
  });

  it("bio 1: cell diffusion equalizes concentrations in the right direction", () => {
    const hypertonic = cellEngine({ outsideConcPct: 5, cellConcPct: 1, minutes: 10 });
    expect(hypertonic.directionAr).toContain("انكماش");
    expect(hypertonic.volumeChangePct).toBeGreaterThan(0);
    const isotonic = cellEngine({ outsideConcPct: 2, cellConcPct: 2, minutes: 5 });
    expect(isotonic.equilibriumReached).toBe(true);
    expect(hypertonic.outsideCurve.length).toBeGreaterThan(4);
  });

  it("bio 2: DNA complements A-T / C-G and transcribes U for T", () => {
    const out = dnaEngine("ATGCCG");
    expect(out.complement).toBe("TACGGC");
    expect(out.mrna).toBe("UACGGC");
    expect(out.gcPercent).toBeCloseTo((4 / 6) * 100, 6); // G,C,C,G = 4 of 6
    expect(out.valid).toBe(true);
    expect(dnaEngine("ATX").valid).toBe(false);
    expect(dnaEngine("").complement).toBe("");
  });

  it("bio 3: photosynthesis rate respects limiting factors", () => {
    const dark = photosynthesisEngine({ lightIntensityPct: 0, co2Pct: 0.4, temperatureC: 30 });
    expect(dark.ratePercent).toBeCloseTo(0, 9);
    const bright = photosynthesisEngine({ lightIntensityPct: 100, co2Pct: 0.4, temperatureC: 30 });
    expect(bright.ratePercent).toBeGreaterThan(90);
    const hot = photosynthesisEngine({ lightIntensityPct: 100, co2Pct: 0.4, temperatureC: 45 });
    expect(hot.ratePercent).toBeLessThan(bright.ratePercent);
    expect(bright.limitingAr).toContain("المحدد");
    expect(bright.curve.length).toBe(21);
  });
});

describe("S3-FOX cross-cutting hygiene", () => {
  it("no formula latex embeds $ delimiters or unbalanced braces", () => {
    for (const formula of ALL_FORMULAS) {
      expect((formula.latex.match(/\{/g) ?? []).length).toBe((formula.latex.match(/\}/g) ?? []).length);
    }
  });
  it("foundations rules & example answers wrap math in $…$ (KaTeX-clean prose)", () => {
    for (const mod of ALL_MODULES) {
      for (const rule of mod.rules) {
        expect(rule.latex.includes("$")).toBe(false);
      }
      for (const example of mod.examples) {
        expect(example.problemAr).toMatch(/\$/); // formulas embedded via MathText
        expect(example.answerAr).toMatch(/\$/);
      }
    }
  });
});
