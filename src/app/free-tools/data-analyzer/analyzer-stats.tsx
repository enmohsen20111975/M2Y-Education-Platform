"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { Badge } from "@/components/ui/badge";
import { useLocale } from "@/components/shared/shell/locale-provider";
import type { CorrelationResult, NumericColumnSummary } from "@/domains/free-tools/data-analyzer";

/**
 * Explicit statistics presentation for the Data Analyzer: one card per numeric
 * column (no hidden numbers) plus the Pearson correlation table. Zero fake
 * data — every value comes from the analyzed dataset.
 */

const PERCENT = (value: number | null) => (value === null ? "—" : value.toLocaleString("en-US"));

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium tabular-nums" dir="ltr">
        {value}
      </span>
    </div>
  );
}

export function AnalyzerStats({
  columns,
  correlations,
}: {
  columns: NumericColumnSummary[];
  correlations: CorrelationResult[];
}) {
  const { copy } = useLocale();
  const c = copy.freeTools.analyzer;

  const numericColumns = columns.filter((column) => column.type === "number");

  const correlationColumns: Array<DataTableColumn<CorrelationResult>> = [
    { key: "columnA", header: "A", render: (row) => <span dir="ltr">{row.columnA}</span> },
    { key: "columnB", header: "B", render: (row) => <span dir="ltr">{row.columnB}</span> },
    { key: "n", header: "n", render: (row) => <span dir="ltr">{row.n}</span> },
    {
      key: "r",
      header: "r",
      render: (row) => (
        <Badge variant={Math.abs(row.r) >= 0.7 ? "default" : "outline"} className="tabular-nums" dir="ltr">
          {row.r.toFixed(3)}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <h3 className="text-lg font-semibold">{c.statsTitle}</h3>
        {numericColumns.length === 0 ? (
          <Card>
            <CardContent className="p-4 text-sm text-muted-foreground">{c.numericOnly}</CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {numericColumns.map((column) => (
              <Card key={column.column}>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center justify-between text-base" dir="ltr">
                    <span className="truncate">{column.column}</span>
                    <Badge variant="outline">{PERCENT(column.mean)}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-1.5">
                  <StatRow label="count" value={String(column.count)} />
                  <StatRow label="missing" value={String(column.missing)} />
                  <StatRow label="min" value={PERCENT(column.min)} />
                  <StatRow label="max" value={PERCENT(column.max)} />
                  <StatRow label="mean" value={PERCENT(column.mean)} />
                  <StatRow label="median" value={PERCENT(column.median)} />
                  <StatRow label="stdDev" value={PERCENT(column.stdDev)} />
                  <StatRow label="Q1" value={PERCENT(column.q1)} />
                  <StatRow label="Q3" value={PERCENT(column.q3)} />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h3 className="text-lg font-semibold">{c.correlationsTitle}</h3>
        {correlations.length === 0 ? (
          <Card>
            <CardContent className="p-4 text-sm text-muted-foreground">{c.correlationNone}</CardContent>
          </Card>
        ) : (
          <div className="max-h-96 overflow-y-auto rounded-xl">
            <DataTable columns={correlationColumns} rows={correlations} keyOf={(row) => `${row.columnA}|${row.columnB}`} />
          </div>
        )}
      </section>
    </div>
  );
}
