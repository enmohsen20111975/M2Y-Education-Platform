"use client";

import * as React from "react";
import { Check, Copy, Download, FileSpreadsheet, FileText, Loader2, Sparkles, Table2, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { extractTable, serializeTableCsv, serializeTableJson } from "@/domains/free-tools/pdf-tables/pdf-table-engine";
import { loadPdfTextItems } from "@/domains/free-tools/pdf-tables/pdf-text-loader";
import { buildSampleDatasheetItems } from "@/domains/free-tools/pdf-tables/sample-datasheet";
import { pdfTablesLabels } from "./pdf-tables-labels";
import { copyToClipboard, downloadText } from "./pdf-table-export";

/**
 * Browser-native PDF Table Extractor (S3-OPERA): pdf.js vector text layer →
 * coordinate row/column clustering → editable preview → CSV/TSV/JSON copy &
 * download. Zero uploads, zero OCR, zero AI — honest deterministic tooling.
 */

export function PdfTableExtractor() {
  const { locale } = useLocale();
  const labels = pdfTablesLabels(locale);
  const isAr = locale === "ar";
  const [rows, setRows] = React.useState<string[][] | null>(null);
  const [columnCount, setColumnCount] = React.useState(0);
  const [sourceName, setSourceName] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const applyTable = React.useCallback((table: { rows: string[][]; columnCount: number }, source: string) => {
    setRows(table.rows);
    setColumnCount(table.columnCount);
    setSourceName(source);
    setError(null);
  }, []);

  const handleFile = React.useCallback(
    async (file: File) => {
      setLoading(true);
      setError(null);
      try {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const items = await loadPdfTextItems(bytes);
        applyTable(extractTable(items), file.name);
      } catch {
        setError(labels.errorText);
        setRows(null);
      } finally {
        setLoading(false);
      }
    },
    [applyTable, labels.errorText],
  );

  const handleSample = React.useCallback(() => {
    applyTable(extractTable(buildSampleDatasheetItems()), isAr ? "عينة بيانات هندسية" : "Sample datasheet");
  }, [applyTable, isAr]);

  const updateCell = (rowIndex: number, columnIndex: number, value: string) => {
    setRows((prev) =>
      prev ? prev.map((row, r) => (r === rowIndex ? row.map((cell, c) => (c === columnIndex ? value : cell)) : row)) : prev,
    );
  };

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{labels.badge}</Badge>
          <Badge variant="outline">pdf.js + clustering</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{labels.title}</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">{labels.subtitle}</p>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          aria-label={labels.uploadLabel}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void handleFile(file);
            event.target.value = "";
          }}
        />
        <Button type="button" onClick={() => fileInputRef.current?.click()} disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <FileText className="h-4 w-4" aria-hidden="true" />}
          {loading ? labels.loading : labels.uploadLabel}
        </Button>
        <Button type="button" variant="secondary" onClick={handleSample} disabled={loading}>
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          {labels.sampleLabel}
        </Button>
        {rows ? (
          <Button type="button" variant="ghost" onClick={() => { setRows(null); setSourceName(null); }}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            {labels.resetLabel}
          </Button>
        ) : null}
        <span className="text-xs text-muted-foreground">{labels.uploadHint}</span>
      </div>

      {error ? (
        <p className="rounded-lg border border-red-500/40 bg-red-500/5 p-3 text-sm text-red-700" role="alert">{error}</p>
      ) : null}

      {rows ? (
        <Card>
          <CardContent className="space-y-4 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-bold text-primary">
                <Table2 className="h-4 w-4" aria-hidden="true" />
                {labels.previewTitle}
              </h2>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="tabular-nums">{rows.length} {labels.statsRows}</Badge>
                <Badge variant="secondary" className="tabular-nums">{columnCount} {labels.statsColumns}</Badge>
                <Badge variant="outline">{labels.statsSource}: {sourceName}</Badge>
              </div>
            </div>
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full min-w-[560px] text-sm">
                <tbody className="divide-y">
                  {rows.map((row, rowIndex) => (
                    <tr key={rowIndex} className={rowIndex === 0 ? "bg-muted/60" : undefined}>
                      {row.map((cell, columnIndex) => (
                        <td key={columnIndex} className="p-0 align-top">
                          <input
                            value={cell}
                            aria-label={`${labels.previewTitle} [${rowIndex + 1},${columnIndex + 1}]`}
                            onChange={(event) => updateCell(rowIndex, columnIndex, event.target.value)}
                            className="w-full min-w-[96px] bg-transparent px-3 py-2 text-xs outline-none focus:bg-primary/5"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-muted-foreground">{labels.editHint}</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Button
                type="button"
                size="sm"
                onClick={async () => {
                  const ok = await copyToClipboard(serializeTableCsv(rows, ","));
                  if (ok) {
                    setCopied(true);
                    window.setTimeout(() => setCopied(false), 1500);
                  }
                }}
              >
                {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                {copied ? labels.copied : labels.copyCsv}
              </Button>
              <Button type="button" size="sm" variant="secondary" onClick={() => downloadText(serializeTableCsv(rows, ","), "m2y-table.csv")}>
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                {labels.downloadCsv}
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => downloadText(serializeTableCsv(rows, "\t"), "m2y-table.tsv")}>
                <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                {labels.downloadTsv}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => downloadText(serializeTableJson(rows), "m2y-table.json", "application/json;charset=utf-8")}
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                {labels.downloadJson}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="flex min-h-[220px] flex-col items-center justify-center gap-3 p-6 text-center">
            <Table2 className="h-10 w-10 text-muted-foreground/60" aria-hidden="true" />
            <h2 className="text-base font-bold">{labels.emptyTitle}</h2>
            <p className="max-w-md text-sm leading-7 text-muted-foreground">{labels.emptyHint}</p>
            <Button type="button" variant="secondary" onClick={handleSample} disabled={loading}>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {labels.sampleLabel}
            </Button>
          </CardContent>
        </Card>
      )}

      <p className="rounded-lg border border-dashed p-3 text-xs leading-6 text-muted-foreground">{labels.honestyNote}</p>
    </div>
  );
}
