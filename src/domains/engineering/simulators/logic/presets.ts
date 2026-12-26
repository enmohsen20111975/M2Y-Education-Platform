import type { LogicCircuitModel, LogicNodeType } from "./types";

/**
 * The five ready circuit presets (P2-Pro-Tools wave), adapted from the
 * EngiSuite-Analytics LogicSimulatorPage CIRCUIT_EXAMPLES. Each preset is a
 * real editable/evaluable circuit — canonical model data, not screenshots.
 */

function node(id: string, type: LogicNodeType, label: string, x: number, y: number) {
  return { id, type, label, x, y };
}

function wire(id: string, from: string, to: string, toPort: number) {
  return { id, from, to, toPort };
}

export interface LogicPreset {
  id: "half-adder" | "full-adder" | "mux-2-to-1" | "safety-interlock" | "parity-checker";
  title: string;
  description: string;
  circuit: LogicCircuitModel;
}

export const HALF_ADDER_PRESET: LogicPreset = {
  id: "half-adder",
  title: "نصف الجامع (Half Adder)",
  description: "يجمع بتّين: المجموع = A⊕B والحمل = A·B — أساس كل الجمع الرقمي.",
  circuit: {
    name: "نصف الجامع",
    nodes: [
      node("a", "INPUT", "A", 60, 80),
      node("b", "INPUT", "B", 60, 220),
      node("xor1", "XOR", "XOR", 260, 120),
      node("and1", "AND", "AND", 260, 260),
      node("sum", "OUTPUT", "المجموع", 480, 120),
      node("carry", "OUTPUT", "الحمل", 480, 260),
    ],
    wires: [
      wire("w1", "a", "xor1", 0),
      wire("w2", "b", "xor1", 1),
      wire("w3", "a", "and1", 0),
      wire("w4", "b", "and1", 1),
      wire("w5", "xor1", "sum", 0),
      wire("w6", "and1", "carry", 0),
    ],
  },
};

export const FULL_ADDER_PRESET: LogicPreset = {
  id: "full-adder",
  title: "الجامع الكامل (Full Adder)",
  description: "يجمع ثلاثة بتّات مع حمل داخلي: Sum = A⊕B⊕Cin وCout = AB + (A⊕B)Cin.",
  circuit: {
    name: "الجامع الكامل",
    nodes: [
      node("a", "INPUT", "A", 40, 60),
      node("b", "INPUT", "B", 40, 140),
      node("cin", "INPUT", "Cin", 40, 220),
      node("xor1", "XOR", "XOR1", 200, 100),
      node("xor2", "XOR", "XOR2", 360, 160),
      node("and1", "AND", "AND1", 200, 260),
      node("and2", "AND", "AND2", 360, 320),
      node("or1", "OR", "OR", 520, 300),
      node("sum", "OUTPUT", "المجموع", 520, 140),
      node("cout", "OUTPUT", "Cout", 680, 300),
    ],
    wires: [
      wire("w1", "a", "xor1", 0),
      wire("w2", "b", "xor1", 1),
      wire("w3", "xor1", "xor2", 0),
      wire("w4", "cin", "xor2", 1),
      wire("w5", "a", "and1", 0),
      wire("w6", "b", "and1", 1),
      wire("w7", "xor1", "and2", 0),
      wire("w8", "cin", "and2", 1),
      wire("w9", "and1", "or1", 0),
      wire("w10", "and2", "or1", 1),
      wire("w11", "xor2", "sum", 0),
      wire("w12", "or1", "cout", 0),
    ],
  },
};

export const MUX_PRESET: LogicPreset = {
  id: "mux-2-to-1",
  title: "المضاعِف 2→1 (2-to-1 MUX)",
  description: "يختار أحد مدخلين: Out = S·B + S̄·A — اللبنة الأساسية لمسارات البيانات.",
  circuit: {
    name: "المضاعف 2 إلى 1",
    nodes: [
      node("s", "INPUT", "S (الاختيار)", 40, 60),
      node("a", "INPUT", "A", 40, 160),
      node("b", "INPUT", "B", 40, 260),
      node("not1", "NOT", "NOT", 200, 60),
      node("and1", "AND", "AND (S̄·A)", 360, 140),
      node("and2", "AND", "AND (S·B)", 360, 260),
      node("or1", "OR", "OR", 540, 200),
      node("out", "OUTPUT", "الخرج", 700, 200),
    ],
    wires: [
      wire("w1", "s", "not1", 0),
      wire("w2", "not1", "and1", 0),
      wire("w3", "a", "and1", 1),
      wire("w4", "s", "and2", 0),
      wire("w5", "b", "and2", 1),
      wire("w6", "and1", "or1", 0),
      wire("w7", "and2", "or1", 1),
      wire("w8", "or1", "out", 0),
    ],
  },
};

export const INTERLOCK_PRESET: LogicPreset = {
  id: "safety-interlock",
  title: "قفل أمان تشغيلي (Safety Interlock)",
  description: "تشغيل مشروط بترتيب صناعي: RUN = START · STOP̄ · PERMIT — التوقف يغلب دائماً (منطق NC).",
  circuit: {
    name: "قفل الأمان",
    nodes: [
      node("start", "INPUT", "START", 40, 60),
      node("stop", "INPUT", "STOP", 40, 160),
      node("permit", "INPUT", "PERMIT", 40, 260),
      node("not1", "NOT", "STOP̄", 200, 160),
      node("and1", "AND", "AND1", 380, 120),
      node("and2", "AND", "AND2", 380, 260),
      node("run", "OUTPUT", "RUN", 580, 180),
    ],
    wires: [
      wire("w1", "start", "and1", 0),
      wire("w2", "stop", "not1", 0),
      wire("w3", "not1", "and1", 1),
      wire("w4", "and1", "and2", 0),
      wire("w5", "permit", "and2", 1),
      wire("w6", "and2", "run", 0),
    ],
  },
};

export const PARITY_PRESET: LogicPreset = {
  id: "parity-checker",
  title: "مفحوص الزوجية (Parity Checker)",
  description: "يكتشف عدد الواحدات: P = A⊕B⊕C⊕D — أساس كشف أخطاء الإرسال التسلسلي.",
  circuit: {
    name: "مفحوص الزوجية",
    nodes: [
      node("a", "INPUT", "A", 40, 60),
      node("b", "INPUT", "B", 40, 140),
      node("c", "INPUT", "C", 40, 220),
      node("d", "INPUT", "D", 40, 300),
      node("xor1", "XOR", "XOR1", 220, 100),
      node("xor2", "XOR", "XOR2", 220, 260),
      node("xor3", "XOR", "XOR3", 400, 180),
      node("even", "OUTPUT", "P (زوجي=1)", 580, 180),
    ],
    wires: [
      wire("w1", "a", "xor1", 0),
      wire("w2", "b", "xor1", 1),
      wire("w3", "c", "xor2", 0),
      wire("w4", "d", "xor2", 1),
      wire("w5", "xor1", "xor3", 0),
      wire("w6", "xor2", "xor3", 1),
      wire("w7", "xor3", "even", 0),
    ],
  },
};

export const LOGIC_PRESETS: readonly LogicPreset[] = [
  HALF_ADDER_PRESET,
  FULL_ADDER_PRESET,
  MUX_PRESET,
  INTERLOCK_PRESET,
  PARITY_PRESET,
];
