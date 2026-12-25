import { describe, expect, it } from "vitest";
import {
  CALCULATORS,
  getCalculatorBySlug,
  listCalculatorsByDiscipline,
  runCalculatorBySlug,
} from "@/domains/engineering/calculators/core/registry";

/**
 * Wave C3 expansion tests: the 12 new industrial calculators (8 → 20) must be
 * canonically registered, physically verified through the ONE runner, and
 * free of the permanently-forbidden wirerope / LCT_Maintenance modules.
 */

const NEW_SLUGS = [
  "transformer-sizing",
  "power-factor-correction",
  "cable-fault-current",
  "belt-pulley-drive",
  "gear-train",
  "bearing-l10-life",
  "orifice-flow",
  "pump-npsha",
  "rc-beam-bending",
  "concrete-mix-volume",
  "cooling-load",
  "duct-sizing",
] as const;

const SQRT3 = Math.sqrt(3);

describe("wave C3 registry expansion", () => {
  it("registers exactly the 12 new slugs on top of the 8 canonical ones", () => {
    expect(CALCULATORS.length).toBe(20);
    for (const slug of NEW_SLUGS) {
      expect(getCalculatorBySlug(slug), `missing new calculator: ${slug}`).toBeDefined();
    }
    expect(listCalculatorsByDiscipline("civil").map((d) => d.slug).sort()).toEqual([
      "concrete-mix-volume",
      "rc-beam-bending",
    ]);
    expect(listCalculatorsByDiscipline("hvac").map((d) => d.slug).sort()).toEqual([
      "cooling-load",
      "duct-sizing",
    ]);
  });

  it("never contains wirerope or LCT_Maintenance anywhere in the registry", () => {
    for (const definition of CALCULATORS) {
      const haystack = `${definition.slug} ${definition.nameEn} ${definition.nameAr}`.toLowerCase();
      expect(haystack).not.toContain("wirerope");
      expect(haystack).not.toContain("lct_maintenance");
    }
    expect(getCalculatorBySlug("wirerope")).toBeUndefined();
    expect(getCalculatorBySlug("LCT_Maintenance")).toBeUndefined();
  });

  it("every new definition carries >= 2 measured examples with expected outputs", () => {
    for (const slug of NEW_SLUGS) {
      const definition = getCalculatorBySlug(slug)!;
      expect(definition.referenceExamples.length).toBeGreaterThanOrEqual(2);
      expect(definition.equations.length).toBeGreaterThanOrEqual(1);
      for (const example of definition.referenceExamples) {
        expect(Object.keys(example.expectedOutputs).length).toBeGreaterThanOrEqual(1);
        expect(Object.keys(example.inputs).length).toBe(definition.inputFields.length);
      }
    }
  });
});

describe("all 12 new calculators pass their reference examples through the canonical runner", () => {
  for (const slug of NEW_SLUGS) {
    const definition = getCalculatorBySlug(slug)!;
    describe(`${slug} (${definition.discipline})`, () => {
      definition.referenceExamples.forEach((example, exampleIndex) => {
        it(`reference example ${exampleIndex + 1}: ${example.titleAr}`, () => {
          const outcome = runCalculatorBySlug(slug, example.inputs);
          expect(outcome?.ok).toBe(true);
          if (!outcome?.ok) return;
          for (const [key, expected] of Object.entries(example.expectedOutputs)) {
            const actual = outcome.result.outputs[key];
            expect(Number.isFinite(actual)).toBe(true);
            expect(Math.abs(actual - expected.value)).toBeLessThanOrEqual(expected.tolerance);
          }
        });
      });
    });
  }
});

/**
 * Independent physics re-derivation: expectations are recomputed inline from
 * the published formulas (never echoing solver output), with input values
 * different from the shipped reference examples.
 */
describe("wave C3 independent physics verification", () => {
  it("transformer-sizing: S = P/PF, margin, standard IEC rating, line current", () => {
    const outcome = runCalculatorBySlug("transformer-sizing", {
      loadPowerKW: 200,
      powerFactor: 0.9,
      growthMarginPct: 10,
      lineVoltage: 400,
    });
    expect(outcome?.ok).toBe(true);
    if (!outcome?.ok) return;
    const out = outcome.result.outputs;
    const required = (200 / 0.9) * 1.1;
    expect(out.loadKVA).toBeCloseTo(200 / 0.9, 6);
    expect(out.requiredKVA).toBeCloseTo(required, 6);
    expect(out.recommendedKVA).toBe(250); // smallest IEC rating ≥ 244.44
    expect(out.lineCurrentA).toBeCloseTo((250 * 1000) / (SQRT3 * 400), 6);
  });

  it("power-factor-correction: Qc = P(tan φ1 − tan φ2)", () => {
    const outcome = runCalculatorBySlug("power-factor-correction", {
      activePowerKW: 100,
      currentPowerFactor: 0.8,
      targetPowerFactor: 0.95,
      lineVoltage: 400,
    });
    expect(outcome?.ok).toBe(true);
    if (!outcome?.ok) return;
    const expectedKVAR =
      100 * (Math.tan(Math.acos(0.8)) - Math.tan(Math.acos(0.95)));
    const out = outcome.result.outputs;
    expect(out.requiredCapacitorKVAR).toBeCloseTo(expectedKVAR, 6);
    expect(out.capacitorCurrentA).toBeCloseTo((expectedKVAR * 1000) / (SQRT3 * 400), 6);
  });

  it("cable-fault-current: I_sc = V/(√3·(Zs + ρL/A))", () => {
    const outcome = runCalculatorBySlug("cable-fault-current", {
      systemVoltageV: 400,
      cableLengthM: 100,
      crossSectionMm2: 25,
      resistivityOhmMm2PerM: 0.0175,
      sourceImpedanceOhm: 0.02,
    });
    expect(outcome?.ok).toBe(true);
    if (!outcome?.ok) return;
    const out = outcome.result.outputs;
    const totalZ = 0.0175 * (100 / 25) + 0.02;
    expect(out.cableImpedanceOhm).toBeCloseTo(0.07, 9);
    expect(out.totalImpedanceOhm).toBeCloseTo(totalZ, 9);
    expect(out.boltedFaultCurrentKA).toBeCloseTo(400 / (SQRT3 * totalZ) / 1000, 6);
    expect(out.faultLevelMVA).toBeCloseTo((SQRT3 * 400 * (400 / (SQRT3 * totalZ))) / 1e6, 6);
  });

  it("belt-pulley-drive: n2 = n1·D1/D2·(1−s) and belt speed", () => {
    const outcome = runCalculatorBySlug("belt-pulley-drive", {
      driverRpm: 1000,
      driverDiameterMm: 100,
      drivenDiameterMm: 200,
      beltSlipPct: 5,
    });
    expect(outcome?.ok).toBe(true);
    if (!outcome?.ok) return;
    const out = outcome.result.outputs;
    expect(out.speedRatio).toBeCloseTo(2, 9);
    expect(out.drivenShaftRpm).toBeCloseTo(1000 * 0.5 * 0.95, 9);
    expect(out.beltSpeedMs).toBeCloseTo((Math.PI * 100 * 1000) / 60000, 9);
  });

  it("gear-train: ratio = (N2/N1)(N4/N3), torque with per-mesh efficiency", () => {
    const outcome = runCalculatorBySlug("gear-train", {
      inputTorqueNm: 2,
      inputSpeedRpm: 1200,
      stage1DriverTeeth: 10,
      stage1DrivenTeeth: 40,
      stage2DriverTeeth: 10,
      stage2DrivenTeeth: 50,
      meshEfficiency: 0.95,
    });
    expect(outcome?.ok).toBe(true);
    if (!outcome?.ok) return;
    const out = outcome.result.outputs;
    expect(out.totalRatio).toBeCloseTo(20, 9);
    expect(out.outputSpeedRpm).toBeCloseTo(60, 9);
    expect(out.outputTorqueNm).toBeCloseTo(2 * 20 * 0.95 * 0.95, 9);
  });

  it("bearing-l10-life: L10 = (C/P)^k with k=3 ball and k=10/3 roller", () => {
    const ball = runCalculatorBySlug("bearing-l10-life", {
      dynamicLoadRatingKN: 10,
      equivalentLoadKN: 2,
      bearingTypeCode: 1,
      operatingSpeedRpm: 1000,
    });
    expect(ball?.ok).toBe(true);
    if (ball?.ok) {
      expect(ball.result.outputs.l10MillionRevolutions).toBeCloseTo(125, 6);
      expect(ball.result.outputs.l10Hours).toBeCloseTo(125e6 / (1000 * 60), 6);
    }
    const roller = runCalculatorBySlug("bearing-l10-life", {
      dynamicLoadRatingKN: 10,
      equivalentLoadKN: 2,
      bearingTypeCode: 2,
      operatingSpeedRpm: 1000,
    });
    expect(roller?.ok).toBe(true);
    if (roller?.ok) {
      expect(roller.result.outputs.l10MillionRevolutions).toBeCloseTo(Math.pow(5, 10 / 3), 6);
    }
  });

  it("orifice-flow: Q = Cd·A·√(2ΔP/ρ)", () => {
    const outcome = runCalculatorBySlug("orifice-flow", {
      orificeDiameterMm: 8,
      differentialPressureBar: 0.5,
      dischargeCoefficient: 0.62,
      fluidDensityKgM3: 1000,
    });
    expect(outcome?.ok).toBe(true);
    if (!outcome?.ok) return;
    const areaM2 = (Math.PI * 8 ** 2) / 4 / 1e6;
    const velocity = Math.sqrt((2 * 0.5 * 1e5) / 1000);
    const out = outcome.result.outputs;
    expect(out.orificeAreaMm2).toBeCloseTo(areaM2 * 1e6, 6);
    expect(out.orificeVelocityMs).toBeCloseTo(velocity, 6);
    expect(out.flowRateLMin).toBeCloseTo(0.62 * areaM2 * velocity * 60000, 6);
  });

  it("pump-npsha: NPSHa = (Patm−Pvap)/(ρg) + hs − hf and margin vs NPSHr", () => {
    const outcome = runCalculatorBySlug("pump-npsha", {
      atmosphericPressureBar: 1.013,
      vaporPressureBar: 0.023,
      staticSuctionHeadM: 3,
      suctionFrictionLossM: 1,
      fluidDensityKgM3: 1000,
      npshRequiredM: 2.5,
    });
    expect(outcome?.ok).toBe(true);
    if (!outcome?.ok) return;
    const head = (1.013 - 0.023) * 1e5 / (1000 * 9.81);
    const out = outcome.result.outputs;
    expect(out.npshaM).toBeCloseTo(head + 3 - 1, 6);
    expect(out.cavitationMarginM).toBeCloseTo(head + 3 - 1 - 2.5, 6);
  });

  it("rc-beam-bending: M = wL²/8, V = wL/2, As = M/(0.87·fy·0.9d)", () => {
    const outcome = runCalculatorBySlug("rc-beam-bending", {
      spanLengthM: 5,
      uniformLoadKNM: 12,
      steelYieldMPa: 400,
      effectiveDepthMm: 500,
      beamWidthMm: 250,
    });
    expect(outcome?.ok).toBe(true);
    if (!outcome?.ok) return;
    const out = outcome.result.outputs;
    expect(out.maxBendingMomentKNm).toBeCloseTo((12 * 25) / 8, 9);
    expect(out.maxShearForceKN).toBeCloseTo(30, 9);
    expect(out.leverArmZMm).toBeCloseTo(450, 9);
    expect(out.requiredTensionSteelMm2).toBeCloseTo((37.5 * 1e6) / (0.87 * 400 * 450), 6);
  });

  it("concrete-mix-volume: dry factor 1.54, ratio split, bags and water", () => {
    const outcome = runCalculatorBySlug("concrete-mix-volume", {
      lengthM: 2,
      widthM: 3,
      thicknessM: 0.1,
      wastagePct: 0,
      cementParts: 1,
      sandParts: 2,
      aggregateParts: 4,
      waterCementRatio: 0.5,
    });
    expect(outcome?.ok).toBe(true);
    if (!outcome?.ok) return;
    const dry = 0.6 * 1.54;
    const cement = dry / 7;
    const out = outcome.result.outputs;
    expect(out.wetVolumeM3).toBeCloseTo(0.6, 9);
    expect(out.dryVolumeM3).toBeCloseTo(dry, 9);
    expect(out.cementVolumeM3).toBeCloseTo(cement, 9);
    expect(out.cementBags50Kg).toBeCloseTo((cement * 1440) / 50, 9);
    expect(out.sandVolumeM3).toBeCloseTo(dry * (2 / 7), 9);
    expect(out.aggregateVolumeM3).toBeCloseTo(dry * (4 / 7), 9);
    expect(out.waterLitres).toBeCloseTo(cement * 0.5 * 1000, 9);
  });

  it("cooling-load: envelope + solar + people + equipment in W → BTU/h → TR", () => {
    const outcome = runCalculatorBySlug("cooling-load", {
      wallAreaM2: 100,
      roofAreaM2: 0,
      windowAreaM2: 0,
      wallUValueWm2K: 0.5,
      roofUValueWm2K: 0.5,
      designTempDiffC: 20,
      windowSolarFactorWm2: 0,
      occupantsCount: 0,
      equipmentPowerW: 0,
      lightingPowerW: 0,
    });
    expect(outcome?.ok).toBe(true);
    if (!outcome?.ok) return;
    const out = outcome.result.outputs;
    expect(out.totalLoadW).toBeCloseTo(1000, 9);
    expect(out.totalLoadBTUh).toBeCloseTo(1000 * 3.41214, 6);
    expect(out.requiredTR).toBeCloseTo((1000 * 3.41214) / 12000, 6);
    expect(out.recommendedStandardTR).toBe(1);
  });

  it("duct-sizing: A = Q/(3600·v), round diameter, ASHRAE De", () => {
    const outcome = runCalculatorBySlug("duct-sizing", {
      airflowM3h: 3600,
      targetVelocityMs: 1,
      existingWidthMm: 1000,
      existingHeightMm: 1000,
    });
    expect(outcome?.ok).toBe(true);
    if (!outcome?.ok) return;
    const out = outcome.result.outputs;
    expect(out.requiredAreaM2).toBeCloseTo(1, 9);
    expect(out.equivalentRoundDiameterMm).toBeCloseTo(Math.sqrt(4 / Math.PI) * 1000, 6);
    expect(out.existingVelocityMs).toBeCloseTo(1, 9);
    const de = (1.3 * Math.pow(1e6, 0.625)) / Math.pow(2000, 0.25);
    expect(out.rectangularEquivalentDiameterMm).toBeCloseTo(de, 6);
  });

  it("runner rejects out-of-range and non-finite inputs explicitly", () => {
    const outOfRange = runCalculatorBySlug("bearing-l10-life", {
      dynamicLoadRatingKN: 5000,
      equivalentLoadKN: 2,
      bearingTypeCode: 1,
      operatingSpeedRpm: 1000,
    });
    if (!outOfRange) throw new Error("bearing-l10-life missing from registry");
    expect(outOfRange.ok).toBe(false);
    if (!outOfRange.ok) expect(outOfRange.error.code).toBe("OUT_OF_RANGE");
    const invalid = runCalculatorBySlug("orifice-flow", {
      orificeDiameterMm: Number.NaN,
      differentialPressureBar: 1,
      dischargeCoefficient: 0.61,
      fluidDensityKgM3: 1000,
    });
    if (!invalid) throw new Error("orifice-flow missing from registry");
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) expect(invalid.error.code).toBe("INVALID_INPUT");
  });
});
