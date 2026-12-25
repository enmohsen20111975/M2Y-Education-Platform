/**
 * Guided electrical challenges (Wave C3): three hands-on DC-circuit tuning
 * tasks on the canonical W8-C electrical model. Learners adjust numeric
 * parameters until the measured physics hits the target spec; grading always
 * re-solves the circuit with solveElectricalCircuit (never a side model).
 */
import {
  solveElectricalCircuit,
  type ElectricalCircuitModel,
  type ElectricalSolveResult,
} from "../electrical";
import type {
  ChallengeGradingResult,
  ChallengeMetricCheck,
  ElectricalChallenge,
} from "./types";
import { evaluateTarget } from "./types";

/** Metric extraction shared by all electrical challenges. */
export function extractElectricalMetrics(result: ElectricalSolveResult): Record<string, number> {
  const metrics: Record<string, number> = {
    equivalentResistanceOhms: result.equivalentResistanceOhms ?? Number.NaN,
    totalDeliveredPowerW: result.totalDeliveredPowerW,
  };
  for (const node of result.nodes) {
    metrics[`node:${node.label}.voltageV`] = node.voltageV;
  }
  for (const element of result.elements) {
    metrics[`${element.id}.currentA`] = element.currentA;
    metrics[`${element.id}.voltageDropV`] = element.voltageDropV;
    metrics[`${element.id}.powerW`] = element.powerW;
  }
  return metrics;
}

function gradeElectricalChallenge(
  challenge: ElectricalChallenge,
  model: ElectricalCircuitModel,
): ChallengeGradingResult {
  const result = solveElectricalCircuit(model);
  const metrics = challenge.extractMetrics(result);
  const checks: ChallengeMetricCheck[] = challenge.targets.map((target) => {
    const value = metrics[target.metricKey];
    return {
      metricKey: target.metricKey,
      labelAr: target.labelAr,
      unit: target.unit,
      comparator: target.comparator,
      target: target.target,
      tolerance: target.tolerance,
      value,
      passed: evaluateTarget(target, value),
    };
  });
  const passed = checks.length > 0 && checks.every((check) => check.passed);
  const failed = checks.filter((check) => !check.passed);
  const feedbackAr = passed
    ? "أحسنت! جميع القياسات المستهدفة تحققت في الدائرة."
    : `لم تتحقق المواصفات بعد: ${failed
        .map((check) => `${check.labelAr} = ${formatMetricValue(check.value)} ${check.unit}`)
        .join("، ")}.`;
  return { challengeId: challenge.id, passed, checks, feedbackAr };
}

function formatMetricValue(value: number): string {
  return Number.isFinite(value) ? value.toFixed(4) : "غير محدد";
}

function loopWires(ids: string[]): ElectricalCircuitModel["wires"] {
  const wires = ids.slice(0, -1).map((id, index) => ({
    id: `wire-${index + 1}`,
    fromComponentId: id,
    fromTerminal: "b" as const,
    toComponentId: ids[index + 1],
    toTerminal: "a" as const,
  }));
  wires.push({
    id: "wire-return",
    fromComponentId: ids[ids.length - 1],
    fromTerminal: "b",
    toComponentId: ids[0],
    toTerminal: "a",
  });
  return wires;
}

const VOLTAGE_DIVIDER: ElectricalCircuitModel = {
  title: "تحدي معايرة مقسم الجهد",
  components: [
    { id: "src", label: "المصدر", kind: "voltage-source", x: 40, y: 170, params: { voltage: 24, maxCurrent: 10 } },
    { id: "r1", label: "المقاومة الأولى", kind: "resistor", x: 300, y: 170, params: { resistance: 1000, maxCurrent: 1 } },
    { id: "r2", label: "مجس القياس", kind: "resistor", x: 520, y: 170, params: { resistance: 2000, maxCurrent: 1 } },
  ],
  wires: loopWires(["src", "r1", "r2"]),
};

const LAMP_PROTECTION: ElectricalCircuitModel = {
  title: "تحدي حماية المصباح",
  components: [
    { id: "src", label: "مصدر 12 فولت", kind: "voltage-source", x: 40, y: 170, params: { voltage: 12, maxCurrent: 10 } },
    { id: "r1", label: "مقاومة الحد", kind: "resistor", x: 300, y: 170, params: { resistance: 4, maxCurrent: 2 } },
    { id: "lamp", label: "مصباح 6V/3W", kind: "load", x: 520, y: 170, params: { ratedVoltage: 6, ratedPower: 3 } },
  ],
  wires: loopWires(["src", "r1", "lamp"]),
};

const PARALLEL_BALANCE: ElectricalCircuitModel = {
  title: "تحدي موازنة الفروع المتوازية",
  components: [
    { id: "src", label: "المصدر", kind: "voltage-source", x: 40, y: 180, params: { voltage: 12, maxCurrent: 20 } },
    { id: "r1", label: "الفرع القابل للضبط", kind: "resistor", x: 320, y: 60, params: { resistance: 3, maxCurrent: 10 } },
    { id: "r2", label: "الفرع الثاني", kind: "resistor", x: 320, y: 180, params: { resistance: 3, maxCurrent: 10 } },
    { id: "r3", label: "الفرع الثالث", kind: "resistor", x: 320, y: 300, params: { resistance: 12, maxCurrent: 10 } },
  ],
  wires: [
    { id: "wire-1", fromComponentId: "src", fromTerminal: "b", toComponentId: "r1", toTerminal: "a" },
    { id: "wire-2", fromComponentId: "src", fromTerminal: "b", toComponentId: "r2", toTerminal: "a" },
    { id: "wire-3", fromComponentId: "src", fromTerminal: "b", toComponentId: "r3", toTerminal: "a" },
    { id: "wire-4", fromComponentId: "r1", fromTerminal: "b", toComponentId: "src", toTerminal: "a" },
    { id: "wire-5", fromComponentId: "r2", fromTerminal: "b", toComponentId: "src", toTerminal: "a" },
    { id: "wire-6", fromComponentId: "r3", fromTerminal: "b", toComponentId: "src", toTerminal: "a" },
  ],
};

export const ELECTRICAL_CHALLENGES: readonly ElectricalChallenge[] = [
  {
    id: "divider-calibration",
    discipline: "electrical",
    titleAr: "معايرة مقسم الجهد الكهربي",
    briefAr:
      "دائرة مقسم جهد بمجس قياس. اضبط المصدر والمقاومتين حتى يقرأ المجس 8 فولت بالضبط دون أن يتجاوز تيار المصدر 10 مللي أمبير (0.01 أ).",
    hintAr:
      "جهد المجس = V × R2/(R1+R2). لكل حل: اختر نسبة R2 إلى المقاومة الكلية تساوي 8/V، ثم تأكد أن V/(R1+R2) ≤ 0.01.",
    tunables: [
      { id: "src/voltage", labelAr: "جهد المصدر", unit: "V", min: 6, max: 48, step: 1 },
      { id: "r1/resistance", labelAr: "المقاومة الأولى", unit: "Ω", min: 100, max: 5000, step: 50 },
      { id: "r2/resistance", labelAr: "مقاومة المجس", unit: "Ω", min: 100, max: 5000, step: 50 },
    ],
    targets: [
      { metricKey: "r2.voltageDropV", labelAr: "جهد المجس", unit: "V", comparator: "equals", target: 8, tolerance: 0.1 },
      { metricKey: "src.currentA", labelAr: "تيار المصدر", unit: "A", comparator: "atMost", target: 0.01, tolerance: 0 },
    ],
    initialModel: VOLTAGE_DIVIDER,
    extractMetrics: extractElectricalMetrics,
  },
  {
    id: "lamp-current-limit",
    discipline: "electrical",
    titleAr: "حماية مصباح بمقاومة تحديد تيار",
    briefAr:
      "مصباح 6 فولت / 3 واط موصول بمصدر 12 فولت ثابت عبر مقاومة حماية. اضبط قيمة المقاومة حتى يعمل المصباح على قدرته المقننة 3 واط مع إبقاء استهلاك مقاومة الحد تحت 4 واط.",
    hintAr:
      "مقاومة المصباح = 6²/3 = 12 أوم والتيار المقنن 0.5 أ. المطلوب I = 12/(R+12) = 0.5 أ.",
    tunables: [
      { id: "r1/resistance", labelAr: "مقاومة الحد", unit: "Ω", min: 1, max: 50, step: 0.5 },
    ],
    targets: [
      { metricKey: "lamp.powerW", labelAr: "قدرة المصباح", unit: "W", comparator: "equals", target: 3, tolerance: 0.1 },
      { metricKey: "r1.powerW", labelAr: "قدرة مقاومة الحد", unit: "W", comparator: "atMost", target: 4, tolerance: 0 },
    ],
    initialModel: LAMP_PROTECTION,
    extractMetrics: extractElectricalMetrics,
  },
  {
    id: "parallel-branch-balance",
    discipline: "electrical",
    titleAr: "موازنة أحمال الفروع المتوازية",
    briefAr:
      "ثلاثة فروع متوازية على مصدر 12 فولت. اضبط مقاومة الفرع الأول حتى يسحب 2 أمبير بالضبط فيصبح التيار الكلي المسحوب من المصدر 7 أمبير (فروع ثابتة 3 أوم و 12 أوم).",
    hintAr: "تيار الفرع = 12/R. الفرعان الثابتان يسحبان 4 + 1 = 5 أمبير، فالمطلوب R1 = 12/2.",
    tunables: [
      { id: "r1/resistance", labelAr: "مقاومة الفرع القابل للضبط", unit: "Ω", min: 1, max: 20, step: 0.5 },
    ],
    targets: [
      { metricKey: "r1.currentA", labelAr: "تيار الفرع المضبوط", unit: "A", comparator: "equals", target: 2, tolerance: 0.05 },
      { metricKey: "src.currentA", labelAr: "التيار الكلي من المصدر", unit: "A", comparator: "equals", target: 7, tolerance: 0.1 },
    ],
    initialModel: PARALLEL_BALANCE,
    extractMetrics: extractElectricalMetrics,
  },
];

/** Canonical grading entry for electrical challenges (used by UI and tests). */
export function gradeElectrical(
  challenge: ElectricalChallenge,
  model: ElectricalCircuitModel,
): ChallengeGradingResult {
  return gradeElectricalChallenge(challenge, model);
}
