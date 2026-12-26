"use client";

import * as React from "react";
import Link from "next/link";
import { FileJson, FileSpreadsheet, Save, Sigma } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBanner } from "@/components/shared/status-banner";
import { CalculatorForm } from "@/components/shared/calculator/calculator-form";
import { CalculatorResults } from "@/components/shared/calculator/calculator-results";
import {
  defaultCalculatorValues,
  validateCalculatorInput,
  type CalculatorResult,
  type CalculatorValues,
} from "@/lib/calculator-helpers";
import { HttpApiError, apiErrorMessage, postJson } from "@/lib/http-client";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { SLUG_COPY } from "./copy";
import { EngineeringGuidePanel } from "./engineering-guide-panel";
import { FieldArticleSection } from "./field-article-section";
import { RunHistory } from "./run-history";
import { ReportExportButton } from "./report-export-button";
import {
  adaptRunOutputs,
  adaptToolFields,
  buildRunExport,
  runExportToCsv,
  type ToolMeta,
  type ToolRunResponse,
} from "../engineering-ui-helpers";

const RUN_ENDPOINT = (slug: string) => `/api/v1/engineering/tools/${slug}/run`;

type SaveState = "idle" | "saving" | "saved" | "unauthenticated" | "error";

/** Triggers a client-side file download for the built export artifact. */
function downloadFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

/**
 * Dedicated calculator workspace (Wave W5 UI): schema-driven form adapted
 * from the canonical registry metadata, execution through the W5 run API,
 * save-with-login-prompt, JSON/CSV export and textbook reference examples.
 * No calculation happens in the browser — zero duplicated solver logic.
 */
export function CalculatorToolView({ tool }: { tool: ToolMeta }) {
  const { locale } = useLocale();
  const t = SLUG_COPY[locale];
  const fields = React.useMemo(() => adaptToolFields(tool), [tool]);
  const [values, setValues] = React.useState<CalculatorValues>(() => defaultCalculatorValues(fields));
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});
  const [running, setRunning] = React.useState(false);
  const [runError, setRunError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<CalculatorResult | null>(null);
  const [lastInputs, setLastInputs] = React.useState<Record<string, number> | null>(null);
  const [saveState, setSaveState] = React.useState<SaveState>("idle");

  function handleChange(key: string, value: string | number) {
    setValues((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => {
      if (!(key in current)) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function applyReferenceExample(inputs: Record<string, number>) {
    setValues((current) => ({ ...current, ...inputs }));
    setFieldErrors({});
    setRunError(null);
    setResult(null);
    setSaveState("idle");
  }

  async function executeRun(save: boolean): Promise<ToolRunResponse> {
    const validation = validateCalculatorInput(fields, values);
    setFieldErrors(validation.errors);
    if (!validation.isValid) {
      setResult(null);
      throw new Error(t.validationFailed);
    }
    const numericInputs: Record<string, number> = {};
    for (const [key, value] of Object.entries(validation.parsed)) {
      if (typeof value === "number") numericInputs[key] = value;
    }
    return postJson<ToolRunResponse>(RUN_ENDPOINT(tool.slug), {
      inputs: numericInputs,
      ...(save ? { save: true } : {}),
    });
  }

  async function handleRun() {
    setRunning(true);
    setRunError(null);
    setSaveState("idle");
    try {
      const payload = await executeRun(false);
      setResult(adaptRunOutputs(tool, payload.run.outputs));
      setLastInputs(payload.run.inputs);
    } catch (caught) {
      setResult(null);
      setRunError(apiErrorMessage(caught, t.runFailed));
    } finally {
      setRunning(false);
    }
  }

  async function handleSave() {
    if (!result || !lastInputs) return;
    setSaveState("saving");
    try {
      await executeRun(true);
      setSaveState("saved");
    } catch (caught) {
      if (caught instanceof HttpApiError && caught.status === 401) {
        setSaveState("unauthenticated");
        return;
      }
      setSaveState("error");
    }
  }

  function handleExport(kind: "json" | "csv") {
    if (!result || !lastInputs) return;
    if (kind === "json") {
      downloadFile(
        `${tool.slug}-run.json`,
        JSON.stringify(buildRunExport(tool, lastInputs, result.values), null, 2),
        "application/json",
      );
      return;
    }
    downloadFile(`${tool.slug}-run.csv`, runExportToCsv(tool, lastInputs, result.values), "text/csv");
  }

  const hasResult = result !== null && lastInputs !== null;
  const toolName = locale === "ar" ? tool.nameAr : tool.nameEn;
  const toolNameAlt = locale === "ar" ? tool.nameEn : tool.nameAr;

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{tool.discipline}</Badge>
          <Badge variant="outline">{tool.referenceExamples.length} {t.referenceExamplesBadge}</Badge>
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{toolName}</h1>
        <p className="text-sm text-muted-foreground" dir="ltr">
          {toolNameAlt}
        </p>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">{tool.descriptionAr}</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t.inputsTitle}</CardTitle>
            <CardDescription>{t.inputsHint}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <CalculatorForm fields={fields} values={values} errors={fieldErrors} onChange={handleChange} />
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" onClick={() => void handleRun()} disabled={running}>
                <Sigma className="h-4 w-4" aria-hidden="true" />
                {running ? t.running : t.runCta}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => void handleSave()}
                disabled={running || !hasResult || saveState === "saving"}
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                {saveState === "saving" ? t.saving : t.saveCta}
              </Button>
              <Button type="button" variant="outline" onClick={() => handleExport("json")} disabled={!hasResult}>
                <FileJson className="h-4 w-4" aria-hidden="true" />
                JSON
              </Button>
              <Button type="button" variant="outline" onClick={() => handleExport("csv")} disabled={!hasResult}>
                <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                CSV
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {runError ? <StatusBanner state="error" message={runError} /> : null}
          {saveState === "saved" ? (
            <StatusBanner state="success" title={t.savedTitle} message={t.savedMessage} />
          ) : null}
          {saveState === "unauthenticated" ? (
            <StatusBanner
              state="unauthenticated"
              action={
                <Button asChild size="sm">
                  <Link href="/login">{t.loginCta}</Link>
                </Button>
              }
            />
          ) : null}
          {saveState === "error" ? (
            <StatusBanner state="error" message={t.saveFailed} />
          ) : null}
          {hasResult && result ? (
            <>
              <CalculatorResults result={result} />
              <ReportExportButton tool={tool} inputs={lastInputs} result={result} />
            </>
          ) : (
            <StatusBanner
              state="empty"
              message={t.emptyResultMessage}
            />
          )}
        </div>
      </div>

      <EngineeringGuidePanel slug={tool.slug} />

      <FieldArticleSection slug={tool.slug} />

      {tool.equations.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t.equationsTitle}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {tool.equations.map((equation) => (
              <div key={equation.id} className="rounded-lg border border-border px-3 py-2">
                <code className="block font-mono text-sm" dir="ltr">
                  {equation.latex}
                </code>
                {equation.descriptionAr ? (
                  <p className="mt-1 text-xs text-muted-foreground">{equation.descriptionAr}</p>
                ) : null}
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {tool.referenceExamples.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t.examplesTitle}</CardTitle>
            <CardDescription>{t.examplesHint}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {tool.referenceExamples.map((example) => (
              <button
                key={example.titleAr}
                type="button"
                onClick={() => applyReferenceExample(example.inputs)}
                className="rounded-lg border border-border p-3 text-start transition-colors hover:bg-accent"
              >
                <p className="text-sm font-medium">{example.titleAr}</p>
                <p className="mt-1 text-xs text-muted-foreground">{example.source}</p>
              </button>
            ))}
          </CardContent>
        </Card>
      ) : null}

      <RunHistory slug={tool.slug} inputFields={tool.inputFields} outputFields={tool.outputFields} />
    </div>
  );
}
