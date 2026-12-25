"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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

export function ReportPreview({ doc }: { doc: ReportDoc }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">معاينة حية</CardTitle>
        <CardDescription>{doc.title} — {doc.dataset.rows.length} صف × {doc.dataset.columns.length} عمود</CardDescription>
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
                  {kpi.label} — {AGGREGATE_LABELS_AR[widget.aggregate ?? "sum"]} ({kpi.sampleSize} قيمة)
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
