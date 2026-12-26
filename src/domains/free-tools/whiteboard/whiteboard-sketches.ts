import { createElementId } from "./whiteboard-model";
import { type WbElement, type WbGlyph, type WhiteboardDoc } from "./types";

/**
 * The 4 ready starter sketches (S3-OPERA MEGA-F): deterministic 1-click
 * documents assembled from the immutable model — electrical feeder, pump
 * piping, free-body diagram and a blank grid. All coordinates live on a
 * 20 px grid so every sketch is snap-clean.
 */

function base(color: string, strokeWidth: number) {
  return { id: createElementId(), color, strokeWidth };
}

function line(x1: number, y1: number, x2: number, y2: number): WbElement {
  return { ...base("#334155", 2), kind: "line", x1, y1, x2, y2 };
}

function arrow(x1: number, y1: number, x2: number, y2: number): WbElement {
  return { ...base("#dc2626", 2.4), kind: "arrow", x1, y1, x2, y2 };
}

function rect(x: number, y: number, width: number, height: number, label?: string, color = "#334155"): WbElement {
  return label
    ? { ...base(color, 2), kind: "block", glyph: "plc", x, y, width, height, label }
    : { ...base(color, 2), kind: "rect", x, y, width, height, fill: null };
}

function block(glyph: WbGlyph, x: number, y: number, width: number, height: number, label: string): WbElement {
  return { ...base("#1d4ed8", 2.4), kind: "block", glyph, x, y, width, height, label };
}

function text(x: number, y: number, content: string, fontSize = 16): WbElement {
  return { ...base("#0f172a", 1), kind: "text", x, y, text: content, fontSize };
}

/** Grid: main panel → breaker panel → feeder → motors, with a note. */
export function electricalFeederSketch(): WhiteboardDoc {
  const elements: WbElement[] = [
    rect(60, 120, 140, 80, "Main Panel 22 kV"),
    rect(280, 120, 120, 80, "Breaker ACB"),
    block("motor", 480, 100, 100, 80, "M1 55 kW"),
    block("motor", 480, 240, 100, 80, "M2 90 kW"),
    line(200, 160, 280, 160),
    line(400, 160, 460, 140),
    line(400, 160, 460, 280),
    arrow(360, 190, 460, 190),
    text(80, 260, "Cable NYY 3×95 mm²", 14),
    text(80, 60, "Electrical Feeder Sketch", 18),
  ];
  return { version: 1, grid: true, gridSize: 20, elements };
}

/** Grid: tank → suction pipe → pump → valve → discharge pipe. */
export function pumpPipingSketch(): WhiteboardDoc {
  const elements: WbElement[] = [
    rect(60, 200, 120, 140),
    text(70, 190, "Suction Tank", 14),
    line(180, 270, 280, 270),
    block("pump", 280, 230, 100, 80, "P-101"),
    block("valve", 440, 240, 80, 60, "V-102"),
    line(380, 270, 440, 270),
    line(520, 270, 660, 270),
    arrow(300, 320, 420, 320),
    text(560, 240, "DN150 discharge", 14),
    text(80, 120, "Pump Piping Sketch", 18),
  ];
  return { version: 1, grid: true, gridSize: 20, elements };
}

/** Grid: body block with weight, normal, applied and friction force arrows. */
export function freeBodyDiagramSketch(): WhiteboardDoc {
  const elements: WbElement[] = [
    rect(320, 240, 160, 90),
    text(345, 230, "m", 22),
    arrow(400, 400, 400, 340),
    text(410, 400, "N", 15),
    arrow(400, 170, 400, 236),
    text(410, 180, "W = m·g", 15),
    arrow(500, 285, 600, 285),
    text(545, 270, "F", 15),
    arrow(300, 285, 316, 285),
    text(255, 270, "f = μN", 15),
    text(320, 500, "ΣF = m·a", 18),
    text(80, 60, "Free-Body Diagram", 18),
  ];
  return { version: 1, grid: true, gridSize: 20, elements };
}

export function blankGridSketch(): WhiteboardDoc {
  return { version: 1, grid: true, gridSize: 20, elements: [] };
}

export type WbSketchId = "feeder" | "piping" | "freebody" | "blank";

export const WB_SKETCHES: readonly { id: WbSketchId; key: string }[] = [
  { id: "feeder", key: "feeder" },
  { id: "piping", key: "piping" },
  { id: "freebody", key: "freebody" },
  { id: "blank", key: "blank" },
];

export function buildSketch(id: WbSketchId): WhiteboardDoc {
  switch (id) {
    case "feeder": return electricalFeederSketch();
    case "piping": return pumpPipingSketch();
    case "freebody": return freeBodyDiagramSketch();
    case "blank": return blankGridSketch();
  }
}
