"use client";

import * as React from "react";
import { num } from "@/domains/engineering/simulators/mechanical-civil";
import type { SimRunResult } from "@/domains/engineering/simulators/mechanical-civil";

/**
 * SVG visualizations for the fluid & thermal simulators (Wave S3-BRAVE):
 * pipe continuity, airfoil lift/drag, and the Carnot engine.
 */
function FluidFlowViz({ result }: { result: SimRunResult }): React.ReactNode {
  const diameter = num(result.data, "diameter");
  const regime = num(result.data, "regime");
  const width = 420;
  const height = 150;
  const pipeHeight = Math.max(28, (diameter / 10) * 100);
  const top = (height - pipeHeight) / 2;
  const particleXs = [60, 120, 180, 240, 300, 360];
  return (
    <div className="rounded-lg border bg-background p-3" dir="ltr">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-40 w-full" role="img" aria-label="Pipe flow">
        <rect x={0} y={top} width={width} height={pipeHeight} className="fill-sky-100 dark:fill-sky-950/60" />
        <rect x={0} y={top} width={width} height={4} className="fill-muted-foreground" />
        <rect x={0} y={top + pipeHeight - 4} width={width} height={4} className="fill-muted-foreground" />
        {particleXs.map((x, i) => (
          <circle key={i} cx={x} cy={top + pipeHeight / 2 + Math.sin((i / particleXs.length) * Math.PI * 2) * (pipeHeight / 4)} r={4}
            className={regime === 2 ? "fill-sky-500" : regime === 1 ? "fill-amber-500" : "fill-sky-400"} opacity={0.75} />
        ))}
        <line x1={width - 52} y1={top} x2={width - 52} y2={top + pipeHeight} className="stroke-sky-600" strokeDasharray="3 3" />
        <text x={width - 46} y={top + pipeHeight / 2 + 4} fontSize={11} className="fill-sky-600">{diameter} cm</text>
        <text x={16} y={height - 8} fontSize={11} className="fill-muted-foreground">
          {regime === 2 ? "Turbulent (Re > 4000)" : regime === 1 ? "Transition (2300-4000)" : "Laminar (Re < 2300)"}
        </text>
      </svg>
    </div>
  );
}

function AirfoilViz({ result }: { result: SimRunResult }): React.ReactNode {
  const aoa = num(result.data, "aoa");
  const stall = num(result.data, "stall");
  const width = 420;
  const height = 160;
  const cx = width / 2;
  const cy = height / 2 + 8;
  const chord = 150;
  const points = Array.from({ length: 24 }, (_, i) => {
    const t = i / 23;
    const x = t * chord;
    const thickness = 22 * Math.sin(Math.PI * t) * (1 - t * 0.35) - 2;
    return [x, -thickness / 2, thickness / 2] as const;
  });
  const rad = (-aoa * Math.PI) / 180;
  const rot = (x: number, y: number): [number, number] => [cx - chord / 2 + x * Math.cos(rad) - y * Math.sin(rad), cy + x * Math.sin(rad) + y * Math.cos(rad)];
  const upper = points.map(([x, yUp]) => rot(x, yUp));
  const lower = [...points].reverse().map(([x, , yLow]) => rot(x, yLow));
  const path = [...upper, ...lower].map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ") + " Z";
  return (
    <div className="rounded-lg border bg-background p-3" dir="ltr">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-44 w-full" role="img" aria-label="Airfoil at angle of attack">
        {[34, 68, 102, 136].map((y, i) => (
          <line key={i} x1={0} y1={y} x2={width} y2={y} className="stroke-sky-300/60" strokeWidth={1} strokeDasharray="6 8" />
        ))}
        <path d={path} className={stall ? "fill-red-300/70 stroke-red-600" : "fill-foreground/80 stroke-foreground"} strokeWidth={1.5} />
        <line x1={16} y1={cy - 44} x2={16} y2={cy - 8} className="stroke-emerald-500" strokeWidth={3} />
        <polygon points={`${11},${cy - 8} ${21},${cy - 8} ${16},${cy + 2}`} className="fill-emerald-500" />
        <text x={16} y={cy - 50} fontSize={10} textAnchor="middle" className="fill-emerald-600">Lift</text>
        <line x1={width - 46} y1={cy + 30} x2={width - 12} y2={cy + 30} className="stroke-red-500" strokeWidth={3} />
        <polygon points={`${width - 12},${cy + 25} ${width - 12},${cy + 35} ${width - 4},${cy + 30}`} className="fill-red-500" />
        <text x={width - 30} y={cy + 46} fontSize={10} textAnchor="middle" className="fill-red-600">Drag</text>
        <text x={20} y={height - 8} fontSize={11} className="fill-muted-foreground">AoA {aoa}° {stall ? "— STALL" : "— linear region"}</text>
      </svg>
    </div>
  );
}

function HeatEngineViz({ result }: { result: SimRunResult }): React.ReactNode {
  const efficiency = num(result.data, "efficiency");
  const width = 420;
  const height = 170;
  const boxW = 150;
  const cx = width / 2 - boxW / 2;
  return (
    <div className="rounded-lg border bg-background p-3" dir="ltr">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-44 w-full" role="img" aria-label="Carnot engine diagram">
        <rect x={cx} y={8} width={boxW} height={30} rx={4} className="fill-red-500" />
        <text x={cx + boxW / 2} y={28} fontSize={11} textAnchor="middle" className="fill-white">Hot reservoir Th</text>
        <rect x={cx} y={132} width={boxW} height={30} rx={4} className="fill-sky-500" />
        <text x={cx + boxW / 2} y={152} fontSize={11} textAnchor="middle" className="fill-white">Cold reservoir Tc</text>
        <rect x={cx} y={58} width={boxW} height={54} rx={6} className="fill-muted/60 stroke-muted-foreground" />
        <circle cx={cx + boxW / 2} cy={85} r={17} className="fill-foreground" />
        <text x={cx + boxW / 2} y={89} fontSize={9} textAnchor="middle" className="fill-background">η</text>
        <rect x={cx + boxW / 2 - 4} y={38} width={8} height={20} className="fill-red-400" />
        <rect x={cx + boxW / 2 - 4} y={112} width={8} height={20} className="fill-sky-300" />
        <line x1={cx + boxW} y1={85} x2={cx + boxW + 56} y2={85} className="stroke-emerald-500" strokeWidth={3} />
        <polygon points={`${cx + boxW + 56},${79} ${cx + boxW + 56},${91} ${cx + boxW + 68},${85}`} className="fill-emerald-500" />
        <text x={cx + boxW + 36} y={74} fontSize={10} textAnchor="middle" className="fill-emerald-600">W = {efficiency.toFixed(1)}%</text>
      </svg>
    </div>
  );
}

export const FLUID_THERMAL_VIZ: Readonly<Record<string, (props: { result: SimRunResult }) => React.ReactNode>> = {
  "fluid-flow": FluidFlowViz,
  "airfoil": AirfoilViz,
  "heat-engine": HeatEngineViz,
};
