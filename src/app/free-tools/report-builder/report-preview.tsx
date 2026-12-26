"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocale } from "@/components/shared/shell/locale-provider";
import {
  AGGREGATE_LABELS_AR,
  chartSvg,
  computeSeries,
  computeKpi,
  tableRows,
  type ReportDoc,
  type ReportWidgetType,
} from "@/domains/free-tools/report-builder";

/**
 * Live preview panel of the BI report builder (P2-Pro-Tools wave): renders
 * each validated widget through the pure domain engine — KPI cards, inline
 * SVG charts (escaped), data tables and findings text. Split out of the
 * builder view to keep both files within the §5 limit.
 */

const CHART_TYPES: readonly ReportWidgetType[] = ["bar", "line", "pie"];

const PREVIEW_COPY = {
  ar: {
    title: "معاينة حية",
    aggregateLabels: null,
    sampleSize: (count: number) => `${count} قيمة`,
    meta: (rows: number, columns: number) => `${rows} صف × ${columns} عمود`,
  },
  en: {
    title: "Live preview",
    aggregateLabels: { sum: "Sum", avg: "Average", min: "Min", max: "Max", count: "Count" } as Record<string, string>,
    sampleSize: (count: number) => `${count} values`,
    meta: (rows: number, columns: number) => `${rows} rows × ${columns} columns`,
  },
} as const;

export function ReportPreview({ doc }: { doc: ReportDoc }) {
  const { locale } = useLocale();
  const t = PREVIEW_COPY[locale];
  const aggregateLabel = (key: string): string =>
    t.aggregateLabels && key in t.aggregateLabels ? t.aggregateLabels[key] : AGGREGATE_LABELS_AR[key as keyof typeof AGGREGATE_LABELS_AR];
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{t.title}</CardTitle>
        <CardDescription dir="auto">{doc.title} — {t.meta(doc.dataset.rows.length, doc.dataset.columns.length)}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {doc.widgets.map((widget) => {
          if (widget.type === "kpi") {
            const kpi = computeKpi(doc.dataset, widget);
            return (
              <div key={widget.id} className="rounded-lg border p-4">
                <p className="text-3xl font-extrabold text-primary">
                  {kpi.value.toLocaleString("en-US", { maximumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-muted-foreground">
                  {kpi.label} — {aggregateLabel(widget.aggregate ?? "sum")} ({t.sampleSize(kpi.sampleSize)})
                </p>
              </div>
            );
          }
          if (CHART_TYPES.includes(widget.type)) {
            const svg = chartSvg(computeSeries(doc.dataset, widget), widget.type as "bar" | "line" | "pie", widget.title);
            return (
              <div key={widget.id} className="rounded-lg border p-4">
                <p className="mb-2 text-sm font-semibold">{widget.title}</p>
                <div dir="ltr" dangerouslySetInnerHTML={{ __html: svg }} />
              </div>
            );
          }
          if (widget.type === "table") {
            const slice = tableRows(doc.dataset);
            return (
              <div key={widget.id} className="overflow-x-auto rounded-lg border">
                <table className="w-full text-sm">
                  <thead className="bg-muted">
                    <tr>{slice.columns.map((column) => <th key={column} className="px-3 py-2">{column}</th>)}</tr>
                  </thead>
                  <tbody>
                    {slice.rows.map((row, index) => (
                      <tr key={index} className={index % 2 ? "bg-muted/40" : ""}>
                        {row.map((cell, cellIndex) => (
                          <td key={cellIndex} className="px-3 py-1.5 text-center">{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }
          return (
            <div key={widget.id} className="rounded-lg border p-4">
              <p className="mb-1 text-sm font-semibold">{widget.title}</p>
              <p className="whitespace-pre-wrap text-sm leading-7">{widget.text}</p>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
