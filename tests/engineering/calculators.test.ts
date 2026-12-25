import { describe, expect, it } from "vitest";
import {
  CALCULATORS,
  getCalculatorBySlug,
  listCalculatorsByDiscipline,
  runCalculatorBySlug,
} from "@/domains/engineering/calculators/core/registry";
import { runCalculator } from "@/domains/engineering/calculators/core/runner";
import type { CalculatorDefinition } from "@/domains/engineering/calculators/core/types";

/**
 * Constitution §11.3: every calculator must pass its measured reference
 * examples through the ONE canonical runner, and must reject invalid,
 * non-finite and out-of-range inputs explicitly.
 */

describe("canonical registry invariants", () => {
  it("exposes exactly 20 unique slugs across the 6 disciplines (Wave C3)", () => {
    const slugs = CALCULATORS.map((definition) => definition.slug);
    expect(new Set(slugs).size).toBe(CALCULATORS.length);
    expect(CALCULATORS.length).toBe(20);
    expect(listCalculatorsByDiscipline("electrical").length).toBe(5);
    expect(listCalculatorsByDiscipline("mechanical").length).toBe(5);
    expect(listCalculatorsByDiscipline("hydraulic").length).toBe(4);
    expect(listCalculatorsByDiscipline("civil").length).toBe(2);
    expect(listCalculatorsByDiscipline("hvac").length).toBe(2);
    expect(listCalculatorsByDiscipline("reliability").length).toBe(2);
  });

  it("every definition carries >= 2 measured reference examples and KaTeX equations", () => {
    for (const definition of CALCULATORS) {
      expect(definition.referenceExamples.length).toBeGreaterThanOrEqual(2);
      expect(definition.equations.length).toBeGreaterThanOrEqual(1);
      for (const equation of definition.equations) {
        expect(equation.latex).toContain("\\");
      }
    }
  });

  it("returns undefined for unknown slugs (route maps it to 404)", () => {
    expect(getCalculatorBySlug("wirerope")).toBeUndefined();
    expect(runCalculatorBySlug("wirerope", {})).toBeUndefined();
  });
});

describe("all 20 calculators pass measured reference examples through the runner", () => {
  for (const definition of CALCULATORS) {
    describe(`${definition.slug} (${definition.discipline})`, () => {
      definition.referenceExamples.forEach((example, exampleIndex) => {
        it(`reference example ${exampleIndex + 1}: ${example.titleAr}`, () => {
          const outcome = runCalculator(definition, example.inputs);
          expect(outcome.ok).toBe(true);
          if (!outcome.ok) return;
          const result = outcome.result;
          expect(result.slug).toBe(definition.slug);
          for (const [key, expected] of Object.entries(example.expectedOutputs)) {
            const actual = result.outputs[key];
            expect(Number.isFinite(actual)).toBe(true);
            expect(Math.abs(actual - expected.value)).toBeLessThanOrEqual(expected.tolerance);
          }
          // runner echoes the equations used (LaTeX contract for KaTeX UI)
          expect(result.equations.length).toBeGreaterThan(0);
        });
      });
    });
  }
});

describe("generic runner rejection contract (all calculators)", () => {
  const definition: CalculatorDefinition = CALCULATORS[0];

  it("rejects NaN inputs with INVALID_INPUT", () => {
    const outcome = runCalculator(definition, { lineVoltage: NaN, lineCurrent: 10, powerFactor: 0.85 });
    expect(outcome.ok).toBe(false);
    if (outcome.ok) return;
    expect(outcome.error.code).toBe("INVALID_INPUT");
  });

  it("rejects Infinity inputs with INVALID_INPUT", () => {
    const outcome = runCalculator(definition, { lineVoltage: Infinity, lineCurrent: 10, powerFactor: 0.85 });
    expect(outcome.ok).toBe(false);
    if (outcome.ok) return;
    expect(outcome.error.code).toBe("INVALID_INPUT");
  });

  it("rejects non-numeric values with INVALID_INPUT", () => {
    const outcome = runCalculator(definition, { lineVoltage: "400", lineCurrent: 10, powerFactor: 0.85 });
    expect(outcome.ok).toBe(false);
    if (outcome.ok) return;
    expect(outcome.error.code).toBe("INVALID_INPUT");
  });

  it("rejects unknown field names with INVALID_INPUT (strict schema)", () => {
    const outcome = runCalculator(definition, {
      lineVoltage: 400,
      lineCurrent: 10,
      powerFactor: 0.85,
      unknownField: 1,
    });
    expect(outcome.ok).toBe(false);
    if (outcome.ok) return;
    expect(outcome.error.code).toBe("INVALID_INPUT");
  });

  it("rejects out-of-range values with OUT_OF_RANGE and field details", () => {
    const outcome = runCalculator(definition, { lineVoltage: 400, lineCurrent: 10, powerFactor: 1.5 });
    expect(outcome.ok).toBe(false);
    if (outcome.ok) return;
    expect(outcome.error.code).toBe("OUT_OF_RANGE");
    expect(outcome.error.details?.[0]?.field).toBe("powerFactor");
  });

  it("rejects physically impossible geometry explicitly (voltage-drop phases=2)", () => {
    const outcome = runCalculatorBySlug("voltage-drop", {
      voltage: 400,
      current: 10,
      oneWayLength: 10,
      crossSection: 2.5,
      resistivity: 0.0175,
      phases: 2,
      maxDropPercent: 5,
    });
    expect(outcome?.ok).toBe(false);
    if (outcome?.ok) return;
    expect(outcome?.error.code).toBe("SOLVER_FAILED");
  });

  it("rejects OEE inputs where downtime exceeds planned time", () => {
    const outcome = runCalculatorBySlug("oee-calculator", {
      plannedTimeMin: 100,
      downtimeMin: 120,
      idealCycleTimeSec: 60,
      totalCount: 10,
      goodCount: 10,
    });
    expect(outcome?.ok).toBe(false);
    if (outcome?.ok) return;
    expect(outcome?.error.code).toBe("SOLVER_FAILED");
  });

  it("rejects OEE inputs where good count exceeds total count", () => {
    const outcome = runCalculatorBySlug("oee-calculator", {
      plannedTimeMin: 480,
      downtimeMin: 10,
      idealCycleTimeSec: 60,
      totalCount: 10,
      goodCount: 12,
    });
    expect(outcome?.ok).toBe(false);
    if (outcome?.ok) return;
    expect(outcome?.error.code).toBe("SOLVER_FAILED");
  });

  it("rejects cylinder geometry where rod diameter >= bore diameter", () => {
    const outcome = runCalculatorBySlug("hydraulic-cylinder", {
      boreDiameter: 50,
      rodDiameter: 50,
      pressure: 140,
      supplyFlow: 40,
      targetSpeed: 0.1,
    });
    expect(outcome?.ok).toBe(false);
    if (outcome?.ok) return;
    expect(outcome?.error.code).toBe("SOLVER_FAILED");
  });

  it("rejects MTBF with zero operating hours via range validation", () => {
    const outcome = runCalculatorBySlug("mtbf-reliability", {
      operatingHours: 0,
      failures: 1,
      mttrHours: 2,
      missionHours: 10,
    });
    expect(outcome?.ok).toBe(false);
    if (outcome?.ok) return;
    expect(outcome?.error.code).toBe("OUT_OF_RANGE");
  });
});
