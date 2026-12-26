"use client";

import * as React from "react";
import { num, series } from "@/domains/engineering/simulators/mechanical-civil";
import type { SimRunResult } from "@/domains/engineering/simulators/mechanical-civil";

/**
 * SVG visualizations for the structural & materials simulators (Wave
 * S3-BRAVE): beam deflection, stress–strain curve, compression test and
 * concrete mix proportions. All drawings are pure functions of the engine
 * payload — no randomness, no charts library.
 */

function BeamViz({ result }: { result: SimRunResult }): React.ReactNode {
  const curve = series(result.data, "deflection");
  const maxAbs = Math.max(1e-9, ...curve.map((v) => Math.abs(v)));
  const width = 420;
  const height = 150;
  const baseline = 40;
  const scale = 90 / maxAbs;
  const step = width / Math.max(1, curve.length - 1);
  const down = [...curve];
  const up = [...curve].reverse();
  const path =
    down.map((v, i) => `${i === 0 ? "M" : "L"} ${(i * step).toFixed(1)} ${(baseline + v * scale).toFixed(1)}`).join(" ") +
    " " +
    up.map((v, i) => `L ${(width - i * step).toFixed(1)} ${(baseline + v * scale).toFixed(1)}`).join(" ") +
    " Z";
  return (
    <div className="rounded-lg border bg-background p-3" dir="ltr">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-40 w-full" role="img" aria-label="Beam deflection curve">
        <rect x={0} y={baseline - 8} width={width} height={6} rx={3} className="fill-muted-foreground/40" />
        <path d={path} className="fill-primary/15 stroke-primary" strokeWidth={2} />
        <polygon points={`0,${height - 10} 12,${height - 30} 24,${height - 10}`} className="fill-muted-foreground" />
        <polygon points={`${width - 24},${height - 10} ${width - 12},${height - 30} ${width},${height - 10}`} className="fill-muted-foreground" />
        <line x1={width / 2} y1={0} x2={width / 2} y2={baseline - 10} className="stroke-red-500" strokeWidth={2.5} />
        <polygon points={`${width / 2 - 7},${baseline - 10} ${width / 2 + 7},${baseline - 10} ${width / 2},${baseline}`} className="fill-red-500" />
        <text x={width / 2 + 10} y={16} fontSize={11} className="fill-red-600">P</text>
        <text x={width / 2} y={baseline + 46} fontSize={11} textAnchor="middle" className="fill-primary">δmax</text>
      </svg>
    </div>
  );
}

function StressStrainViz({ result }: { result: SimRunResult }): React.ReactNode {
  const strain = series(result.data, "strain");
  const stress = series(result.data, "stress");
  const maxStrain = Math.max(1e-9, ...strain);
  const maxStress = Math.max(1e-9, ...stress);
  const width = 420;
  const height = 180;
  const toXY = (i: number): [number, number] => [
    34 + (strain[i] / maxStrain) * (width - 48),
    height - 24 - (stress[i] / maxStress) * (height - 40),
  ];
  const path = strain.map((_, i) => {
    const [x, y] = toXY(i);
    return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");
  return (
    <div className="rounded-lg border bg-background p-3" dir="ltr">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-48 w-full" role="img" aria-label="Stress-strain curve">
        <line x1={34} y1={height - 24} x2={width - 14} y2={height - 24} className="stroke-muted-foreground" strokeWidth={1} />
        <line x1={34} y1={height - 24} x2={34} y2={16} className="stroke-muted-foreground" strokeWidth={1} />
        <path d={path} className="fill-none stroke-primary" strokeWidth={2.5} strokeLinejoin="round" />
        <text x={width / 2} y={height - 6} fontSize={11} textAnchor="middle" className="fill-muted-foreground">Strain ε (%)</text>
        <text x={10} y={20} fontSize={11} className="fill-muted-foreground">σ MPa</text>
        <text x={width - 90} y={44} fontSize={10} className="fill-red-500">Necking → Fracture</text>
        <text x={44} y={height - 34} fontSize={10} className="fill-emerald-600">Elastic</text>
      </svg>
    </div>
  );
}

function CompressionViz({ result }: { result: SimRunResult }): React.ReactNode {
  const ratio = Math.min(1, num(result.data, "ratio"));
  const applied = num(result.data, "applied");
  const width = 420;
  const height = 170;
  const barWidth = 40 + ratio * (width - 90);
  return (
    <div className="rounded-lg border bg-background p-3" dir="ltr">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-44 w-full" role="img" aria-label="Compression test">
        <rect x={width / 2 - 60} y={16} width={120} height={14} rx={2} className="fill-muted-foreground/70" />
        <rect x={width / 2 - 40} y={30 + (1 - ratio) * 26} width={80} height={92} rx={3}
          className={ratio >= 1 ? "fill-red-300 stroke-red-500" : ratio > 0.85 ? "fill-amber-200 stroke-amber-500" : "fill-stone-300 stroke-stone-500"}
          strokeWidth={1.5} />
        {ratio >= 1 ? (
          <g className="stroke-red-600" strokeWidth={1.5}>
            <line x1={width / 2 - 30} y1={40} x2={width / 2 - 12} y2={116} />
            <line x1={width / 2 + 5} y1={44} x2={width / 2 + 22} y2={112} />
            <line x1={width / 2 - 5} y1={90} x2={width / 2 + 10} y2={60} />
          </g>
        ) : null}
        <rect x={width / 2 - 60} y={126} width={120} height={14} rx={2} className="fill-muted-foreground/70" />
        <rect x={34} y={150} width={barWidth} height={12} rx={6}
          className={ratio >= 1 ? "fill-red-500" : ratio > 0.85 ? "fill-amber-500" : "fill-primary"} />
        <line x1={34 + width - 90} y1={148} x2={34 + width - 90} y2={164} className="stroke-red-500" strokeWidth={1.5} strokeDasharray="3 2" />
        <text x={34} y={146} fontSize={10} className="fill-muted-foreground">0 kN</text>
        <text x={width - 90} y={146} fontSize={10} textAnchor="middle" className="fill-red-500">capacity</text>
        <text x={width - 16} y={150} fontSize={10} textAnchor="end" className="fill-muted-foreground">{applied.toFixed(1)} MPa</text>
      </svg>
    </div>
  );
}

function ConcreteMixViz({ result }: { result: SimRunResult }): React.ReactNode {
  const waterPct = num(result.data, "waterPct");
  const cementPct = num(result.data, "cementPct");
  const aggregatePct = num(result.data, "aggregatePct");
  const strength = num(result.data, "strength");
  const width = 420;
  const height = 130;
  const seg = (pct: number) => (pct / 100) * (width - 40);
  return (
    <div className="rounded-lg border bg-background p-3" dir="ltr">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-32 w-full" role="img" aria-label="Concrete mix proportions">
        <rect x={20} y={26} width={seg(aggregatePct)} height={44} className="fill-stone-500" rx={4} />
        <rect x={20 + seg(aggregatePct)} y={26} width={seg(cementPct)} height={44} className="fill-muted-foreground/80" />
        <rect x={20 + seg(aggregatePct) + seg(cementPct)} y={26} width={seg(waterPct)} height={44} className="fill-sky-400" rx={4} />
        <text x={20 + seg(aggregatePct) / 2} y={52} fontSize={11} textAnchor="middle" className="fill-white">Aggregate {aggregatePct}%</text>
        <text x={20 + seg(aggregatePct) + seg(cementPct) / 2} y={52} fontSize={11} textAnchor="middle" className="fill-white">Cement {cementPct}%</text>
        <text x={20 + seg(aggregatePct) + seg(cementPct) + seg(waterPct) / 2} y={52} fontSize={11} textAnchor="middle" className="fill-white">Water {waterPct}%</text>
        <rect x={20} y={92} width={(width - 40) * Math.min(1, strength / 50)} height={14} rx={7}
          className={strength >= 35 ? "fill-emerald-500" : strength >= 25 ? "fill-amber-500" : "fill-red-500"} />
        <text x={20} y={124} fontSize={11} className="fill-muted-foreground">Target strength ladder (MPa)</text>
      </svg>
    </div>
  );
}

export const STRUCTURAL_VIZ: Readonly<Record<string, (props: { result: SimRunResult }) => React.ReactNode>> = {
  "beam-deflection": BeamViz,
  "stress-strain": StressStrainViz,
  "compression-test": CompressionViz,
  "concrete-mix": ConcreteMixViz,
};
