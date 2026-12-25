/**
 * Guided hydraulic challenges (Wave C3): three hands-on circuit-tuning tasks
 * on the canonical W8-C hydraulic model (relief calibration, cylinder force,
 * meter-in speed control). Grading always re-solves the circuit with
 * solveHydraulicCircuit — never a side model or fake numbers.
 */
import {
  solveHydraulicCircuit,
  type HydraulicCircuitModel,
  type HydraulicSolveResult,
} from "../hydraulic";
import type {
  ChallengeGradingResult,
  ChallengeMetricCheck,
  HydraulicChallenge,
} from "./types";
import { evaluateTarget } from "./types";

/** Metric extraction shared by all hydraulic challenges. */
export function extractHydraulicMetrics(result: HydraulicSolveResult): Record<string, number> {
  const metrics: Record<string, number> = {
    pumpOutletPressureBar: result.pumpOutletPressureBar,
    totalPumpFlowLMin: result.totalPumpFlowLMin,
    totalHydraulicPowerKw: result.totalHydraulicPowerKw,
  };
  for (const element of result.elements) {
    metrics[`${element.id}.flowLMin`] = element.flowLMin;
    metrics[`${element.id}.pressureDropBar`] = element.pressureDropBar;
  }
  for (const cylinder of result.cylinders) {
    metrics[`${cylinder.id}.forceN`] = cylinder.forceN;
    metrics[`${cylinder.id}.velocityMmS`] = cylinder.velocityMmS;
    metrics[`${cylinder.id}.achievedPressureBar`] = cylinder.achievedPressureBar;
  }
  return metrics;
}

function gradeHydraulicChallenge(
  challenge: HydraulicChallenge,
  model: HydraulicCircuitModel,
): ChallengeGradingResult {
  const result = solveHydraulicCircuit(model);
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
    ? "أحسنت! الدائرة الهيدروليكية حققت جميع المواصفات المطلوبة."
    : `لم تتحقق المواصفات بعد: ${failed
        .map((check) => `${check.labelAr} = ${formatMetricValue(check.value)} ${check.unit}`)
        .join("، ")}.`;
  return { challengeId: challenge.id, passed, checks, feedbackAr };
}

function formatMetricValue(value: number): string {
  return Number.isFinite(value) ? value.toFixed(4) : "غير محدد";
}

const FLUID = { densityKgM3: 870, viscosityPaS: 0.03 } as const;

const PRESS_FORCE: HydraulicCircuitModel = {
  title: "تحدي قوة مكبس الضغط",
  ...FLUID,
  components: [
    { id: "pump", label: "المضخة", kind: "pump", x: 40, y: 170, params: { flowRateLMin: 40, maxPressureBar: 250 } },
    { id: "pipe1", label: "الأنبوب الرئيسي", kind: "pipe", x: 240, y: 170, params: { lengthM: 3, diameterMm: 16 } },
    { id: "relief1", label: "صمام الأمان", kind: "relief-valve", x: 240, y: 330, params: { setPressureBar: 120, resistanceBarPerLMin: 0.2 } },
    { id: "dv1", label: "صمام التوجيه", kind: "directional-valve", x: 440, y: 170, params: { open: true, areaMm2: 50 } },
    { id: "cyl1", label: "أسطوانة الضغط", kind: "cylinder", x: 640, y: 170, params: { boreMm: 100, loadForceN: 150000 } },
  ],
  wires: [
    { id: "wire-1", fromComponentId: "pump", fromTerminal: "b", toComponentId: "pipe1", toTerminal: "a" },
    { id: "wire-2", fromComponentId: "pipe1", fromTerminal: "b", toComponentId: "relief1", toTerminal: "a" },
    { id: "wire-3", fromComponentId: "pipe1", fromTerminal: "b", toComponentId: "dv1", toTerminal: "a" },
    { id: "wire-4", fromComponentId: "dv1", fromTerminal: "b", toComponentId: "cyl1", toTerminal: "a" },
  ],
};

const THROTTLE_SPEED: HydraulicCircuitModel = {
  title: "تحدي ضبط سرعة الأسطوانة",
  ...FLUID,
  components: [
    { id: "pump", label: "المضخة", kind: "pump", x: 40, y: 170, params: { flowRateLMin: 30, maxPressureBar: 250 } },
    { id: "relief1", label: "صمام الأمان", kind: "relief-valve", x: 240, y: 330, params: { setPressureBar: 150, resistanceBarPerLMin: 0.2 } },
    { id: "thr1", label: "صمام الخنق", kind: "throttle-valve", x: 300, y: 170, params: { areaMm2: 5, dischargeCoefficient: 0.61 } },
    { id: "cyl1", label: "أسطوانة الحمل", kind: "cylinder", x: 560, y: 170, params: { boreMm: 80, loadForceN: 50000 } },
  ],
  wires: [
    { id: "wire-1", fromComponentId: "pump", fromTerminal: "b", toComponentId: "thr1", toTerminal: "a" },
    { id: "wire-2", fromComponentId: "pump", fromTerminal: "b", toComponentId: "relief1", toTerminal: "a" },
    { id: "wire-3", fromComponentId: "thr1", fromTerminal: "b", toComponentId: "cyl1", toTerminal: "a" },
  ],
};

const RELIEF_CALIBRATION: HydraulicCircuitModel = {
  title: "تحدي معايرة صمام الأمان",
  ...FLUID,
  components: [
    { id: "pump", label: "المضخة", kind: "pump", x: 40, y: 170, params: { flowRateLMin: 50, maxPressureBar: 250 } },
    { id: "relief1", label: "صمام الخط الرئيسي", kind: "relief-valve", x: 240, y: 330, params: { setPressureBar: 120, resistanceBarPerLMin: 0.2 } },
    { id: "pipe1", label: "خط الفرع", kind: "pipe", x: 340, y: 170, params: { lengthM: 5, diameterMm: 12 } },
    { id: "relief2", label: "صمام الفرع", kind: "relief-valve", x: 540, y: 330, params: { setPressureBar: 90, resistanceBarPerLMin: 0.2 } },
    { id: "cyl1", label: "أسطوانة الفرع", kind: "cylinder", x: 640, y: 170, params: { boreMm: 100, loadForceN: 200000 } },
  ],
  wires: [
    { id: "wire-1", fromComponentId: "pump", fromTerminal: "b", toComponentId: "pipe1", toTerminal: "a" },
    { id: "wire-2", fromComponentId: "pump", fromTerminal: "b", toComponentId: "relief1", toTerminal: "a" },
    { id: "wire-3", fromComponentId: "pipe1", fromTerminal: "b", toComponentId: "relief2", toTerminal: "a" },
    { id: "wire-4", fromComponentId: "pipe1", fromTerminal: "b", toComponentId: "cyl1", toTerminal: "a" },
  ],
};

export const HYDRAULIC_CHALLENGES: readonly HydraulicChallenge[] = [
  {
    id: "press-force-target",
    discipline: "hydraulic",
    titleAr: "تحقيق قوة ضغط 150 كيلونيوتن",
    briefAr:
      "مكبس ضغط بأسطوانة 100 مم وحمل خارجي 150 كيلونيوتن. الأسطوانة متوقفة حالياً لأن ضبط صمام الأمان أقل من ضغط الحمل المطلوب. اضبط صمام الأمان حتى تتحرك الأسطوانة وتحقق قوة الضغط المطلوبة 150 كيلونيوتن مع إبقاء ضغط المضخة تحت 220 bar.",
    hintAr:
      "ضغط الحمل المطلوب = 150000 N ÷ مساحة المكبس (≈ 191 bar). يجب أن يكون ضبط صمام الأمان أعلى من ذلك لتتحرك الأسطوانة.",
    tunables: [
      { id: "relief1/setPressureBar", labelAr: "ضبط صمام الأمان", unit: "bar", min: 50, max: 250, step: 1 },
    ],
    targets: [
      { metricKey: "cyl1.forceN", labelAr: "قوة الأسطوانة", unit: "N", comparator: "equals", target: 150000, tolerance: 2000 },
      { metricKey: "pumpOutletPressureBar", labelAr: "ضغط المضخة", unit: "bar", comparator: "atMost", target: 220, tolerance: 0 },
    ],
    initialModel: PRESS_FORCE,
    extractMetrics: extractHydraulicMetrics,
  },
  {
    id: "throttle-speed-tune",
    discipline: "hydraulic",
    titleAr: "ضبط سرعة الأسطوانة بصمام الخنق",
    briefAr:
      "دائرة تحكم بإدخال المقياس: مضخة 30 ل/د وصمام أمان 150 bar وأسطوانة حمل 50000 نيوتن. اضبط مساحة صمام الخنق حتى تمتد الأسطوانة بسرعة 95 مم/ث تقريباً دون أن يتجاوز ضغط المضخة 160 bar.",
    hintAr:
      "السرعة = تدفق الخنق ÷ مساحة المكبس. الخنق الأصغر يخنق التدفق أكثر؛ الأكبر يسرّع الأسطوانة حتى حد تدفق المضخة. المساحة المطلوبة بالقرب من 7 مم².",
    tunables: [
      { id: "thr1/areaMm2", labelAr: "مساحة صمام الخنق", unit: "mm²", min: 1, max: 50, step: 0.5 },
    ],
    targets: [
      { metricKey: "cyl1.velocityMmS", labelAr: "سرعة الأسطوانة", unit: "mm/s", comparator: "equals", target: 95, tolerance: 3.5 },
      { metricKey: "pumpOutletPressureBar", labelAr: "ضغط المضخة", unit: "bar", comparator: "atMost", target: 160, tolerance: 0 },
    ],
    initialModel: THROTTLE_SPEED,
    extractMetrics: extractHydraulicMetrics,
  },
  {
    id: "relief-calibration",
    discipline: "hydraulic",
    titleAr: "معايرة صمام الأمان لمكبس معلق",
    briefAr:
      "مكبس بحمل 200 كيلونيوتن يتجاوز طاقة الدائرة، فالبقاء معلقاً (متوقفاً). معايرة صمام الخط الرئيسي وتدفق المضخة حتى تظهر قوة ثابتة 70 كيلونيوتن على المكبس دون أن يتجاوز ضغط المضخة 100 bar (صمام الفرع مضبوط على 90 bar ولا يجوز أن يفتح).",
    hintAr:
      "المكبس متوقف فيصرف المضخة كامل تدفقها عبر صمام الأمان: ضغط المضخة = الضبط + 0.2 × التدفق. قوة المكبس = (ضغط المضخة − خسارة الخط) × مساحة المكبس.",
    tunables: [
      { id: "relief1/setPressureBar", labelAr: "ضبط صمام الخط الرئيسي", unit: "bar", min: 60, max: 120, step: 1 },
      { id: "pump/flowRateLMin", labelAr: "تدفق المضخة", unit: "L/min", min: 10, max: 80, step: 5 },
    ],
    targets: [
      { metricKey: "cyl1.forceN", labelAr: "قوة المكبس المعلق", unit: "N", comparator: "equals", target: 70000, tolerance: 1500 },
      { metricKey: "pumpOutletPressureBar", labelAr: "ضغط المضخة", unit: "bar", comparator: "atMost", target: 100, tolerance: 0 },
    ],
    initialModel: RELIEF_CALIBRATION,
    extractMetrics: extractHydraulicMetrics,
  },
];

/** Canonical grading entry for hydraulic challenges (used by UI and tests). */
export function gradeHydraulic(
  challenge: HydraulicChallenge,
  model: HydraulicCircuitModel,
): ChallengeGradingResult {
  return gradeHydraulicChallenge(challenge, model);
}
