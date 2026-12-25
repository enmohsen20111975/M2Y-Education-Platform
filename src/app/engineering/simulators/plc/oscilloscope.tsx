"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { WaveformRecorder, WaveformSample } from "@/domains/engineering/simulators/plc";

/**
 * SVG digital waveform oscilloscope (Wave SIM-PLC-ARMY, ported from the staged
 * WaveformPlotter concept): one lane per watched signal, rolling window of the
 * last N scan samples, step-line traces and legend. Pure SVG — no canvas.
 */

const LANE_H = 34;
const MARGIN_TOP = 14;
const WIDTH = 600;
const LEFT = 132;
const RIGHT = 586;

const SIGNAL_COLORS: Record<string, string> = {
  I: "#2563eb",
  Q: "#17855c",
  M: "#7c3aed",
  T: "#d97706",
  C: "#d97706",
};

function lanePath(samples: readonly WaveformSample[], signal: string, capacity: number): string {
  const step = (RIGHT - LEFT) / Math.max(capacity - 1, 1);
  const offset = capacity - samples.length; // right-align rolling window
  const points: string[] = [];
  let previous: boolean | null = null;
  samples.forEach((sample, index) => {
    const on = sample.bits[signal] === true;
    const x = LEFT + (index + offset) * step;
    if (previous === null) {
      points.push(`M${x.toFixed(1)},${on ? 6 : LANE_H - 6}`);
    } else if (previous !== on) {
      points.push(`L${x.toFixed(1)},${previous ? 6 : LANE_H - 6}`);
      points.push(`L${x.toFixed(1)},${on ? 6 : LANE_H - 6}`);
    }
    previous = on;
  });
  const lastX = LEFT + (capacity - 1) * step;
  points.push(`L${lastX.toFixed(1)},${previous ? 6 : LANE_H - 6}`);
  return points.join(" ");
}

export function Oscilloscope({ recorder, labels }: { recorder: WaveformRecorder | null; labels: Record<string, string> }) {
  if (!recorder || recorder.signals.length === 0) return null;
  const signals = recorder.signals;
  const height = MARGIN_TOP + signals.length * (LANE_H + 10) + 8;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between gap-2 text-base">
          راسم الموجات الرقمي — آخر {recorder.capacity} مسحًا
          <Badge variant="secondary" dir="ltr" className="font-mono">
            {recorder.samples.length}/{recorder.capacity} @ 50ms
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto rounded-xl border border-border bg-white" dir="ltr">
          <svg viewBox={`0 0 ${WIDTH} ${height}`} className="block h-auto w-full min-w-[520px]" role="img" aria-label="راسم موجات بتات PLC">
            {signals.map((signal, index) => {
              const top = MARGIN_TOP + index * (LANE_H + 10);
              const color = SIGNAL_COLORS[signal.charAt(0)] ?? "#475569";
              return (
                <g key={signal} transform={`translate(0, ${top})`}>
                  <rect x={LEFT} y={0} width={RIGHT - LEFT} height={LANE_H} fill="#f8fafc" stroke="#e2e8f0" />
                  <text x={LEFT - 8} y={LANE_H / 2 + 4} fontSize={10} textAnchor="end" fill="#0f172a" fontFamily="monospace">
                    {signal}
                  </text>
                  <text x={LEFT - 8} y={LANE_H / 2 + 15} fontSize={8} textAnchor="end" fill="#64748b">
                    {labels[signal] ?? ""}
                  </text>
                  <path
                    d={lanePath(recorder.samples, signal, recorder.capacity)}
                    fill="none"
                    stroke={color}
                    strokeWidth={2}
                    strokeLinejoin="round"
                  />
                </g>
              );
            })}
          </svg>
        </div>
        <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-muted-foreground">
          {signals.map((signal) => (
            <span key={signal} className="flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: SIGNAL_COLORS[signal.charAt(0)] ?? "#475569" }}
                aria-hidden="true"
              />
              {signal} = {labels[signal] ?? signal}
            </span>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
