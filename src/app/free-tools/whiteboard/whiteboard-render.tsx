"use client";

import { type WbElement, type WhiteboardDoc } from "@/domains/free-tools/whiteboard/types";
import { elementBounds } from "@/domains/free-tools/whiteboard/whiteboard-model";
import { glyphPrimitives } from "@/domains/free-tools/whiteboard/whiteboard-glyphs";

/**
 * Pure doc → JSX SVG renderer (S3-OPERA MEGA-F): mirrors the SVG string
 * exporter shape-for-shape (both consume the same glyph primitives), plus a
 * selection outline. No pointer logic here — the draw hook owns interaction.
 */

export const WB_CANVAS_WIDTH = 960;
export const WB_CANVAS_HEIGHT = 600;

function PrimitiveShape({ primitive, color }: { primitive: ReturnType<typeof glyphPrimitives>[number]; color: string }) {
  switch (primitive.type) {
    case "line":
      return <line x1={primitive.x1} y1={primitive.y1} x2={primitive.x2} y2={primitive.y2} stroke={color} strokeWidth={1.6} />;
    case "circle":
      return <circle cx={primitive.cx} cy={primitive.cy} r={primitive.r} stroke={color} strokeWidth={1.6} fill="none" />;
    case "path":
      return <path d={primitive.d} stroke={color} strokeWidth={1.6} fill="none" />;
    case "polygon":
      return <polygon points={primitive.points} stroke={color} strokeWidth={1.4} fill="none" />;
    case "text":
      return <text x={primitive.x} y={primitive.y} fontSize={primitive.fontSize} textAnchor="middle" fill={color}>{primitive.text}</text>;
  }
}

function ElementShape({ element, selected, onSelect }: { element: WbElement; selected: boolean; onSelect: () => void }) {
  const common = { stroke: element.color, strokeWidth: element.strokeWidth, fill: "none" as const, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const bounds = elementBounds(element);
  const outline = selected
    ? <rect x={bounds.minX - 6} y={bounds.minY - 6} width={bounds.maxX - bounds.minX + 12} height={bounds.maxY - bounds.minY + 12} fill="none" stroke="#6366f1" strokeWidth={1.4} strokeDasharray="6 4" />
    : null;
  let shape: React.ReactNode = null;
  switch (element.kind) {
    case "stroke":
      shape = <polyline points={element.points.map((point) => `${point.x},${point.y}`).join(" ")} {...common} />;
      break;
    case "line":
    case "arrow":
      shape = (
        <>
          <line x1={element.x1} y1={element.y1} x2={element.x2} y2={element.y2} {...common} />
          {element.kind === "arrow" ? (
            <polygon
              points={arrowHeadPoints(element.x1, element.y1, element.x2, element.y2, 10 + element.strokeWidth * 2)}
              fill={element.color}
            />
          ) : null}
        </>
      );
      break;
    case "rect":
      shape = <rect x={element.x} y={element.y} width={element.width} height={element.height} {...common} fill={element.fill ?? "none"} />;
      break;
    case "ellipse":
      shape = <ellipse cx={element.x + element.width / 2} cy={element.y + element.height / 2} rx={element.width / 2} ry={element.height / 2} {...common} fill={element.fill ?? "none"} />;
      break;
    case "block":
      shape = (
        <>
          <rect x={element.x} y={element.y} width={element.width} height={element.height} rx={6} {...common} />
          {glyphPrimitives(element.glyph, element.x, element.y, element.width, element.height).map((primitive, index) => (
            <PrimitiveShape key={index} primitive={primitive} color={element.color} />
          ))}
          <text x={element.x + element.width / 2} y={element.y + element.height + 16} fontSize={12} textAnchor="middle" fill={element.color}>
            {element.label}
          </text>
        </>
      );
      break;
    case "text":
      shape = element.text.split("\n").map((line, index) => (
        <text key={index} x={element.x} y={element.y + index * element.fontSize * 1.3} fontSize={element.fontSize} fill={element.color}>
          {line}
        </text>
      ));
      break;
  }
  return (
    <g onClick={onSelect} style={{ cursor: "pointer" }} data-selected={selected ? "true" : undefined}>
      {shape}
      {outline}
    </g>
  );
}

export function arrowHeadPoints(x1: number, y1: number, x2: number, y2: number, size: number): string {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const left = angle + Math.PI * 0.82;
  const right = angle - Math.PI * 0.82;
  const p1 = `${x2 + size * Math.cos(left)},${y2 + size * Math.sin(left)}`;
  const p2 = `${x2 + size * Math.cos(right)},${y2 + size * Math.sin(right)}`;
  return `${x2},${y2} ${p1} ${p2}`;
}

export function WhiteboardSurface({ doc, scale, selectedId, draft, onSelect }: {
  doc: WhiteboardDoc;
  scale: number;
  selectedId: string | null;
  draft: WbElement | null;
  onSelect: (id: string | null) => void;
}) {
  return (
    <svg
      viewBox={`0 0 ${WB_CANVAS_WIDTH} ${WB_CANVAS_HEIGHT}`}
      className="h-full w-full touch-none rounded-xl border bg-white"
      role="img"
      aria-label="whiteboard canvas"
    >
      {doc.grid
        ? Array.from({ length: Math.ceil(WB_CANVAS_WIDTH / doc.gridSize) }, (_, i) => (
            <line key={`v${i}`} x1={i * doc.gridSize} y1={0} x2={i * doc.gridSize} y2={WB_CANVAS_HEIGHT} stroke="#e2e8f0" strokeWidth={1} />
          ))
        : null}
      {doc.grid
        ? Array.from({ length: Math.ceil(WB_CANVAS_HEIGHT / doc.gridSize) }, (_, i) => (
            <line key={`h${i}`} x1={0} y1={i * doc.gridSize} x2={WB_CANVAS_WIDTH} y2={i * doc.gridSize} stroke="#e2e8f0" strokeWidth={1} />
          ))
        : null}
      <g transform={`scale(${scale})`}>
        {doc.elements.map((element) => (
          <ElementShape key={element.id} element={element} selected={element.id === selectedId} onSelect={() => onSelect(element.id)} />
        ))}
        {draft ? <ElementShape element={draft} selected={false} onSelect={() => undefined} /> : null}
      </g>
    </svg>
  );
}
