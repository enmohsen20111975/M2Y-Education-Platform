"use client";

/**
 * CSV export for the AC/pipe lab (S3-OPERA MEGA-F): serializes engine series
 * plus the phasor/summary block into RFC-4180 CSV, downloaded via blob.
 */

import { type LabSeries } from "@/domains/engineering/simulators/ac-pipe/types";

function csvEscape(value: string): string {
  return /[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

export function serializeLabCsv(series: readonly LabSeries[], locale: "ar" | "en"): string {
  const header = ["x", ...series.map((entry) => (locale === "en" ? entry.nameEn : entry.nameAr))];
  const lines = [header.map(csvEscape).join(",")];
  const first = series[0]?.points ?? [];
  first.forEach((point, index) => {
    const row = [point.x.toFixed(5), ...series.map((entry) => (entry.points[index]?.y ?? NaN).toFixed(5))];
    lines.push(row.join(","));
  });
  return lines.join("\n");
}

export function downloadText(content: string, filename: string, mime = "text/csv;charset=utf-8"): void {
  const url = URL.createObjectURL(new Blob([`\ufeff${content}`], { type: mime }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}
