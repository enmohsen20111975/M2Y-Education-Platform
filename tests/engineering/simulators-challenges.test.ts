import { describe, expect, it } from "vitest";
import {
  applyTunable,
  getChallengeById,
  gradeChallenge,
  readTunableValue,
  SIMULATOR_CHALLENGES,
} from "@/domains/engineering/simulators/challenges";
import { evaluateTarget, SimulatorTunableError } from "@/domains/engineering/simulators/challenges/types";

/**
 * Wave C3 guided-challenge tests: six hands-on challenges (3 electrical +
 * 3 hydraulic) whose grading always re-runs the canonical W8-C solvers.
 * The shipped initial state must FAIL every challenge, and at least one
 * measured tuning solution must PASS — deterministically, twice in a row.
 */

/** Verified tuning solutions (measured against the real solvers). */
const SOLUTIONS: Record<string, Record<string, number>> = {
  "divider-calibration": { "r1/resistance": 1640, "r2/resistance": 820 },
  "lamp-current-limit": { "r1/resistance": 12 },
  "parallel-branch-balance": { "r1/resistance": 6 },
  "press-force-target": { "relief1/setPressureBar": 200 },
  "throttle-speed-tune": { "thr1/areaMm2": 7.5 },
  "relief-calibration": { "relief1/setPressureBar": 79, "pump/flowRateLMin": 50 },
};

/** Alternative engineering solutions — the windows admit more than one path. */
const ALTERNATE_SOLUTIONS: Record<string, Record<string, number>> = {
  "divider-calibration": { "src/voltage": 12, "r1/resistance": 500, "r2/resistance": 1000 },
  "throttle-speed-tune": { "thr1/areaMm2": 7 },
  "relief-calibration": { "relief1/setPressureBar": 85, "pump/flowRateLMin": 20 },
};

function tunedModel(challengeId: string, tunables: Record<string, number>) {
  const challenge = getChallengeById(challengeId)!;
  let model = structuredClone(challenge.initialModel);
  for (const [tunableId, value] of Object.entries(tunables)) {
    model = applyTunable(model, tunableId, value);
  }
  return model;
}

describe("challenge catalogue invariants", () => {
  it("exposes exactly 6 unique challenges: 3 electrical + 3 hydraulic", () => {
    expect(SIMULATOR_CHALLENGES.length).toBe(6);
    expect(new Set(SIMULATOR_CHALLENGES.map((c) => c.id)).size).toBe(6);
    expect(SIMULATOR_CHALLENGES.filter((c) => c.discipline === "electrical").length).toBe(3);
    expect(SIMULATOR_CHALLENGES.filter((c) => c.discipline === "hydraulic").length).toBe(3);
  });

  it("every challenge carries tunables, targets, a brief and an initial model", () => {
    for (const challenge of SIMULATOR_CHALLENGES) {
      expect(challenge.tunables.length).toBeGreaterThanOrEqual(1);
      expect(challenge.targets.length).toBeGreaterThanOrEqual(1);
      expect(challenge.briefAr.length).toBeGreaterThan(20);
      expect(challenge.hintAr.length).toBeGreaterThan(10);
      expect(challenge.initialModel.components.length).toBeGreaterThanOrEqual(3);
      for (const tunable of challenge.tunables) {
        expect(tunable.id).toContain("/");
        expect(tunable.max).toBeGreaterThan(tunable.min);
        expect(tunable.step).toBeGreaterThan(0);
      }
    }
  });
});

describe("deterministic grading: initial fails, solutions pass", () => {
  for (const challenge of SIMULATOR_CHALLENGES) {
    describe(`${challenge.id} (${challenge.discipline})`, () => {
      it("shipped initial state does NOT satisfy the targets", () => {
        const grading = gradeChallenge(challenge, challenge.initialModel);
        expect(grading.challengeId).toBe(challenge.id);
        expect(grading.passed).toBe(false);
        expect(grading.checks.length).toBe(challenge.targets.length);
        expect(grading.feedbackAr).toContain("لم تتحقق");
      });

      it("verified tuning solution passes ALL targets", () => {
        const model = tunedModel(challenge.id, SOLUTIONS[challenge.id]);
        const grading = gradeChallenge(challenge, model);
        expect(grading.passed).toBe(true);
        for (const check of grading.checks) {
          expect(check.passed, `${check.metricKey} = ${check.value}`).toBe(true);
        }
        expect(grading.feedbackAr).toContain("أحسنت");
      });

      it("grading is deterministic — identical result on a second run", () => {
        const model = tunedModel(challenge.id, SOLUTIONS[challenge.id]);
        const first = gradeChallenge(challenge, model);
        const second = gradeChallenge(challenge, structuredClone(model));
        expect(JSON.stringify(second)).toBe(JSON.stringify(first));
      });

      const alternate = ALTERNATE_SOLUTIONS[challenge.id];
      if (alternate) {
        it("accepts an alternative engineering solution within the spec window", () => {
          const grading = gradeChallenge(challenge, tunedModel(challenge.id, alternate));
          expect(grading.passed).toBe(true);
        });
      }
    });
  }
});

describe("tunable application contract", () => {
  it("applyTunable returns a mutated CLONE and never mutates the source model", () => {
    const challenge = getChallengeById("lamp-current-limit")!;
    const before = structuredClone(challenge.initialModel);
    const tuned = applyTunable(challenge.initialModel, "r1/resistance", 12);
    expect(JSON.stringify(challenge.initialModel)).toBe(JSON.stringify(before));
    expect(readTunableValue(tuned, "r1/resistance")).toBe(12);
    expect(readTunableValue(challenge.initialModel, "r1/resistance")).toBe(4);
  });

  it("rejects unknown components, unknown params, boolean switches and non-finite values", () => {
    const challenge = getChallengeById("divider-calibration")!;
    expect(() => applyTunable(challenge.initialModel, "ghost/resistance", 100)).toThrow(
      SimulatorTunableError,
    );
    expect(() => applyTunable(challenge.initialModel, "r1/colour", 100)).toThrow(
      SimulatorTunableError,
    );
    expect(() => applyTunable(challenge.initialModel, "r1/resistance", Number.NaN)).toThrow(
      SimulatorTunableError,
    );
    const hydraulic = getChallengeById("press-force-target")!;
    expect(() => applyTunable(hydraulic.initialModel, "dv1/open", 1)).toThrow(SimulatorTunableError);
  });

  it("target evaluation: equals with tolerance, inequalities with float epsilon", () => {
    const equals = { comparator: "equals" as const, target: 8, tolerance: 0.1 };
    expect(evaluateTarget(equals, 7.95)).toBe(true);
    expect(evaluateTarget(equals, 8.2)).toBe(false);
    const atMost = { comparator: "atMost" as const, target: 0.01, tolerance: 0 };
    expect(evaluateTarget(atMost, 0.010000000000000002)).toBe(true); // epsilon
    expect(evaluateTarget(atMost, 0.02)).toBe(false);
    const atLeast = { comparator: "atLeast" as const, target: 100, tolerance: 0 };
    expect(evaluateTarget(atLeast, 99.999999999)).toBe(true); // epsilon
    expect(evaluateTarget(atLeast, 50)).toBe(false);
    expect(evaluateTarget(atMost, Number.NaN)).toBe(false);
  });
});
