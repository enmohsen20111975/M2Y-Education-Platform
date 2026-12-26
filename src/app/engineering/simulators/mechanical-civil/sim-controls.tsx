"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { MathFormula } from "@/components/shared/lesson/math-text";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { RotateCcw } from "lucide-react";
import type { BilingualText, ParamSpec, SimDefinition, SimReadout, SimRunResult } from "@/domains/engineering/simulators/mechanical-civil";
import { cn } from "@/lib/utils";
import type { WorkbenchLabels } from "./labels";

/**
 * Reusable shell for every simulator panel (Wave S3-BRAVE): parameter
 * sliders, the simulator-specific SVG visualization slot, live readouts with
 * `<bdi dir="ltr">` isolation, the KaTeX governing equation, and the field
 * note. Fully bilingual — every registry text resolves through useLocale().
 */

const STATUS_CLASSES: Record<SimRunResult["status"], string> = {
  ok: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
  warning: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200 dark:border-amber-800",
  failure: "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 border-red-200 dark:border-red-800",
};

function formatValue(value: number, digits: number): string {
  return value.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function pick(text: BilingualText, locale: "ar" | "en"): string {
  return locale === "ar" ? text.ar : text.en;
}

export function StatusBadge({ status, labels }: { status: SimRunResult["status"]; labels: WorkbenchLabels }) {
  const text = status === "ok" ? labels.statusOk : status === "warning" ? labels.statusWarning : labels.statusFailure;
  return (
    <span className={cn("inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold", STATUS_CLASSES[status])}>
      {text}
    </span>
  );
}

export function ParamSlider({
  spec,
  value,
  onChange,
}: {
  spec: ParamSpec;
  value: number;
  onChange: (value: number) => void;
}) {
  const { locale } = useLocale();
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <Label className="text-xs font-semibold text-muted-foreground">{pick(spec.label, locale)}</Label>
        <bdi dir="ltr" className="font-mono text-sm font-bold tabular-nums text-foreground">
          {value} {spec.unit}
        </bdi>
      </div>
      <input
        type="range"
        min={spec.min}
        max={spec.max}
        step={spec.step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-label={`${spec.label.ar} / ${spec.label.en} — ${value} ${spec.unit}`}
        className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-muted accent-primary"
      />
      <div className="flex justify-between text-[10px] tabular-nums text-muted-foreground">
        <bdi dir="ltr">{spec.min}</bdi>
        <bdi dir="ltr">{spec.max}</bdi>
      </div>
    </div>
  );
}

export function ReadoutGrid({ readouts }: { readouts: readonly SimReadout[] }) {
  const { locale } = useLocale();
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {readouts.map((readout) => (
        <div key={readout.key} className="rounded-lg border border-border/60 bg-muted/40 p-2.5">
          <div className="text-[11px] leading-tight text-muted-foreground">{pick(readout.label, locale)}</div>
          <bdi dir="ltr" className="mt-1 block font-mono text-base font-bold tabular-nums text-primary">
            {formatValue(readout.value, readout.digits ?? 1)}
            {readout.unit ? <span className="ms-1 text-[11px] font-medium text-muted-foreground">{readout.unit}</span> : null}
          </bdi>
        </div>
      ))}
    </div>
  );
}

export function SimPanelShell({
  sim,
  values,
  result,
  labels,
  onValueChange,
  onReset,
  visualization,
}: {
  sim: SimDefinition;
  values: Record<string, number>;
  result: SimRunResult;
  labels: WorkbenchLabels;
  onValueChange: (key: string, value: number) => void;
  onReset: () => void;
  visualization: React.ReactNode;
}) {
  const { locale } = useLocale();
  return (
    <Card className="overflow-hidden">
      <CardContent className="space-y-5 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-foreground">{pick(sim.name, locale)}</h3>
            <p className="text-xs text-muted-foreground">{pick(sim.tagline, locale)}</p>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={result.status} labels={labels} />
            <Button variant="outline" size="sm" onClick={onReset} className="gap-1.5">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {labels.resetValues}
            </Button>
          </div>
        </div>

        {result.status === "failure" ? (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
            {labels.failureBanner}
          </p>
        ) : null}

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <div className="space-y-4">
            <div className="rounded-lg border bg-background p-4">
              <h4 className="mb-3 text-xs font-bold uppercase tracking-wide text-muted-foreground">{labels.paramsTitle}</h4>
              <div className="space-y-4">
                {sim.params.map((spec) => (
                  <ParamSlider key={spec.key} spec={spec} value={values[spec.key] ?? spec.default} onChange={(value) => onValueChange(spec.key, value)} />
                ))}
              </div>
            </div>
            <div className="rounded-lg border bg-background p-4">
              <h4 className="mb-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">{labels.formulaTitle}</h4>
              <MathFormula latex={sim.formulaLatex} />
            </div>
          </div>

          <div className="space-y-4">
            {visualization}
            <div className="rounded-lg border bg-background p-4">
              <h4 className="mb-3 text-xs font-bold uppercase tracking-wide text-muted-foreground">{labels.readoutsTitle}</h4>
              <ReadoutGrid readouts={result.readouts} />
            </div>
          </div>
        </div>

        <div className="rounded-lg border-s-4 border-primary bg-primary/5 p-4">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{labels.fieldNoteTitle}</Badge>
            <span className="text-xs font-bold text-foreground">{pick(sim.note.title, locale)}</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-foreground/90">{pick(sim.note.body, locale)}</p>
        </div>
      </CardContent>
    </Card>
  );
}
