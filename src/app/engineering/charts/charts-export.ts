/**
 * Client-only CSV/export helpers for the curves workbench (S3-OPERA): pure
 * serialization of engine series into RFC-4180 CSV plus blob downloads —
 * 100% in-browser, deterministic, no servers.
 */

import { type ChartEngineResult, type ChartEngineSpec } from "@/domains/engineering/charts/types";

function csvEscape(value: string): string {
  return /[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

/** Serializes every series into one CSV (x + one column per series). */
export function serializeChartCsv(engine: ChartEngineSpec, result: ChartEngineResult, locale: "ar" | "en"): string {
  const isAr = locale === "ar";
  const seriesKeys = result.series.map((entry) => entry.spec.key);
  const header = ["x", ...seriesKeys.map((key) => (isAr ? `${key}_${engine.id}` : `${engine.id}_${key}`))];
  const pointsByKey = new Map(result.series.map((entry) => [entry.spec.key, entry.points]));
  const first = result.series[0]?.points ?? [];
  const lines = [header.map(csvEscape).join(",")];
  first.forEach((point, index) => {
    const row = [
      point.x.toFixed(4),
      ...seriesKeys.map((key) => (pointsByKey.get(key)?.[index]?.y ?? NaN).toFixed(4)),
    ];
    lines.push(row.join(","));
  });
  return lines.join("\n");
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function downloadText(content: string, filename: string, mime = "text/csv;charset=utf-8"): void {
  downloadBlob(new Blob([`\ufeff${content}`], { type: mime }), filename);
}
