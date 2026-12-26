"use client";

import * as React from "react";
import { num, series } from "@/domains/engineering/simulators/mechanical-civil";
import type { SimRunResult } from "@/domains/engineering/simulators/mechanical-civil";

/**
 * SVG visualizations for the AC electrical simulators (Wave S3-BRAVE): sine
 * wave oscilloscope, E-I transformer cross-section, and the Lissajous XY
 * display. Pure functions of the engine payload — deterministic drawings.
 */

function SineWaveViz({ result }: { result: SimRunResult }): React.ReactNode {
  const samples = series(result.data, "samples");
  const rms = num(result.data, "rms");
  const period = num(result.data, "period");
  const width = 420;
  const height = 170;
  const points = samples.length / 2;
  const toXY = (i: number): [number, number] => [
    12 + (i / Math.max(1, points - 1)) * (width - 24),
    height / 2 - ((samples[i * 2 + 1] ?? 0) / 400) * (height / 2 - 16),
  ];
  const path = Array.from({ length: points }, (_, i) => {
    const [x, y] = toXY(i);
    return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");
  const rmsY = height / 2 - (rms / 400) * (height / 2 - 16);
  return (
    <div className="rounded-lg border bg-background p-3" dir="ltr">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-48 w-full" role="img" aria-label="AC sine wave">
        <line x1={0} y1={height / 2} x2={width} y2={height / 2} className="stroke-muted-foreground" strokeWidth={1} />
        <line x1={12} y1={rmsY} x2={width - 12} y2={rmsY} className="stroke-emerald-500" strokeDasharray="5 4" />
        <line x1={12} y1={height - rmsY} x2={width - 12} y2={height - rmsY} className="stroke-emerald-500" strokeDasharray="5 4" />
        <path d={path} className="fill-none stroke-primary" strokeWidth={2.5} />
        <text x={width - 64} y={rmsY - 5} fontSize={10} className="fill-emerald-600">Vrms {rms.toFixed(0)}V</text>
        <text x={width - 74} y={height / 2 - 6} fontSize={10} className="fill-muted-foreground">T = {period.toFixed(1)} ms</text>
      </svg>
    </div>
  );
}

function TransformerViz({ result }: { result: SimRunResult }): React.ReactNode {
  const ratio = num(result.data, "ratio");
  const vs = num(result.data, "vs");
  const ip = num(result.data, "ip");
  const width = 420;
  const height = 180;
  const cx = width / 2;
  const cy = height / 2;
  const coils = Array.from({ length: 6 }, (_, i) => i);
  return (
    <div className="rounded-lg border bg-background p-3" dir="ltr">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-48 w-full" role="img" aria-label="E-I core transformer">
        <rect x={cx - 60} y={cy - 62} width={120} height={124} rx={4} className="fill-muted/70 stroke-muted-foreground" strokeWidth={2} />
        <rect x={cx - 26} y={cy - 34} width={52} height={68} className="fill-background stroke-muted-foreground/60" />
        {coils.map((i) => (
          <ellipse key={`p${i}`} cx={cx - 44} cy={cy - 48 + i * 19} rx={17} ry={7} className="fill-none stroke-amber-600" strokeWidth={2.5} />
        ))}
        {coils.map((i) => (
          <ellipse key={`s${i}`} cx={cx + 44} cy={cy - 48 + i * 19} rx={17} ry={7} className="fill-none stroke-sky-600" strokeWidth={2.5} />
        ))}
        <text x={cx - 44} y={cy + 62} fontSize={10} textAnchor="middle" className="fill-amber-700">Np</text>
        <text x={cx + 44} y={cy + 62} fontSize={10} textAnchor="middle" className="fill-sky-700">Ns</text>
        <line x1={cx - 44} y1={cy - 70} x2={cx + 44} y2={cy - 70} className="stroke-red-400" strokeDasharray="4 3" />
        <text x={cx} y={cy - 76} fontSize={10} textAnchor="middle" className="fill-muted-foreground">shared core flux</text>
        <text x={16} y={20} fontSize={11} className="fill-foreground">a = {ratio.toFixed(2)}</text>
        <text x={16} y={36} fontSize={11} className="fill-sky-700">Vs = {vs.toFixed(0)} V</text>
        <text x={width - 16} y={20} fontSize={11} textAnchor="end" className="fill-amber-700">Ip = {ip.toFixed(2)} A</text>
      </svg>
    </div>
  );
}

function LissajousViz({ result }: { result: SimRunResult }): React.ReactNode {
  const flat = series(result.data, "curve");
  const pairs: readonly (readonly number[])[] = Array.from({ length: flat.length / 2 }, (_, i) => [flat[i * 2] ?? 0, flat[i * 2 + 1] ?? 0]);
  const closed = num(result.data, "closed");
  const freqA = num(result.data, "freqA");
  const freqB = num(result.data, "freqB");
  const width = 420;
  const height = 220;
  const cx = width / 2;
  const cy = height / 2;
  const scale = 82;
  const path = pairs.map(([x, y], i) => `${i === 0 ? "M" : "L"} ${(cx + x * scale).toFixed(1)} ${(cy - y * scale).toFixed(1)}`).join(" ");
  return (
    <div className="rounded-lg border bg-background p-3" dir="ltr">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-56 w-full" role="img" aria-label="Lissajous figure">
        <line x1={0} y1={cy} x2={width} y2={cy} className="stroke-muted-foreground/50" strokeWidth={1} />
        <line x1={cx} y1={0} x2={cx} y2={height} className="stroke-muted-foreground/50" strokeWidth={1} />
        <path d={path} className="fill-none stroke-primary" strokeWidth={2} />
        <text x={16} y={20} fontSize={11} className="fill-foreground">a:b = {freqA}:{freqB}</text>
        <text x={width - 16} y={20} fontSize={11} textAnchor="end" className={closed ? "fill-emerald-600" : "fill-amber-600"}>
          {closed ? "Closed (gcd = 1)" : "Open / precessing"}
        </text>
      </svg>
    </div>
  );
}

export const AC_VIZ: Readonly<Record<string, (props: { result: SimRunResult }) => React.ReactNode>> = {
  "sine-wave": SineWaveViz,
  "transformer": TransformerViz,
  "lissajous": LissajousViz,
};
