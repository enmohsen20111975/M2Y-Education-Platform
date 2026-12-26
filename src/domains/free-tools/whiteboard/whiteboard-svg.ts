import { docBounds } from "./whiteboard-model";
import { glyphPrimitives } from "./whiteboard-glyphs";
import { type WbElement, type WhiteboardDoc } from "./types";

/**
 * Pure SVG exporter (S3-OPERA MEGA-F): serializes a whiteboard document into
 * a standalone, XML-valid SVG string. Every user string passes through
 * `escapeXml` (text notes, labels) so injected markup can never break out —
 * tested against <script>, quotes and ampersands.
 */

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function arrowHead(x1: number, y1: number, x2: number, y2: number, size: number, color: string): string {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const left = angle + Math.PI * 0.82;
  const right = angle - Math.PI * 0.82;
  const p1 = `${x2 + size * Math.cos(left)},${y2 + size * Math.sin(left)}`;
  const p2 = `${x2 + size * Math.cos(right)},${y2 + size * Math.sin(right)}`;
  return `<polygon points="${x2},${y2} ${p1} ${p2}" fill="${escapeXml(color)}" stroke="none"/>`;
}

function elementSvg(element: WbElement): string {
  const stroke = `stroke="${escapeXml(element.color)}" stroke-width="${element.strokeWidth}" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
  switch (element.kind) {
    case "stroke": {
      const points = element.points.map((point) => `${point.x},${point.y}`).join(" ");
      return `<polyline points="${points}" ${stroke}/>`;
    }
    case "line":
      return `<line x1="${element.x1}" y1="${element.y1}" x2="${element.x2}" y2="${element.y2}" ${stroke}/>`;
    case "arrow":
      return `<line x1="${element.x1}" y1="${element.y1}" x2="${element.x2}" y2="${element.y2}" ${stroke}/>${arrowHead(element.x1, element.y1, element.x2, element.y2, 10 + element.strokeWidth * 2, element.color)}`;
    case "rect":
      return `<rect x="${element.x}" y="${element.y}" width="${element.width}" height="${element.height}" stroke="${escapeXml(element.color)}" stroke-width="${element.strokeWidth}" fill="${element.fill ? escapeXml(element.fill) : "none"}"/>`;
    case "ellipse":
      return `<ellipse cx="${element.x + element.width / 2}" cy="${element.y + element.height / 2}" rx="${element.width / 2}" ry="${element.height / 2}" stroke="${escapeXml(element.color)}" stroke-width="${element.strokeWidth}" fill="${element.fill ? escapeXml(element.fill) : "none"}"/>`;
    case "block": {
      const primitives = glyphPrimitives(element.glyph, element.x, element.y, element.width, element.height);
      const body = primitives
        .map((primitive) => {
          if (primitive.type === "line") {
            return `<line x1="${primitive.x1}" y1="${primitive.y1}" x2="${primitive.x2}" y2="${primitive.y2}" stroke="${escapeXml(element.color)}" stroke-width="1.6"/>`;
          }
          if (primitive.type === "circle") {
            return `<circle cx="${primitive.cx}" cy="${primitive.cy}" r="${primitive.r}" stroke="${escapeXml(element.color)}" stroke-width="1.6" fill="none"/>`;
          }
          if (primitive.type === "path") {
            return `<path d="${primitive.d}" stroke="${escapeXml(element.color)}" stroke-width="1.6" fill="none"/>`;
          }
          if (primitive.type === "polygon") {
            return `<polygon points="${primitive.points}" stroke="${escapeXml(element.color)}" stroke-width="1.4" fill="none"/>`;
          }
          return `<text x="${primitive.x}" y="${primitive.y}" font-size="${primitive.fontSize}" text-anchor="middle" fill="${escapeXml(element.color)}">${escapeXml(primitive.text)}</text>`;
        })
        .join("");
      const label = `<text x="${element.x + element.width / 2}" y="${element.y + element.height + 16}" font-size="12" text-anchor="middle" fill="${escapeXml(element.color)}">${escapeXml(element.label)}</text>`;
      return `<rect x="${element.x}" y="${element.y}" width="${element.width}" height="${element.height}" rx="6" stroke="${escapeXml(element.color)}" stroke-width="${element.strokeWidth}" fill="none"/>${body}${label}`;
    }
    case "text": {
      const lines = element.text.split("\n");
      return lines
        .map(
          (line, index) =>
            `<text x="${element.x}" y="${element.y + index * element.fontSize * 1.3}" font-size="${element.fontSize}" fill="${escapeXml(element.color)}">${escapeXml(line)}</text>`,
        )
        .join("");
    }
  }
}

export interface WhiteboardSvgOptions {
  includeGrid?: boolean;
  background?: string;
  margin?: number;
}

/** Serializes the doc to a standalone SVG (crisp optional grid included). */
export function whiteboardToSvg(doc: WhiteboardDoc, options: WhiteboardSvgOptions = {}): string {
  const { includeGrid = doc.grid, background = "#ffffff", margin = 48 } = options;
  const bounds = docBounds(doc);
  const width = Math.max(bounds.maxX - bounds.minX, 200) + margin * 2;
  const height = Math.max(bounds.maxY - bounds.minY, 200) + margin * 2;
  const offsetX = bounds.minX - margin;
  const offsetY = bounds.minY - margin;
  const gridSize = doc.gridSize;
  const gridLines = includeGrid
    ? Array.from({ length: Math.ceil(width / gridSize) + 1 }, (_, i) =>
        `<line x1="${i * gridSize}" y1="0" x2="${i * gridSize}" y2="${height}" stroke="#e2e8f0" stroke-width="1"/>`).join("") +
      Array.from({ length: Math.ceil(height / gridSize) + 1 }, (_, i) =>
        `<line x1="0" y1="${i * gridSize}" x2="${width}" y2="${i * gridSize}" stroke="#e2e8f0" stroke-width="1"/>`).join("")
    : "";
  const body = doc.elements.map(elementSvg).join("");
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    `<rect width="${width}" height="${height}" fill="${escapeXml(background)}"/>`,
    gridLines,
    `<g transform="translate(${-offsetX},${-offsetY})">${body}</g>`,
    `</svg>`,
  ].join("");
}
