/**
 * Public surface of the guided-challenges domain (Wave C3): one list of the
 * six canonical challenges, one grading dispatcher, and one pure tunable
 * applier shared by the UI and the grading tests.
 */
import type { ElectricalCircuitModel } from "../electrical";
import type { HydraulicCircuitModel } from "../hydraulic";
import { SimulatorTunableError } from "./types";
import { parseTunableId } from "./types";
import type { ChallengeGradingResult, SimulatorChallenge } from "./types";
import { ELECTRICAL_CHALLENGES, gradeElectrical } from "./electrical-challenges";
import { HYDRAULIC_CHALLENGES, gradeHydraulic } from "./hydraulic-challenges";

export type {
  ChallengeComparator,
  ChallengeDiscipline,
  ChallengeGradingResult,
  ChallengeMetricCheck,
  ChallengeTarget,
  ChallengeTunable,
  ElectricalChallenge,
  HydraulicChallenge,
  SimulatorChallenge,
} from "./types";
export { evaluateTarget, parseTunableId, SimulatorTunableError } from "./types";

/** All six guided challenges (3 electrical + 3 hydraulic), in teaching order. */
export const SIMULATOR_CHALLENGES: readonly SimulatorChallenge[] = [
  ...ELECTRICAL_CHALLENGES,
  ...HYDRAULIC_CHALLENGES,
];

export function getChallengeById(id: string): SimulatorChallenge | undefined {
  return SIMULATOR_CHALLENGES.find((challenge) => challenge.id === id);
}

/**
 * Grades any canonical challenge against a model of its discipline. The UI
 * always passes the model it obtained from the challenge itself, so the
 * discipline dispatch is the single runtime guarantee point.
 */
export function gradeChallenge(
  challenge: SimulatorChallenge,
  model: ElectricalCircuitModel | HydraulicCircuitModel,
): ChallengeGradingResult {
  if (challenge.discipline === "electrical") {
    return gradeElectrical(challenge, model as ElectricalCircuitModel);
  }
  return gradeHydraulic(challenge, model as HydraulicCircuitModel);
}

/** Numeric parameter keys that tunables may address on either model family. */
const NUMERIC_TUNABLE_PARAMS = new Set([
  // electrical
  "voltage",
  "maxCurrent",
  "resistance",
  "ratedVoltage",
  "ratedPower",
  // hydraulic
  "flowRateLMin",
  "maxPressureBar",
  "setPressureBar",
  "resistanceBarPerLMin",
  "areaMm2",
  "dischargeCoefficient",
  "lengthM",
  "diameterMm",
  "boreMm",
  "loadForceN",
  "densityKgM3",
  "viscosityPaS",
]);

/** Reads the current numeric value of one tunable from the model. */
export function readTunableValue(
  model: ElectricalCircuitModel | HydraulicCircuitModel,
  tunableId: string,
): number {
  const { componentId, paramKey } = parseTunableId(tunableId);
  const component = model.components.find((entry) => entry.id === componentId);
  if (!component) {
    throw new SimulatorTunableError(`لا يوجد عنصر بالمعرّف "${componentId}" في نموذج التحدي.`);
  }
  const value = (component.params as unknown as Record<string, unknown>)[paramKey];
  if (typeof value !== "number") {
    throw new SimulatorTunableError(`الخاصية "${paramKey}" ليست قيمة عددية قابلة للضبط.`);
  }
  return value;
}

/**
 * Returns a CLONE of the model with one tunable applied — pure, deterministic
 * and safe for React state updates. Rejects unknown components/params and
 * boolean switches (closed/open are not part of guided tuning).
 */
export function applyTunable<T extends ElectricalCircuitModel | HydraulicCircuitModel>(
  model: T,
  tunableId: string,
  value: number,
): T {
  if (!Number.isFinite(value)) {
    throw new SimulatorTunableError("قيمة الضبط يجب أن تكون رقماً محدوداً.");
  }
  const { componentId, paramKey } = parseTunableId(tunableId);
  if (!NUMERIC_TUNABLE_PARAMS.has(paramKey)) {
    throw new SimulatorTunableError(`الخاصية "${paramKey}" غير قابلة للضبط في التحديات الموجهة.`);
  }
  const clone = structuredClone(model) as T;
  const component = clone.components.find((entry) => entry.id === componentId);
  if (!component) {
    throw new SimulatorTunableError(`لا يوجد عنصر بالمعرّف "${componentId}" في نموذج التحدي.`);
  }
  const params = component.params as unknown as Record<string, number>;
  if (typeof params[paramKey] !== "number") {
    throw new SimulatorTunableError(`الخاصية "${paramKey}" ليست قيمة عددية قابلة للضبط.`);
  }
  params[paramKey] = value;
  return clone;
}
