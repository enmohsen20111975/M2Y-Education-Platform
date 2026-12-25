"use client";

import { ChangeEvent, useId, useState } from "react";
import Link from "next/link";
import { ArrowRight, Download, FileUp, Eraser, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { StatusBanner } from "@/components/shared/status-banner";
import { useLocale } from "@/components/shared/shell/locale-provider";
import {
  CsvParseError,
  parseCsv,
  summarizeDataset,
  type DatasetSummary,
} from "@/domains/free-tools/data-analyzer";
import { AnalyzerHistogram } from "./analyzer-histogram";
import { AnalyzerStats } from "./analyzer-stats";
import { ConversionCta } from "../conversion-cta";

/**
 * Free CSV Data Analyzer view (Wave W7): upload/paste/sample → canonical
 * `parseCsv` + `summarizeDataset` engine, preview via shared DataTable, JSON
 * export, then the shared Conversion CTA. 100% in-browser — no uploads, no
 * fake data (Constitution §11.6: explicit states only).
 */

const PREVIEW_ROWS = 8;

/** Sample dataset: pump reliability monitoring log (realistic, labeled). */
const SAMPLE_CSV = [
  "pump_id,running_hours,failures_12m,vibration_mm_s,temp_c,flow_m3h",
  "P-101,18200,3,4.8,68,120",
  "P-102,9450,1,2.1,54,135",
  "P-103,22700,5,6.9,74,98",
  "P-104,4300,0,1.4,49,142",
  "P-105,15600,2,3.3,61,128",
  "P-106,20100,4,5.7,71,110",
  "P-107,6800,1,2.5,56,138",
  "P-108,17550,3,4.2,66,124",
  "P-109,28900,6,7.8,79,90",
  "P-110,11200,2,2.9,58,132",
].join("\n");

interface AnalyzerResult {
  dataset: ReturnType<typeof parseCsv>;
  summary: DatasetSummary;
}

type CsvDatasetLike = ReturnType<typeof parseCsv>;

function cellText(dataset: CsvDatasetLike, rowIndex: number, columnIndex: number): string {
  const cell = dataset.rows[rowIndex]?.cells[columnIndex];
  if (!cell || cell.kind === "empty") return "";
  return String(cell.value);
}

export function DataAnalyzerView() {
  const { copy } = useLocale();
  const c = copy.freeTools.analyzer;
  const inputId = useId();
  const [fileName, setFileName] = useState<string | null>(null);
  const [rawText, setRawText] = useState("");
  const [result, setResult] = useState<AnalyzerResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [analyzed, setAnalyzed] = useState(false);

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    file
      .text()
      .then((text) => {
        setFileName(file.name);
        setRawText(text);
        setResult(null);
        setAnalyzed(false);
        setError(null);
      })
      .catch(() => {
        setError(copy.common.networkError);
      });
  }

  function handleAnalyze() {
    if (rawText.trim().length === 0) {
      setError(c.invalidCsv);
      return;
    }
    try {
      const dataset = parseCsv(rawText);
      setResult({ dataset, summary: summarizeDataset(dataset) });
      setAnalyzed(true);
      setError(null);
    } catch (caught) {
      setResult(null);
      setAnalyzed(false);
      const code = caught instanceof CsvParseError ? ` (${caught.code})` : "";
      setError(`${c.invalidCsv}${code}`);
    }
  }

  function handleClear() {
    setRawText("");
    setFileName(null);
    setResult(null);
    setAnalyzed(false);
    setError(null);
    const element = document.getElementById(inputId) as HTMLInputElement | null;
    if (element) element.value = "";
  }

  function handleExportJson() {
    if (!result) return;
    const payload = {
      rowCount: result.summary.rowCount,
      columns: result.summary.columns,
      correlations: result.summary.correlations,
      dataset: {
        headers: result.dataset.headers,
        rowCount: result.dataset.rowCount,
        delimiter: result.dataset.delimiter,
        warnings: result.dataset.warnings,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "m2y-data-analyzer-results.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  const previewColumns: Array<DataTableColumn<Record<string, string>>> = (
    result?.dataset.headers ?? []
  ).map((header, index) => ({
    key: `col-${index}`,
    header,
    render: (row) => <span dir="ltr">{row[header] ?? ""}</span>,
  }));

  const previewRows: Array<Record<string, string>> = result
    ? Array.from({ length: Math.min(PREVIEW_ROWS, result.dataset.rowCount) }, (_, rowIndex) => {
        const row: Record<string, string> = {};
        result.dataset.headers.forEach((header, columnIndex) => {
          row[header] = cellText(result.dataset, rowIndex, columnIndex);
        });
        return row;
      })
    : [];

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <Button asChild variant="ghost" size="sm" className="-ms-2">
          <Link href="/free-tools">
            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            {copy.freeTools.backToHub}
          </Link>
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">{c.title}</h1>
        <p className="text-sm text-muted-foreground">{c.subtitle}</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{c.uploadLabel}</CardTitle>
          <CardDescription>{c.uploadHint}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor={inputId}>{c.uploadLabel}</Label>
              <Input
                id={inputId}
                type="file"
                accept=".csv,text/csv,text/plain"
                onChange={handleFile}
                aria-describedby={`${inputId}-hint`}
              />
              <p id={`${inputId}-hint`} className="text-xs text-muted-foreground" dir="ltr">
                {fileName ?? c.uploadHint}
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="csv-paste">{c.pasteLabel}</Label>
              <textarea
                id="csv-paste"
                value={rawText}
                onChange={(event) => setRawText(event.target.value)}
                placeholder={c.pastePlaceholder}
                rows={5}
                dir="ltr"
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-xs shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleAnalyze} disabled={rawText.trim().length === 0}>
              <FileUp className="h-4 w-4" aria-hidden="true" />
              {c.analyze}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setRawText(SAMPLE_CSV);
                setFileName(null);
                setResult(null);
                setAnalyzed(false);
                setError(null);
              }}
            >
              <FlaskConical className="h-4 w-4" aria-hidden="true" />
              {c.loadSample}
            </Button>
            <Button variant="ghost" onClick={handleClear} disabled={rawText.length === 0 && !result}>
              <Eraser className="h-4 w-4" aria-hidden="true" />
              {c.clear}
            </Button>
          </div>
        </CardContent>
      </Card>

      {error ? <StatusBanner state="error" message={error} /> : null}
      {analyzed && result ? <StatusBanner state="success" title={c.analyzed} /> : null}

      {result ? (
        <>
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle className="text-lg">{c.previewTitle}</CardTitle>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">{`${c.rows}: ${result.summary.rowCount}`}</Badge>
                <Badge variant="outline">{`${c.columns}: ${result.summary.columns.length}`}</Badge>
                <Badge variant="outline" dir="ltr">
                  {`${c.delimiter}: ${result.dataset.delimiter}`}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {result.dataset.warnings.length > 0 ? (
                <StatusBanner
                  state="empty"
                  title={c.warnings}
                  message={result.dataset.warnings.join(" · ")}
                />
              ) : null}
              <div className="max-h-96 overflow-y-auto rounded-xl">
                <DataTable
                  columns={previewColumns}
                  rows={previewRows}
                  keyOf={(row, index) => `row-${index}`}
                  emptyTitle={copy.common.empty}
                />
              </div>
            </CardContent>
          </Card>

          <AnalyzerStats columns={result.summary.columns} correlations={result.summary.correlations} />

          <AnalyzerHistogram dataset={result.dataset} />

          <div className="flex justify-end">
            <Button variant="secondary" onClick={handleExportJson}>
              <Download className="h-4 w-4" aria-hidden="true" />
              {c.exportJson}
            </Button>
          </div>
        </>
      ) : null}

      <ConversionCta />
    </div>
  );
}
