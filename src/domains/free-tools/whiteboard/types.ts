/**
 * Freehand engineering whiteboard — typed vector model (S3-OPERA MEGA-F).
 * Zero external canvas deps: the document is a plain immutable JSON structure
 * rendered to pure SVG in the browser, serialized with zod-validated JSON,
 * and exported through an XML-escaped SVG string builder. Deterministic
 * data only — no AI, no network.
 */

export const WB_GRID_SIZE = 20;

export type WbGlyph = "motor" | "pump" | "valve" | "resistor" | "capacitor" | "plc";

export interface WbPoint {
  x: number;
  y: number;
}

interface WbBase {
  id: string;
  color: string;
  strokeWidth: number;
}

export type WbElement =
  | (WbBase & { kind: "stroke"; points: WbPoint[] })
  | (WbBase & { kind: "line"; x1: number; y1: number; x2: number; y2: number })
  | (WbBase & { kind: "arrow"; x1: number; y1: number; x2: number; y2: number })
  | (WbBase & { kind: "rect"; x: number; y: number; width: number; height: number; fill: string | null })
  | (WbBase & { kind: "ellipse"; x: number; y: number; width: number; height: number; fill: string | null })
  | (WbBase & { kind: "block"; glyph: WbGlyph; x: number; y: number; width: number; height: number; label: string })
  | (WbBase & { kind: "text"; x: number; y: number; text: string; fontSize: number });

export interface WhiteboardDoc {
  version: 1;
  grid: boolean;
  gridSize: number;
  elements: WbElement[];
}

/** Immutable undo/redo record (bounded to 50 snapshots). */
export interface WhiteboardHistory {
  past: WhiteboardDoc[];
  present: WhiteboardDoc;
  future: WhiteboardDoc[];
}

export interface WbBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

/** The 6 engineering glyphs shipped as 1-click blocks. */
export const WB_GLYPHS: readonly WbGlyph[] = ["motor", "pump", "valve", "resistor", "capacitor", "plc"];
