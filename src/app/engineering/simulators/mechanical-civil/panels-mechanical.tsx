"use client";

import * as React from "react";
import { num } from "@/domains/engineering/simulators/mechanical-civil";
import type { SimRunResult } from "@/domains/engineering/simulators/mechanical-civil";

/**
 * SVG visualizations for the mechanical simulators (Wave S3-BRAVE): gear
 * pair, torque lever, and the first-law piston. Pure functions of the engine
 * payload — deterministic drawings.
 */

function GearViz({ result }: { result: SimRunResult }): React.ReactNode {
  const pcd1 = num(result.data, "pcd1");
  const pcd2 = num(result.data, "pcd2");
  const ratio = num(result.data, "ratio");
  const width = 420;
  const height = 180;
  const maxD = 150;
  const r1 = (pcd1 / Math.max(pcd1, pcd2)) * maxD * 0.5 + 24;
  const r2 = (pcd2 / Math.max(pcd1, pcd2)) * maxD * 0.5 + 24;
  const c1x = 24 + r1;
  const c2x = c1x + r1 + r2 - 8;
  const cy = height / 2 + 6;
  const teeth1 = Math.max(10, Math.min(40, Math.round(pcd1 / 4)));
  const teeth2 = Math.max(10, Math.min(60, Math.round(pcd2 / 4)));
  const gearTeeth = (cx: number, r: number, count: number): string => {
    let d = "";
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2;
      const x1 = cx + Math.cos(a) * r;
      const y1 = cy + Math.sin(a) * r;
      const x2 = cx + Math.cos(a) * (r + 7);
      const y2 = cy + Math.sin(a) * (r + 7);
      d += `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} `;
    }
    return d;
  };
  return (
    <div className="rounded-lg border bg-background p-3" dir="ltr">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-48 w-full" role="img" aria-label="Gear pair">
        <circle cx={c1x} cy={cy} r={r1} className="fill-primary/15 stroke-primary" strokeWidth={4} />
        <circle cx={c2x} cy={cy} r={r2} className="fill-muted/40 stroke-muted-foreground" strokeWidth={4} />
        <path d={gearTeeth(c1x, r1, teeth1)} className="stroke-primary" strokeWidth={2} />
        <path d={gearTeeth(c2x, r2, teeth2)} className="stroke-muted-foreground" strokeWidth={2} />
        <circle cx={c1x} cy={cy} r={8} className="fill-background stroke-primary" strokeWidth={2} />
        <circle cx={c2x} cy={cy} r={8} className="fill-background stroke-muted-foreground" strokeWidth={2} />
        <text x={c1x} y={cy - r1 - 12} fontSize={11} textAnchor="middle" className="fill-primary">T1</text>
        <text x={c2x} y={cy - r2 - 12} fontSize={11} textAnchor="middle" className="fill-muted-foreground">T2</text>
        <text x={c1x + r1 + 14} y={cy + r1 + 20} fontSize={11} className="fill-primary">i = {ratio.toFixed(2)}:1</text>
      </svg>
    </div>
  );
}

function TorqueViz({ result }: { result: SimRunResult }): React.ReactNode {
  const rotation = num(result.data, "rotation");
  const torque = num(result.data, "torque");
  const width = 420;
  const height = 160;
  const pivotX = 60;
  const pivotY = 70;
  const armLength = 260;
  const endX = pivotX + armLength * Math.cos((-rotation * Math.PI) / 180);
  const endY = pivotY + armLength * Math.sin((-rotation * Math.PI) / 180);
  return (
    <div className="rounded-lg border bg-background p-3" dir="ltr">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-40 w-full" role="img" aria-label="Torque lever">
        <line x1={pivotX} y1={pivotY} x2={endX} y2={endY} className="stroke-muted-foreground" strokeWidth={6} strokeLinecap="round" />
        <circle cx={pivotX} cy={pivotY} r={9} className="fill-foreground" />
        <line x1={endX} y1={endY} x2={endX} y2={endY - 44} className="stroke-red-500" strokeWidth={3} />
        <polygon points={`${endX - 7},${endY - 40} ${endX + 7},${endY - 40} ${endX},${endY - 26}`} className="fill-red-500" />
        <text x={endX} y={endY - 50} fontSize={11} textAnchor="middle" className="fill-red-600">F</text>
        <path d={`M ${pivotX + 34} ${pivotY} A 34 34 0 0 0 ${pivotX + 34 * Math.cos((-rotation * Math.PI) / 180)} ${pivotY + 34 * Math.sin((-rotation * Math.PI) / 180)}`}
          className="fill-none stroke-primary" strokeWidth={2} strokeDasharray="4 3" />
        <text x={pivotX + 44} y={pivotY - 14} fontSize={11} className="fill-primary">{torque.toFixed(1)} N·m</text>
        <text x={pivotX - 8} y={height - 16} fontSize={11} className="fill-muted-foreground">pivot</text>
      </svg>
    </div>
  );
}

function PistonViz({ result }: { result: SimRunResult }): React.ReactNode {
  const stroke = num(result.data, "stroke");
  const workShare = num(result.data, "workShare");
  const width = 420;
  const height = 180;
  const boreX = width / 2 - 55;
  const pistonY = 44 + Math.min(70, stroke * 1.4);
  const lattice: Array<[number, number]> = [
    [boreX + 20, 120], [boreX + 40, 132], [boreX + 60, 126], [boreX + 80, 138],
    [boreX + 30, 146], [boreX + 55, 150], [boreX + 15, 136], [boreX + 70, 118],
    [boreX + 45, 118], [boreX + 25, 154], [boreX + 65, 144], [boreX + 85, 130],
  ];
  return (
    <div className="rounded-lg border bg-background p-3" dir="ltr">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-48 w-full" role="img" aria-label="Thermodynamic piston">
        <line x1={boreX} y1={30} x2={boreX} y2={164} className="stroke-muted-foreground" strokeWidth={4} />
        <line x1={boreX + 110} y1={30} x2={boreX + 110} y2={164} className="stroke-muted-foreground" strokeWidth={4} />
        <line x1={boreX} y1={164} x2={boreX + 110} y2={164} className="stroke-muted-foreground" strokeWidth={4} />
        <rect x={0} y={166} width={width} height={14} className="fill-red-400/40" />
        <rect x={boreX + 6} y={pistonY} width={98} height={16} rx={2} className="fill-muted-foreground/80" />
        <rect x={boreX + 50} y={Math.max(8, pistonY - 30)} width={10} height={30} className="fill-muted-foreground/60" />
        {lattice.map(([x, y], i) => (
          <circle key={i} cx={x} cy={Math.min(y - 4, pistonY + 6)} r={3} className="fill-amber-500/80" />
        ))}
        <text x={boreX + 128} y={pistonY + 12} fontSize={11} className="fill-muted-foreground">stroke {stroke.toFixed(1)} mm</text>
        <text x={16} y={30} fontSize={11} className="fill-red-600">Q in</text>
        <text x={16} y={46} fontSize={10} className="fill-muted-foreground">W share {workShare}%</text>
      </svg>
    </div>
  );
}

export const MECHANICAL_VIZ: Readonly<Record<string, (props: { result: SimRunResult }) => React.ReactNode>> = {
  "gear-ratio": GearViz,
  "torque": TorqueViz,
  "piston": PistonViz,
};
