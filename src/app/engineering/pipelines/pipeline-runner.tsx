"use client";

import * as React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  runPipeline,
  type PipelineInputBundle,
  type PipelineInputValue,
} from "@/domains/engineering/pipelines";
import type { EngineeringPipeline, PipelineInputField, StepRunResult } from "@/domains/engineering/pipelines/types";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { PIPELINES_COPY } from "./copy";

const STATUS_STYLES: Record<string, string> = {
  pass: "border-emerald-500/50 bg-emerald-500/10 text-emerald-700",
  warn: "border-amber-500/50 bg-amber-500/10 text-amber-700",
  fail: "border-red-500/50 bg-red-500/10 text-red-700",
};

function StepCard({ result }: { result: StepRunResult }) {
  const { locale } = useLocale();
  const t = PIPELINES_COPY[locale].runner;
  return (
    <Card className={STATUS_STYLES[result.status]}>
      <CardHeader className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{t.stepBadge(result.stepNumber)}</Badge>
          <Badge className={STATUS_STYLES[result.status]}>{t.statusLabels[result.status]}</Badge>
          <span className="text-xs text-muted-foreground" dir="ltr">
            {result.standardRef}
          </span>
        </div>
        <CardTitle className="text-base leading-snug">{locale === "ar" ? result.nameAr : result.nameEn}</CardTitle>
        <CardDescription dir="ltr" className="text-xs">
          {locale === "ar" ? result.nameEn : result.nameAr}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <dl className="grid gap-2 sm:grid-cols-2">
          {Object.entries(result.outputs).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between gap-2 rounded-md border bg-background/60 px-3 py-2">
              <dt className="text-xs text-muted-foreground" dir="ltr">
                {key}
              </dt>
              <dd className="font-mono text-sm font-semibold" dir="ltr">
                {typeof value === "boolean" ? (value ? "✓" : "✗") : String(value)}
              </dd>
            </div>
          ))}
        </dl>
        {result.checks.length > 0 ? (
          <ul className="space-y-2">
            {result.checks.map((check) => (
              <li key={check.key} className="flex items-start gap-2 rounded-md border bg-background/60 px-3 py-2">
                {check.status === "fail" ? (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                )}
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">{check.labelAr}</p>
                  <p className="text-xs leading-6 text-muted-foreground">{check.detailAr}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </CardContent>
    </Card>
  );
}

function InputField({
  field,
  value,
  autoFed,
  onChange,
}: {
  field: PipelineInputField;
  value: PipelineInputValue | undefined;
  autoFed?: number;
  onChange: (value: PipelineInputValue) => void;
}) {
  const { locale } = useLocale();
  const t = PIPELINES_COPY[locale].runner;
  const id = `pipe-${field.name}`;
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="flex items-center gap-2 text-sm">
        {locale === "ar" ? field.labelAr : field.labelEn}
        <span className="text-xs text-muted-foreground" dir="ltr">
          {field.unit}
        </span>
        {autoFed ? <Badge variant="secondary">{t.autoFedBadge(autoFed)}</Badge> : null}
      </Label>
      {field.type === "select" ? (
        <select
          id={id}
          className="h-9 w-full rounded-md border bg-background px-3 text-sm"
          value={String(value ?? "")}
          onChange={(event) => onChange(event.target.value)}
        >
          {field.options?.map((option) => (
            <option key={String(option.value)} value={String(option.value)}>
              {locale === "ar" ? option.labelAr : option.label}
            </option>
          ))}
        </select>
      ) : (
        <Input
          id={id}
          type="number"
          dir="ltr"
          min={field.min}
          max={field.max}
          value={value === undefined ? "" : String(value)}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      <p className="text-xs leading-5 text-muted-foreground">{field.helpAr}</p>
    </div>
  );
}

/**
 * Interactive step-by-step pipeline runner: fill step 1, run, and the declared
 * outputs auto-feed the next step's inputs (with a manual override option).
 */
export function PipelineRunner({ pipeline }: { pipeline: EngineeringPipeline }) {
  const { locale } = useLocale();
  const t = PIPELINES_COPY[locale].runner;
  const [overrides, setOverrides] = React.useState<PipelineInputBundle>({});

  // The runner is pure: any override change deterministically re-runs the chain.
  const result = React.useMemo(() => runPipeline(pipeline, overrides), [pipeline, overrides]);

  const firstStep = pipeline.steps[0];
  const manualFields = React.useMemo(() => {
    if (!firstStep) return [];
    return firstStep.inputs;
  }, [firstStep]);

  const setValue = (name: string, value: PipelineInputValue) => {
    setOverrides((previous) => ({ ...previous, [name]: value }));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="space-y-2">
          <CardTitle className="flex items-center gap-2 text-xl">
            <span aria-hidden="true">{pipeline.icon}</span> {locale === "ar" ? pipeline.nameAr : pipeline.nameEn}
            <Badge variant={result.status === "pass" ? "default" : "secondary"}
              className={result.status === "fail" ? "bg-red-100 text-red-800" : result.status === "warn" ? "bg-amber-100 text-amber-800" : ""}>
              {t.overallStatus(t.statusLabels[result.status])}
            </Badge>
          </CardTitle>
          <CardDescription className="leading-7">{pipeline.descriptionAr}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">{t.timeHint(pipeline.estimatedTimeAr, pipeline.steps.length)}</p>
          {firstStep ? (
            <div className="grid gap-4 rounded-lg border p-4 sm:grid-cols-2">
              <p className="text-sm font-semibold sm:col-span-2">
                {t.stepInputsHeading(1, locale === "ar" ? firstStep.nameAr : firstStep.nameEn)}
                <span className="ms-2 text-xs text-muted-foreground" dir="ltr">
                  {firstStep.standardRef}
                </span>
              </p>
              {manualFields.map((field) => (
                <InputField
                  key={field.name}
                  field={field}
                  value={overrides[field.name] ?? (field.default as PipelineInputValue | undefined)}
                  onChange={(value) => setValue(field.name, value)}
                />
              ))}
            </div>
          ) : null}
        </CardContent>
      </Card>

      <ol className="space-y-4" aria-label={t.stepsListAriaLabel}>
        {result.steps.map((step) => (
          <li key={step.stepNumber} className="relative">
            <StepCard result={step} />
          </li>
        ))}
      </ol>

      {result.status === "fail" && result.steps.length === 0 ? (
        <p className="rounded-md border border-red-500/50 bg-red-500/10 p-4 text-sm text-red-700">
          {t.runFailed}
        </p>
      ) : null}
    </div>
  );
}
