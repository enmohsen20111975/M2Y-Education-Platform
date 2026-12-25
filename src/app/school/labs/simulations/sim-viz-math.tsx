"use client";

import * as React from "react";
import {
  argand,
  definiteIntegral,
  derivativeAt,
  evalSimFunction,
  tangentLine,
  spaceVector,
  type FunctionKind,
} from "@/domains/school/simulations/calc-helpers";

/**
 * Math SVG visualizers (Wave SCHOOL-SIMS-ARMY): the tangent-line plot with a
 * live derivative marker, Riemann rectangles under a curve, the Argand plane
 * and the space-vector projection. Pure functions of the parameter snapshot.
 */

const BLUE = "#2563eb";
const GREEN = "#17855c";
const SLATE = "#475569";
const AMBER = "#d97706";

const VIEW = { xMin: -4, xMax: 4, yMin: -6, yMax: 6, width: 320, height: 130 };
const toX = (x: number) => ((x - VIEW.xMin) / (VIEW.xMax - VIEW.xMin)) * VIEW.width;
const toY = (y: number) => VIEW.height - ((y - VIEW.yMin) / (VIEW.yMax - VIEW.yMin)) * VIEW.height;

function curvePath(kind: FunctionKind): string {
  const points: string[] = [];
  for (let i = 0; i <= 120; i += 1) {
    const x = VIEW.xMin + ((VIEW.xMax - VIEW.xMin) * i) / 120;
    const y = Math.max(VIEW.yMin, Math.min(VIEW.yMax, evalSimFunction(kind, x)));
    points.push(`${toX(x).toFixed(1)},${toY(y).toFixed(1)}`);
  }
  return points.join(" ");
}

function Axes() {
  return (
    <>
      <line x1={0} y1={toY(0)} x2={VIEW.width} y2={toY(0)} stroke={SLATE} strokeWidth={1} />
      <line x1={toX(0)} y1={0} x2={toX(0)} y2={VIEW.height} stroke={SLATE} strokeWidth={1} />
    </>
  );
}

export function TangentViz({ kind, x0 }: { kind: FunctionKind; x0: number }) {
  const line = tangentLine(kind, x0);
  const xA = VIEW.xMin;
  const xB = VIEW.xMax;
  const yA = Math.max(VIEW.yMin, Math.min(VIEW.yMax, line.slope * xA + line.intercept));
  const yB = Math.max(VIEW.yMin, Math.min(VIEW.yMax, line.slope * xB + line.intercept));
  const fx0 = Math.max(VIEW.yMin, Math.min(VIEW.yMax, evalSimFunction(kind, x0)));
  return (
    <svg viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} className="h-auto w-full max-w-md" role="img" aria-label="منحنى مع مماس">
      <Axes />
      <polyline points={curvePath(kind)} fill="none" stroke={BLUE} strokeWidth={2} />
      <line x1={toX(xA)} y1={toY(yA)} x2={toX(xB)} y2={toY(yB)} stroke={AMBER} strokeWidth={1.5} strokeDasharray="5 3" />
      <circle cx={toX(x0)} cy={toY(fx0)} r={4.5} fill={GREEN} />
      <text x={toX(x0) + 8} y={toY(fx0) - 8} fontSize={10} fill={GREEN}>
        f′={derivativeAt(kind, x0).toFixed(2)}
      </text>
    </svg>
  );
}

export function RiemannViz({ kind, a, b }: { kind: FunctionKind; a: number; b: number }) {
  const bars: Array<{ x: number; width: number; y: number; height: number }> = [];
  const n = 24;
  const width = (b - a) / n;
  for (let i = 0; i < n; i += 1) {
    const x = a + i * width;
    const y = Math.max(0, evalSimFunction(kind, x + width / 2));
    bars.push({
      x: toX(x),
      width: toX(x + width) - toX(x),
      y: toY(Math.min(y, VIEW.yMax)),
      height: Math.max(0, toY(0) - toY(Math.min(y, VIEW.yMax))),
    });
  }
  return (
    <svg viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} className="h-auto w-full max-w-md" role="img" aria-label="مستطيلات ريمان">
      <Axes />
      {bars.map((bar, index) => (
        <rect key={index} x={bar.x} y={bar.y} width={Math.max(bar.width - 1, 0.5)} height={bar.height}
          fill={GREEN} fillOpacity={0.25} stroke={GREEN} strokeOpacity={0.6} />
      ))}
      <polyline points={curvePath(kind)} fill="none" stroke={BLUE} strokeWidth={2} />
      <text x={toX(b) - 6} y={toY(0) + 12} fontSize={9} fill={SLATE} textAnchor="end">
        ∫={definiteIntegral(kind, a, Math.max(b, a)).toFixed(3)}
      </text>
    </svg>
  );
}

export function ArgandViz({ real, imag }: { real: number; imag: number }) {
  const z = argand(real, imag);
  const center = 80;
  const scale = 13;
  const px = center + real * scale;
  const py = center - imag * scale;
  return (
    <svg viewBox="0 0 160 160" className="h-auto w-full max-w-[220px]" role="img" aria-label="مستوى أرجاند">
      <line x1={10} y1={center} x2={150} y2={center} stroke={SLATE} />
      <line x1={center} y1={10} x2={center} y2={150} stroke={SLATE} />
      <circle cx={center} cy={center} r={z.modulus * scale} fill="none" stroke={GREEN} strokeDasharray="3 3" strokeOpacity={0.6} />
      <line x1={center} y1={center} x2={px} y2={py} stroke={BLUE} strokeWidth={2} />
      <circle cx={px} cy={py} r={5} fill={BLUE} />
      <text x={px + 6} y={py - 4} fontSize={10} fill={BLUE}>
        |z|={z.modulus.toFixed(2)}, θ={z.argumentDeg.toFixed(1)}°
      </text>
      <circle cx={center + real * scale} cy={center + imag * scale} r={4} fill={AMBER} fillOpacity={0.7} />
      <text x={center + real * scale + 6} y={center + imag * scale + 4} fontSize={9} fill={AMBER}>z̄</text>
      <text x={center - 3} y={center + 3} fontSize={8} fill={SLATE}>0</text>
    </svg>
  );
}

export function VectorsViz({ u, v }: { u: [number, number, number]; v: [number, number, number] }) {
  const center = 80;
  const scale = 11;
  // Simple isometric projection: screen = (x - z·cos30°, y - z·sin30°)... classic axono.
  const project = (p: [number, number, number]): [number, number] =>
    [center + (p[0] - p[2] * 0.5) * scale, center - (p[1] - p[2] * 0.4) * scale];
  const [ux, uy] = project(u);
  const [vx, vy] = project(v);
  const dot = spaceVector(u, v);
  return (
    <svg viewBox="0 0 160 160" className="h-auto w-full max-w-[220px]" role="img" aria-label="متجهان في الفضاء">
      <line x1={10} y1={center} x2={150} y2={center} stroke={SLATE} strokeOpacity={0.5} />
      <line x1={center} y1={10} x2={center} y2={150} stroke={SLATE} strokeOpacity={0.5} />
      <line x1={center} y1={center} x2={ux} y2={uy} stroke={BLUE} strokeWidth={2.5} />
      <circle cx={ux} cy={uy} r={4} fill={BLUE} />
      <line x1={center} y1={center} x2={vx} y2={vy} stroke={AMBER} strokeWidth={2.5} />
      <circle cx={vx} cy={vy} r={4} fill={AMBER} />
      <text x={ux + 6} y={uy} fontSize={10} fill={BLUE}>u·v={dot.dotProduct.toFixed(1)}</text>
      <text x={vx + 6} y={vy + 4} fontSize={10} fill={AMBER}>θ={dot.angleDeg.toFixed(1)}°</text>
    </svg>
  );
}
