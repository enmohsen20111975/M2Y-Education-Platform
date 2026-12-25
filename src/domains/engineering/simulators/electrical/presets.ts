/**
 * Reference electrical presets (Wave W8-C). Textbook-verified values — the
 * measured numbers are asserted in tests/engineering/simulators-electrical.test.ts
 * (Constitution §11.3: simulators are not correct without measured examples).
 */
import type { ElectricalCircuitModel, ElectricalWire } from "./types";

const VOLTAGE_DIVIDER: ElectricalCircuitModel = {
  title: "مقسم الجهد الكهربي",
  components: [
    { id: "src", label: "المصدر", kind: "voltage-source", x: 40, y: 170, params: { voltage: 24, maxCurrent: 10 } },
    { id: "r1", label: "المقاومة الأولى", kind: "resistor", x: 300, y: 60, params: { resistance: 1000, maxCurrent: 1 } },
    { id: "r2", label: "المقاومة الثانية", kind: "resistor", x: 300, y: 280, params: { resistance: 2000, maxCurrent: 1 } },
  ],
  wires: wireList([
    ["src", "b", "r1", "a"],
    ["r1", "b", "r2", "a"],
    ["r2", "b", "src", "a"],
  ]),
};

const MOTOR_STARTER_LOOP: ElectricalCircuitModel = {
  title: "دائرة تحكم مشغل محرك",
  components: [
    { id: "src", label: "مصدر التحكم", kind: "voltage-source", x: 40, y: 170, params: { voltage: 24, maxCurrent: 10 } },
    { id: "sw", label: "مفتاح التشغيل", kind: "switch", x: 280, y: 170, params: { closed: true } },
    { id: "motor", label: "محرك", kind: "load", x: 520, y: 170, params: { ratedVoltage: 24, ratedPower: 120 } },
  ],
  wires: wireList([
    ["src", "b", "sw", "a"],
    ["sw", "b", "motor", "a"],
    ["motor", "b", "src", "a"],
  ]),
};

const PARALLEL_BRANCH_LOAD: ElectricalCircuitModel = {
  title: "أحمال تفريع متوازي",
  components: [
    { id: "src", label: "المصدر", kind: "voltage-source", x: 40, y: 180, params: { voltage: 12, maxCurrent: 20 } },
    { id: "r1", label: "الفرع الأول", kind: "resistor", x: 320, y: 60, params: { resistance: 6, maxCurrent: 5 } },
    { id: "r2", label: "الفرع الثاني", kind: "resistor", x: 320, y: 180, params: { resistance: 3, maxCurrent: 5 } },
    { id: "r3", label: "الفرع الثالث", kind: "resistor", x: 320, y: 300, params: { resistance: 12, maxCurrent: 5 } },
  ],
  wires: wireList([
    ["src", "b", "r1", "a"],
    ["src", "b", "r2", "a"],
    ["src", "b", "r3", "a"],
    ["r1", "b", "src", "a"],
    ["r2", "b", "src", "a"],
    ["r3", "b", "src", "a"],
  ]),
};

type WireSpec = [fromId: string, fromTerminal: "a" | "b", toId: string, toTerminal: "a" | "b"];

function wireList(specs: WireSpec[]): ElectricalWire[] {
  return specs.map(([fromComponentId, fromTerminal, toComponentId, toTerminal], index) => ({
    id: `wire-${index + 1}`,
    fromComponentId,
    fromTerminal,
    toComponentId,
    toTerminal,
  }));
}

export interface ElectricalPreset {
  key: string;
  labelAr: string;
  descriptionAr: string;
  model: ElectricalCircuitModel;
}

export const ELECTRICAL_PRESETS: ElectricalPreset[] = [
  {
    key: "voltage-divider",
    labelAr: "مقسم الجهد الكهربي",
    descriptionAr: "مصدر 24V مع مقاومتين على التوالي (1kΩ و 2kΩ) — جهد الخرج 16V وتيار 8mA",
    model: VOLTAGE_DIVIDER,
  },
  {
    key: "motor-starter",
    labelAr: "دائرة تحكم مشغل محرك",
    descriptionAr: "حلقة تحكم 24VDC: مفتاح + محرك 120W — جرّب فتح المفتاح لرؤية حالة الدائرة المفتوحة",
    model: MOTOR_STARTER_LOOP,
  },
  {
    key: "parallel-branches",
    labelAr: "أحمال تفريع متوازي",
    descriptionAr: "ثلاثة فروع مقاومية متوازية (6Ω و 3Ω و 12Ω) على مصدر 12V — المقاومة المكافئة 12/7 Ω",
    model: PARALLEL_BRANCH_LOAD,
  },
];

export function cloneElectricalPreset(key: string): ElectricalCircuitModel {
  const preset = ELECTRICAL_PRESETS.find((entry) => entry.key === key);
  if (!preset) throw new Error(`preset غير معروف: ${key}`);
  return structuredClone(preset.model);
}
