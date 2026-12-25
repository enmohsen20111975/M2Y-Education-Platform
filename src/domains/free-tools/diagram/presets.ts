import type { DiagramModel } from "./types";

/**
 * The three ready presets of the free Diagram Studio (Wave W7, docs/04):
 * Electrical Single-Line, Process/Pump Flow, Reliability RCA Tree. Presets
 * are real editable starting points — canonical data, not screenshots.
 */

export interface DiagramPreset {
  id: "electrical-single-line" | "process-pump-flow" | "reliability-rca-tree";
  title: string;
  model: DiagramModel;
}

export const ELECTRICAL_SINGLE_LINE: DiagramPreset = {
  id: "electrical-single-line",
  title: "المخطط أحادي الخط — لوحة توزيع رئيسية",
  model: {
    title: "المخطط أحادي الخط — لوحة توزيع رئيسية",
    nodes: [
      { id: "node-1", label: "محول التغذية 11kV/0.4kV", kind: "start", x: 40, y: 200 },
      { id: "node-2", label: "قاطع رئيسي 1600A", kind: "process", x: 300, y: 200 },
      { id: "node-3", label: "عداد الطلب الأقصى", kind: "output", x: 560, y: 120 },
      { id: "node-4", label: "لوحة توزيع إنارة", kind: "process", x: 560, y: 280 },
      { id: "node-5", label: "مولد احتياطي ATS", kind: "note", x: 300, y: 380 },
    ],
    edges: [
      { id: "edge-1", source: "node-1", target: "node-2" },
      { id: "edge-2", source: "node-2", target: "node-3", label: "قياس" },
      { id: "edge-3", source: "node-2", target: "node-4", label: "تغذية" },
      { id: "edge-4", source: "node-5", target: "node-2", label: "تحويل" },
    ],
  },
};

export const PROCESS_PUMP_FLOW: DiagramPreset = {
  id: "process-pump-flow",
  title: "مسار سريان مضخة — من الخزان إلى الخط",
  model: {
    title: "مسار سريان مضخة — من الخزان إلى الخط",
    nodes: [
      { id: "node-1", label: "خزان التغذية", kind: "start", x: 40, y: 160 },
      { id: "node-2", label: "صمام سحب", kind: "process", x: 260, y: 160 },
      { id: "node-3", label: "مضخة طرد مركزي", kind: "process", x: 480, y: 160 },
      { id: "node-4", label: "صمام عدم رجوع", kind: "decision", x: 700, y: 160 },
      { id: "node-5", label: "خط الطرد", kind: "output", x: 920, y: 160 },
    ],
    edges: [
      { id: "edge-1", source: "node-1", target: "node-2" },
      { id: "edge-2", source: "node-2", target: "node-3" },
      { id: "edge-3", source: "node-3", target: "node-4" },
      { id: "edge-4", source: "node-4", target: "node-5", label: "ضغط مقبول" },
    ],
  },
};

export const RELIABILITY_RCA_TREE: DiagramPreset = {
  id: "reliability-rca-tree",
  title: "شجرة تحليل الأعطال RCA — توقف مضخة مفاجئ",
  model: {
    title: "شجرة تحليل الأعطال RCA — توقف مضخة مفاجئ",
    nodes: [
      { id: "node-1", label: "توقف مضخة مفاجئ", kind: "start", x: 400, y: 40 },
      { id: "node-2", label: "كهرباء؟", kind: "decision", x: 200, y: 180 },
      { id: "node-3", label: "ميكانيكا؟", kind: "decision", x: 620, y: 180 },
      { id: "node-4", label: "فصل قاطع / حماية", kind: "process", x: 80, y: 320 },
      { id: "node-5", label: "انغلاق الطرد / ريشة", kind: "process", x: 560, y: 320 },
      { id: "node-6", label: "خطة صيانة وقائية", kind: "output", x: 320, y: 440 },
    ],
    edges: [
      { id: "edge-1", source: "node-1", target: "node-2", label: "مسار 1" },
      { id: "edge-2", source: "node-1", target: "node-3", label: "مسار 2" },
      { id: "edge-3", source: "node-2", target: "node-4", label: "نعم" },
      { id: "edge-4", source: "node-3", target: "node-5", label: "نعم" },
      { id: "edge-5", source: "node-4", target: "node-6" },
      { id: "edge-6", source: "node-5", target: "node-6" },
    ],
  },
};

export const DIAGRAM_PRESETS: readonly DiagramPreset[] = [
  ELECTRICAL_SINGLE_LINE,
  PROCESS_PUMP_FLOW,
  RELIABILITY_RCA_TREE,
];
