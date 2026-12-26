import { type WbGlyph } from "./types";

/**
 * Engineering glyph primitives (S3-OPERA MEGA-F): each block glyph expands to
 * pure SVG primitives — consumed by BOTH the React renderer and the SVG
 * string exporter, so the on-screen sketch and the exported file are
 * pixel-identical by construction.
 */

export type WbPrimitive =
  | { type: "line"; x1: number; y1: number; x2: number; y2: number }
  | { type: "circle"; cx: number; cy: number; r: number }
  | { type: "path"; d: string }
  | { type: "polygon"; points: string }
  | { type: "text"; x: number; y: number; text: string; fontSize: number };

/** Zigzag resistor body across the box. */
function resistorPath(x: number, y: number, w: number, h: number): string {
  const cy = y + h / 2;
  const startX = x + w * 0.15;
  const seg = (w * 0.7) / 6;
  const amp = h * 0.3;
  let d = `M ${x} ${cy} L ${startX} ${cy}`;
  for (let i = 0; i < 6; i += 1) {
    const direction = i % 2 === 0 ? -1 : 1;
    d += ` L ${startX + seg * (i + 0.5)} ${cy + direction * amp} L ${startX + seg * (i + 1)} ${cy}`;
  }
  return `${d} L ${x + w} ${cy}`;
}

/** Expands a glyph into primitives inside its bounding box. */
export function glyphPrimitives(glyph: WbGlyph, x: number, y: number, w: number, h: number): WbPrimitive[] {
  const cx = x + w / 2;
  const cy = y + h / 2;
  switch (glyph) {
    case "motor":
      return [
        { type: "circle", cx, cy, r: Math.min(w, h) / 2.4 },
        { type: "text", x: cx, y: cy + h * 0.09, text: "M", fontSize: Math.min(w, h) * 0.42 },
      ];
    case "pump":
      return [
        { type: "circle", cx, cy, r: Math.min(w, h) / 2.4 },
        { type: "path", d: `M ${cx - Math.min(w, h) * 0.12} ${cy - Math.min(w, h) * 0.18} L ${cx + Math.min(w, h) * 0.2} ${cy} L ${cx - Math.min(w, h) * 0.12} ${cy + Math.min(w, h) * 0.18} Z` },
      ];
    case "valve":
      return [
        { type: "polygon", points: `${x + w * 0.1},${cy} ${cx},${y + h * 0.15} ${cx},${y + h * 0.85} ${x + w * 0.1},${cy}` },
        { type: "polygon", points: `${cx},${y + h * 0.15} ${x + w * 0.9},${cy} ${cx},${y + h * 0.85}` },
        { type: "line", x1: cx, y1: y + h * 0.15, x2: cx, y2: y + h * 0.85 },
      ];
    case "resistor":
      return [{ type: "path", d: resistorPath(x, y, w, h) }];
    case "capacitor":
      return [
        { type: "line", x1: x + w * 0.3, y1: y + h * 0.12, x2: x + w * 0.3, y2: y + h * 0.88 },
        { type: "line", x1: x + w * 0.7, y1: y + h * 0.12, x2: x + w * 0.7, y2: y + h * 0.88 },
      ];
    case "plc":
      return [{ type: "text", x: cx, y: cy + h * 0.1, text: "PLC", fontSize: Math.min(w * 0.3, h * 0.42) }];
  }
}
