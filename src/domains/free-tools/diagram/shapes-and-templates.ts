import type { DiagramModel, DiagramNodeKind } from "./types";
import { DIAGRAM_PRESETS } from "./presets";

/**
 * Engineering shapes & templates for the free Diagram Studio (P2-Pro-Tools
 * wave, adapted from the staged diagram-studio shapes-library and
 * TemplateLibraryModule). Shapes are canonical-model labels + glyphs — the
 * model vocabulary (5 node kinds) never changes, so validation, JSON export
 * and the xyflow canvas keep working untouched. Also hosts the pure
 * diagram-to-SVG exporter.
 */

export type DiagramTemplateCategory = "electrical" | "pid" | "flowchart" | "reliability" | "uml";

export const DIAGRAM_TEMPLATE_CATEGORIES: readonly DiagramTemplateCategory[] = [
  "electrical",
  "pid",
  "flowchart",
  "reliability",
  "uml",
];

export const CATEGORY_LABELS_AR: Record<DiagramTemplateCategory, string> = {
  electrical: "كهرباء",
  pid: "P&ID / عمليات",
  flowchart: "مخطط تدفق",
  reliability: "موثوقية (FTA/RCA)",
  uml: "UML",
};

export interface DiagramShapeSpec {
  /** Stable shape id within its category (e.g. `mcb`). */
  id: string;
  label: string;
  /** Arabic glyph rendered inside the node while sketching. */
  glyph: string;
  /** Canonical node kind the shape maps to. */
  kind: DiagramNodeKind;
}

export interface DiagramShapeCategory {
  category: DiagramTemplateCategory;
  shapes: readonly DiagramShapeSpec[];
}

const ELECTRICAL_SHAPES: readonly DiagramShapeSpec[] = [
  { id: "source", label: "مصدر جهد / محول", glyph: "⏚", kind: "start" },
  { id: "mcb", label: "قاطع رئيسي MCB", glyph: "⟋", kind: "process" },
  { id: "contactor", label: "كونتاكتور", glyph: "◈", kind: "process" },
  { id: "motor", label: "متحرك ثلاثي الطور", glyph: "M", kind: "output" },
  { id: "earth", label: "تأريض / حماية أرضي", glyph: "⏚", kind: "note" },
  { id: "meter", label: "عداد / وحدة قياس", glyph: "kWh", kind: "output" },
];

const PID_SHAPES: readonly DiagramShapeSpec[] = [
  { id: "tank", label: "خزان", glyph: "▭", kind: "start" },
  { id: "valve", label: "صمام يدوي", glyph: "⋈", kind: "process" },
  { id: "pump", label: "مضخة طرد مركزي", glyph: "◉", kind: "process" },
  { id: "ncv", label: "صمام عدم رجوع", glyph: "▷", kind: "process" },
  { id: "hx", label: "مبادل حراري", glyph: "≣", kind: "process" },
  { id: "instrument", label: "أداة قياس FI/TI", glyph: "FI", kind: "output" },
];

const FLOWCHART_SHAPES: readonly DiagramShapeSpec[] = [
  { id: "terminator", label: "بداية/نهاية", glyph: "◉", kind: "start" },
  { id: "step", label: "خطوة", glyph: "▭", kind: "process" },
  { id: "decision", label: "قرار نعم/لا", glyph: "◇", kind: "decision" },
  { id: "result", label: "مخرَج/مستند", glyph: "▽", kind: "output" },
  { id: "note", label: "ملاحظة", glyph: "✎", kind: "note" },
];

const RELIABILITY_SHAPES: readonly DiagramShapeSpec[] = [
  { id: "top-event", label: "الحدث الأعلى", glyph: "▲", kind: "start" },
  { id: "or-gate", label: "بوابة OR", glyph: "+", kind: "decision" },
  { id: "and-gate", label: "بوابة AND", glyph: "·", kind: "decision" },
  { id: "basic-event", label: "حدث أساسي", glyph: "○", kind: "process" },
  { id: "mitigation", label: "إجراء تخفيف", glyph: "▼", kind: "output" },
];

const UML_SHAPES: readonly DiagramShapeSpec[] = [
  { id: "initial", label: "الحالة الابتدائية", glyph: "●", kind: "start" },
  { id: "state", label: "حالة", glyph: "▭", kind: "process" },
  { id: "guard", label: "شرط انتقال", glyph: "◇", kind: "decision" },
  { id: "final", label: "الحالة النهائية", glyph: "◎", kind: "output" },
  { id: "annotation", label: "تعليق", glyph: "✎", kind: "note" },
];

export const DIAGRAM_SHAPE_CATEGORIES: readonly DiagramShapeCategory[] = [
  { category: "electrical", shapes: ELECTRICAL_SHAPES },
  { category: "pid", shapes: PID_SHAPES },
  { category: "flowchart", shapes: FLOWCHART_SHAPES },
  { category: "reliability", shapes: RELIABILITY_SHAPES },
  { category: "uml", shapes: UML_SHAPES },
];

export type DiagramTemplateId =
  | "electrical-single-line"
  | "process-pump-flow"
  | "reliability-rca-tree"
  | "electrical-motor-feeder"
  | "pid-pump-system"
  | "flowchart-corrective-action"
  | "fta-pump-failure"
  | "uml-state-machine";

/** Template = the Wave-W7 preset shape with the widened template id union. */
export interface DiagramTemplate {
  id: DiagramTemplateId;
  title: string;
  model: DiagramModel;
}

function template(id: DiagramTemplateId, title: string, model: DiagramModel): DiagramTemplate {
  return { id, title, model };
}

const ELECTRICAL_MOTOR_FEEDER: DiagramTemplate = template(
  "electrical-motor-feeder",
  "تغذية متحرك صناعي — قاطع/كونتاكتور/حماية",
  {
    title: "تغذية متحرك صناعي — قاطع/كونتاكتور/حماية",
    nodes: [
      { id: "node-1", label: "لوحة التغذية الرئيسية", kind: "start", x: 40, y: 160 },
      { id: "node-2", label: "قاطع MCB 32A", kind: "process", x: 260, y: 160 },
      { id: "node-3", label: "كونتاكتور + حماية حرارية", kind: "process", x: 480, y: 160 },
      { id: "node-4", label: "متحرك ثلاثي الطور 7.5kW", kind: "output", x: 700, y: 160 },
      { id: "node-5", label: "تأريض + حماية تسريب", kind: "note", x: 480, y: 320 },
    ],
    edges: [
      { id: "edge-1", source: "node-1", target: "node-2" },
      { id: "edge-2", source: "node-2", target: "node-3" },
      { id: "edge-3", source: "node-3", target: "node-4" },
      { id: "edge-4", source: "node-5", target: "node-3", label: "حماية" },
    ],
  },
);

const PID_PUMP_SYSTEM: DiagramTemplate = template(
  "pid-pump-system",
  "P&ID — خط سحب وطرد بمضخة ومبادل",
  {
    title: "P&ID — خط سحب وطرد بمضخة ومبادل",
    nodes: [
      { id: "node-1", label: "خزان السحب", kind: "start", x: 40, y: 160 },
      { id: "node-2", label: "صمام يدوي", kind: "process", x: 240, y: 160 },
      { id: "node-3", label: "مضخة طرد مركزي", kind: "process", x: 440, y: 160 },
      { id: "node-4", label: "صمام عدم رجوع", kind: "process", x: 640, y: 160 },
      { id: "node-5", label: "مبادل حراري", kind: "process", x: 840, y: 160 },
      { id: "node-6", label: "FI — مؤشر سريان", kind: "output", x: 640, y: 320 },
    ],
    edges: [
      { id: "edge-1", source: "node-1", target: "node-2" },
      { id: "edge-2", source: "node-2", target: "node-3" },
      { id: "edge-3", source: "node-3", target: "node-4" },
      { id: "edge-4", source: "node-4", target: "node-5" },
      { id: "edge-5", source: "node-4", target: "node-6", label: "قياس" },
    ],
  },
);

const FLOWCHART_CORRECTIVE_ACTION: DiagramTemplate = template(
  "flowchart-corrective-action",
  "مخطط تدفق — إجراء تصحيحي للمعلّمة",
  {
    title: "مخطط تدفق — إجراء تصحيحي للمعلّمة",
    nodes: [
      { id: "node-1", label: "بداية: رصد معلّمة", kind: "start", x: 320, y: 40 },
      { id: "node-2", label: "فحص أولي للمنظومة", kind: "process", x: 320, y: 160 },
      { id: "node-3", label: "المنظومة تعمل؟", kind: "decision", x: 320, y: 280 },
      { id: "node-4", label: "توثيق السبب الجذري", kind: "process", x: 100, y: 400 },
      { id: "node-5", label: "تنفيذ الإجراء التصحيحي", kind: "process", x: 540, y: 400 },
      { id: "node-6", label: "تحقق وإغلاق التذكرة", kind: "output", x: 320, y: 520 },
    ],
    edges: [
      { id: "edge-1", source: "node-1", target: "node-2" },
      { id: "edge-2", source: "node-2", target: "node-3" },
      { id: "edge-3", source: "node-3", target: "node-4", label: "نعم" },
      { id: "edge-4", source: "node-3", target: "node-5", label: "لا" },
      { id: "edge-5", source: "node-4", target: "node-6" },
      { id: "edge-6", source: "node-5", target: "node-6" },
    ],
  },
);

const FTA_PUMP_FAILURE: DiagramTemplate = template(
  "fta-pump-failure",
  "شجرة أعطال FTA — فشل طرد مضخة",
  {
    title: "شجرة أعطال FTA — فشل طرد مضخة",
    nodes: [
      { id: "node-1", label: "الحدث الأعلى: فشل الطرد", kind: "start", x: 360, y: 40 },
      { id: "node-2", label: "OR: فقدان سحب", kind: "decision", x: 160, y: 180 },
      { id: "node-3", label: "AND: خلل ميكانيكي", kind: "decision", x: 560, y: 180 },
      { id: "node-4", label: "انخفاض منسوب الخزان", kind: "process", x: 80, y: 320 },
      { id: "node-5", label: "انسداد صمام السحب", kind: "process", x: 260, y: 320 },
      { id: "node-6", label: "تلف محامل + توقف تبريد", kind: "process", x: 480, y: 320 },
      { id: "node-7", label: "إجراء: صيانة وقائية مجدولة", kind: "output", x: 320, y: 460 },
    ],
    edges: [
      { id: "edge-1", source: "node-1", target: "node-2" },
      { id: "edge-2", source: "node-1", target: "node-3" },
      { id: "edge-3", source: "node-2", target: "node-4" },
      { id: "edge-4", source: "node-2", target: "node-5" },
      { id: "edge-5", source: "node-3", target: "node-6" },
      { id: "edge-6", source: "node-6", target: "node-7" },
    ],
  },
);

const UML_STATE_MACHINE: DiagramTemplate = template(
  "uml-state-machine",
  "UML — آلة حالات محرك/عملية",
  {
    title: "UML — آلة حالات محرك/عملية",
    nodes: [
      { id: "node-1", label: "● بداية", kind: "start", x: 40, y: 160 },
      { id: "node-2", label: "Idle — جاهز", kind: "process", x: 220, y: 160 },
      { id: "node-3", label: "Running — تشغيل", kind: "process", x: 440, y: 160 },
      { id: "node-4", label: "عطل؟", kind: "decision", x: 440, y: 320 },
      { id: "node-5", label: "Maintenance — صيانة", kind: "process", x: 220, y: 320 },
      { id: "node-6", label: "◎ نهاية الدورة", kind: "output", x: 640, y: 160 },
    ],
    edges: [
      { id: "edge-1", source: "node-1", target: "node-2" },
      { id: "edge-2", source: "node-2", target: "node-3", label: "start" },
      { id: "edge-3", source: "node-3", target: "node-4", label: "tick" },
      { id: "edge-4", source: "node-4", target: "node-5", label: "fault" },
      { id: "edge-5", source: "node-5", target: "node-2", label: "reset" },
      { id: "edge-6", source: "node-3", target: "node-6", label: "stop" },
    ],
  },
);

/** The unified template gallery: the three Wave-W7 presets + five engineering templates. */
export const DIAGRAM_TEMPLATES: readonly DiagramTemplate[] = [
  ...DIAGRAM_PRESETS,
  ELECTRICAL_MOTOR_FEEDER,
  PID_PUMP_SYSTEM,
  FLOWCHART_CORRECTIVE_ACTION,
  FTA_PUMP_FAILURE,
  UML_STATE_MACHINE,
];

export function findDiagramTemplate(id: string): DiagramTemplate | undefined {
  return DIAGRAM_TEMPLATES.find((candidate) => candidate.id === id);
}

const KIND_FILL: Record<DiagramNodeKind, string> = {
  start: "#dbeafe",
  process: "#f0fdf4",
  decision: "#fef3c7",
  output: "#fce7f3",
  note: "#f1f5f9",
};

const KIND_STROKE: Record<DiagramNodeKind, string> = {
  start: "#2563eb",
  process: "#16a34a",
  decision: "#d97706",
  output: "#db2777",
  note: "#64748b",
};

const NODE_W = 150;
const NODE_H = 54;
const PAD = 24;

function escapeXml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

/** Pure DiagramModel → standalone SVG string (labels, arrows, edge labels). */
export function diagramToSvg(model: DiagramModel): string {
  const nodeById = new Map(model.nodes.map((node) => [node.id, node] as const));
  const width = Math.max(...model.nodes.map((node) => node.x), 0) + NODE_W + PAD;
  const height = Math.max(...model.nodes.map((node) => node.y), 0) + NODE_H + PAD;
  const parts: string[] = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" font-family="Segoe UI, Tahoma, sans-serif">`,
  );
  parts.push(`<defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#334155"/></marker></defs>`);
  parts.push(`<rect width="${width}" height="${height}" fill="#ffffff"/>`);
  parts.push(`<text x="${PAD}" y="${PAD}" font-size="16" font-weight="700" fill="#0f172a">${escapeXml(model.title)}</text>`);
  for (const edge of model.edges) {
    const from = nodeById.get(edge.source);
    const to = nodeById.get(edge.target);
    if (!from || !to) continue;
    const x1 = from.x + NODE_W;
    const y1 = from.y + NODE_H / 2;
    const x2 = to.x;
    const y2 = to.y + NODE_H / 2;
    parts.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#334155" stroke-width="1.6" marker-end="url(#arrow)"/>`);
    if (edge.label) {
      const midX = (x1 + x2) / 2;
      const midY = (y1 + y2) / 2 - 6;
      parts.push(`<text x="${midX}" y="${midY}" font-size="11" fill="#475569" text-anchor="middle">${escapeXml(edge.label)}</text>`);
    }
  }
  for (const node of model.nodes) {
    const fill = KIND_FILL[node.kind];
    const stroke = KIND_STROKE[node.kind];
    if (node.kind === "decision") {
      const cx = node.x + NODE_W / 2;
      const cy = node.y + NODE_H / 2;
      parts.push(
        `<polygon points="${cx},${node.y} ${node.x + NODE_W},${cy} ${cx},${node.y + NODE_H} ${node.x},${cy}" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>`,
      );
    } else {
      parts.push(
        `<rect x="${node.x}" y="${node.y}" width="${NODE_W}" height="${NODE_H}" rx="9" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>`,
      );
    }
    parts.push(
      `<text x="${node.x + NODE_W / 2}" y="${node.y + NODE_H / 2 + 4}" font-size="12" fill="#0f172a" text-anchor="middle">${escapeXml(node.label)}</text>`,
    );
  }
  parts.push("</svg>");
  return parts.join("\n");
}
