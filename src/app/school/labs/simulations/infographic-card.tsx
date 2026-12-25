"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Infographic } from "@/domains/school/simulations/types";

/**
 * Infographic renderer (Wave SCHOOL-SIMS-ARMY): draws the four ported chart
 * models — comparison bars, process steps, circle segments and timeline — as
 * pure SVG/CSS cards with Arabic-first labels.
 */

function ComparisonBody({ info }: { info: Infographic }) {
  const items = info.comparison?.items ?? [];
  const maxValue = Math.max(1, ...items.flatMap((item) => [item.value1, item.value2]));
  return (
    <div className="space-y-3">
      <div className="flex gap-3 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1"><span className="h-2 w-3 rounded-sm bg-primary" aria-hidden="true" />{items[0]?.label1}</span>
        <span className="flex items-center gap-1"><span className="h-2 w-3 rounded-sm bg-primary/40" aria-hidden="true" />{items[0]?.label2}</span>
      </div>
      {items.map((item) => (
        <div key={item.labelAr} className="space-y-1">
          <p className="text-xs font-medium">{item.labelAr}</p>
          {[
            { value: item.value1, opacity: "bg-primary" },
            { value: item.value2, opacity: "bg-primary/40" },
          ].map((bar, index) => (
            <div key={index} className="flex items-center gap-2">
              <div className="h-3 flex-1 rounded-sm bg-muted">
                <div className={`h-3 rounded-sm ${bar.opacity}`} style={{ width: `${(bar.value / maxValue) * 100}%` }} />
              </div>
              <span className="w-14 text-left font-mono text-[11px] tabular-nums" dir="ltr">{bar.value}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function ProcessBody({ info }: { info: Infographic }) {
  return (
    <ol className="space-y-3">
      {(info.process?.steps ?? []).map((step) => (
        <li key={step.step} className="flex gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
            {step.step}
          </span>
          <div>
            <p className="text-sm font-bold">{step.titleAr}</p>
            <p className="text-xs leading-6 text-muted-foreground">{step.descriptionAr}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function CircleBody({ info }: { info: Infographic }) {
  const segments = React.useMemo(() => info.circle?.segments ?? [], [info]);
  const radius = 34;
  const arcs = React.useMemo(() => {
    const total = Math.max(1, segments.reduce((sum, segment) => sum + segment.value, 0));
    const dashes = segments.map((segment) => (segment.value / total) * (2 * Math.PI * radius));
    // Functional prefix sums — the compiler forbids let-reassignment in render.
    return segments.map((segment, index) => ({
      segment,
      dash: dashes[index] ?? 0,
      offset: dashes.slice(0, index).reduce((sum, value) => sum + value, 0),
    }));
  }, [segments]);
  return (
    <div className="flex items-center gap-4">
      <svg viewBox="0 0 90 90" className="h-24 w-24 shrink-0" role="img" aria-label="مخطط دائري">
        {arcs.map(({ segment, dash, offset }) => (
          <circle
            key={segment.labelAr}
            cx={45}
            cy={45}
            r={radius}
            fill="none"
            stroke={segment.color}
            strokeWidth={11}
            strokeDasharray={`${dash} ${2 * Math.PI * radius - dash}`}
            strokeDashoffset={-offset}
            transform="rotate(-90 45 45)"
          />
        ))}
      </svg>
      <ul className="space-y-1.5">
        {segments.map((segment) => (
          <li key={segment.labelAr} className="flex items-start gap-2 text-xs">
            <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: segment.color }} aria-hidden="true" />
            <span>
              <span className="font-medium">{segment.labelAr}</span>
              {segment.descriptionAr ? <span className="text-muted-foreground"> — {segment.descriptionAr}</span> : null}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TimelineBody({ info }: { info: Infographic }) {
  return (
    <ol className="relative space-y-4 border-e-2 border-primary/20 pe-4 ps-0">
      {(info.timeline?.events ?? []).map((event) => (
        <li key={event.yearAr} className="relative">
          <span className="absolute -end-[25px] top-1.5 h-3 w-3 rounded-full border-2 border-primary bg-white" aria-hidden="true" />
          <Badge variant="secondary" dir="ltr" className="font-mono">{event.yearAr}</Badge>
          <p className="mt-1 text-sm font-bold">{event.titleAr}</p>
          <p className="text-xs leading-6 text-muted-foreground">{event.descriptionAr}</p>
        </li>
      ))}
    </ol>
  );
}

export function InfographicCard({ info }: { info: Infographic }) {
  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-sm">{info.titleAr}</CardTitle>
          <Badge variant="outline" className="text-[10px]">إنفوجرافيك</Badge>
        </div>
      </CardHeader>
      <CardContent>
        {info.kind === "comparison" ? <ComparisonBody info={info} /> : null}
        {info.kind === "process" ? <ProcessBody info={info} /> : null}
        {info.kind === "circle" ? <CircleBody info={info} /> : null}
        {info.kind === "timeline" ? <TimelineBody info={info} /> : null}
      </CardContent>
    </Card>
  );
}
