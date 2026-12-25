/**
 * Guided Active Learning challenges contract (Wave C3). A challenge wraps a
 * canonical simulator model with tunable numeric parameters and measurable
 * pass/fail targets; grading always runs the ONE canonical solver for the
 * discipline and reads physics from its result — never a parallel model.
 */
import type {
  ElectricalCircuitModel,
  ElectricalSolveResult,
} from "../electrical";
import type {
  HydraulicCircuitModel,
  HydraulicSolveResult,
} from "../hydraulic";

export type ChallengeDiscipline = "electrical" | "hydraulic";

/** "equals" admits ± tolerance; the inequalities carry a tiny float epsilon. */
export type ChallengeComparator = "equals" | "atMost" | "atLeast";

/**
 * One editable numeric parameter of the challenge model, addressed as
 * "componentId/paramKey" (e.g. "r1/resistance"). Boolean parameters
 * (switches, valves) are intentionally not tunable.
 */
export interface ChallengeTunable {
  id: string;
  labelAr: string;
  unit: string;
  min: number;
  max: number;
  step: number;
}

export interface ChallengeTarget {
  metricKey: string;
  labelAr: string;
  unit: string;
  comparator: ChallengeComparator;
  target: number;
  /** Only used by "equals"; inequalities use a deterministic float epsilon. */
  tolerance: number;
}

export interface ElectricalChallenge {
  id: string;
  discipline: "electrical";
  titleAr: string;
  briefAr: string;
  hintAr: string;
  tunables: readonly ChallengeTunable[];
  targets: readonly ChallengeTarget[];
  initialModel: ElectricalCircuitModel;
  extractMetrics: (result: ElectricalSolveResult) => Record<string, number>;
}

export interface HydraulicChallenge {
  id: string;
  discipline: "hydraulic";
  titleAr: string;
  briefAr: string;
  hintAr: string;
  tunables: readonly ChallengeTunable[];
  targets: readonly ChallengeTarget[];
  initialModel: HydraulicCircuitModel;
  extractMetrics: (result: HydraulicSolveResult) => Record<string, number>;
}

export type SimulatorChallenge = ElectricalChallenge | HydraulicChallenge;

export interface ChallengeMetricCheck {
  metricKey: string;
  labelAr: string;
  unit: string;
  comparator: ChallengeComparator;
  target: number;
  tolerance: number;
  value: number;
  passed: boolean;
}

export interface ChallengeGradingResult {
  challengeId: string;
  passed: boolean;
  checks: ChallengeMetricCheck[];
  feedbackAr: string;
}

/** Deterministic epsilon so "≤ 0.01" survives binary floating point. */
function comparatorEpsilon(target: number): number {
  return Math.max(1e-9, Math.abs(target) * 1e-6);
}

export function evaluateTarget(
  target: Pick<ChallengeTarget, "comparator" | "target" | "tolerance">,
  value: number,
): boolean {
  if (!Number.isFinite(value)) return false;
  switch (target.comparator) {
    case "equals":
      return Math.abs(value - target.target) <= target.tolerance;
    case "atMost":
      return value <= target.target + comparatorEpsilon(target.target);
    case "atLeast":
      return value >= target.target - comparatorEpsilon(target.target);
  }
}

/** Splits "componentId/paramKey"; throws on malformed tunable ids. */
export function parseTunableId(tunableId: string): { componentId: string; paramKey: string } {
  const separator = tunableId.indexOf("/");
  if (separator <= 0 || separator === tunableId.length - 1) {
    throw new SimulatorTunableError(`معرّف قابل للضبط غير صالح: "${tunableId}"`);
  }
  return {
    componentId: tunableId.slice(0, separator),
    paramKey: tunableId.slice(separator + 1),
  };
}

export class SimulatorTunableError extends Error {
  constructor(messageAr: string) {
    super(messageAr);
    this.name = "SimulatorTunableError";
  }
}
