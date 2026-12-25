/**
 * Reference hydraulic presets (Wave W8-C). Textbook circuits whose measured
 * numbers are asserted in tests/engineering/simulators-hydraulic.test.ts
 * (Constitution §11.3).
 */
import type { HydraulicCircuitModel, HydraulicWire } from "./types";

const FLUID = { densityKgM3: 870, viscosityPaS: 0.03 };

const BASIC_PRESS: HydraulicCircuitModel = {
  title: "دائرة مكبس الضغط الأساسية",
  ...FLUID,
  components: [
    { id: "pump", label: "المضخة", kind: "pump", x: 40, y: 170, params: { flowRateLMin: 40, maxPressureBar: 250 } },
    { id: "pipe1", label: "الأنبوب الرئيسي", kind: "pipe", x: 240, y: 170, params: { lengthM: 3, diameterMm: 16 } },
    { id: "relief1", label: "صمام الأمان", kind: "relief-valve", x: 240, y: 330, params: { setPressureBar: 200, resistanceBarPerLMin: 0.2 } },
    { id: "dv1", label: "صمام التوجيه", kind: "directional-valve", x: 440, y: 170, params: { open: true, areaMm2: 50 } },
    { id: "cyl1", label: "أسطوانة الضغط", kind: "cylinder", x: 640, y: 170, params: { boreMm: 100, loadForceN: 120000 } },
  ],
  wires: wireList([
    ["pump", "b", "pipe1", "a"],
    ["pipe1", "b", "relief1", "a"],
    ["pipe1", "b", "dv1", "a"],
    ["dv1", "b", "cyl1", "a"],
  ]),
};

const METER_IN_SPEED: HydraulicCircuitModel = {
  title: "التحكم في السرعة — إدخال المقياس",
  ...FLUID,
  components: [
    { id: "pump", label: "المضخة", kind: "pump", x: 40, y: 170, params: { flowRateLMin: 30, maxPressureBar: 250 } },
    { id: "relief1", label: "صمام الأمان", kind: "relief-valve", x: 240, y: 330, params: { setPressureBar: 150, resistanceBarPerLMin: 0.2 } },
    { id: "thr1", label: "صمام الخنق", kind: "throttle-valve", x: 300, y: 170, params: { areaMm2: 5, dischargeCoefficient: 0.61 } },
    { id: "cyl1", label: "أسطوانة الحمل", kind: "cylinder", x: 560, y: 170, params: { boreMm: 80, loadForceN: 50000 } },
  ],
  wires: wireList([
    ["pump", "b", "thr1", "a"],
    ["pump", "b", "relief1", "a"],
    ["thr1", "b", "cyl1", "a"],
  ]),
};

const DUAL_BRANCH_RELIEF: HydraulicCircuitModel = {
  title: "حلقة صمامات الأمان التفريعية",
  ...FLUID,
  components: [
    { id: "pump", label: "المضخة", kind: "pump", x: 40, y: 170, params: { flowRateLMin: 50, maxPressureBar: 250 } },
    { id: "relief1", label: "صمام الخط الرئيسي", kind: "relief-valve", x: 240, y: 330, params: { setPressureBar: 120, resistanceBarPerLMin: 0.2 } },
    { id: "pipe1", label: "خط الفرع", kind: "pipe", x: 340, y: 170, params: { lengthM: 5, diameterMm: 12 } },
    { id: "relief2", label: "صمام الفرع", kind: "relief-valve", x: 540, y: 330, params: { setPressureBar: 90, resistanceBarPerLMin: 0.2 } },
    { id: "cyl1", label: "أسطوانة الفرع", kind: "cylinder", x: 640, y: 170, params: { boreMm: 100, loadForceN: 200000 } },
  ],
  wires: wireList([
    ["pump", "b", "pipe1", "a"],
    ["pump", "b", "relief1", "a"],
    ["pipe1", "b", "relief2", "a"],
    ["pipe1", "b", "cyl1", "a"],
  ]),
};

type WireSpec = [fromId: string, fromTerminal: "a" | "b", toId: string, toTerminal: "a" | "b"];

function wireList(specs: WireSpec[]): HydraulicWire[] {
  return specs.map(([fromComponentId, fromTerminal, toComponentId, toTerminal], index) => ({
    id: `wire-${index + 1}`,
    fromComponentId,
    fromTerminal,
    toComponentId,
    toTerminal,
  }));
}

export interface HydraulicPreset {
  key: string;
  labelAr: string;
  descriptionAr: string;
  model: HydraulicCircuitModel;
}

export const HYDRAULIC_PRESETS: HydraulicPreset[] = [
  {
    key: "basic-press",
    labelAr: "دائرة مكبس الضغط الأساسية",
    descriptionAr: "مضخة 40 ل/د مع صمام أمان 200 bar وصمام توجيه وأسطوانة حمل 120 kN — أغلق صمام التوجيه لرؤية التصريف عبر صمام الأمان",
    model: BASIC_PRESS,
  },
  {
    key: "meter-in",
    labelAr: "التحكم في السرعة — إدخال المقياس",
    descriptionAr: "خنق قبل الأسطوانة يقلل السرعة ويصرف الفائض عبر صمام الأمان 150 bar (ضغط الحمل ≈ 99.5 bar)",
    model: METER_IN_SPEED,
  },
  {
    key: "dual-branch-relief",
    labelAr: "حلقة صمامات الأمان التفريعية",
    descriptionAr: "صمامان بضبطين مختلفين (120 و 90 bar) — الأدنى يفتح أولاً والحمل الثقيل يوقف الأسطوانة",
    model: DUAL_BRANCH_RELIEF,
  },
];

export function cloneHydraulicPreset(key: string): HydraulicCircuitModel {
  const preset = HYDRAULIC_PRESETS.find((entry) => entry.key === key);
  if (!preset) throw new Error(`preset غير معروف: ${key}`);
  return structuredClone(preset.model);
}
