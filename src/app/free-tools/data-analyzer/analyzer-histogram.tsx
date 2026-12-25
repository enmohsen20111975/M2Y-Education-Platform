"use client";

import { useMemo, useState } from "react";
import { BarChart3 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import type { CsvDataset } from "@/domains/free-tools/data-analyzer/csv-parser";
import {
  computeHistogram,
  numericValuesOfColumn,
  type HistogramBin,
} from "@/domains/free-tools/data-analyzer";

/**
 * Interactive numeric-column distribution card (Wave TURBO-OSS): pick a
 * numeric column, see its equal-width histogram with live bin counts —
 * computed 100% in the browser from the parsed dataset (no uploads).
 */

const W = 560;
const H = 240;
const MARGIN = { top: 16, right: 12, bottom: 42, left: 34 };

function formatNumber(value: number): string {
  if (Math.abs(value) >= 1000) return value.toLocaleString("en-US", { maximumFractionDigits: 0 });
  return Number(value.toFixed(2)).toString();
}

function BarRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-mono tabular-nums" dir="ltr">
        {value}
      </span>
    </div>
  );
}

export function AnalyzerHistogram({ dataset }: { dataset: CsvDataset }) {
  const numericColumns = dataset.columns.filter((column) => column.type === "number");
  const [selected, setSelected] = useState<string>("");

  const activeIndex = useMemo(() => {
    if (numericColumns.length === 0) return -1;
    const byName = numericColumns.findIndex((column) => column.name === selected);
    return byName >= 0 ? byName : numericColumns[0].index;
  }, [numericColumns, selected]);

  const histogram = useMemo<HistogramBin[]>(() => {
    if (activeIndex < 0) return [];
    try {
      return computeHistogram(numericValuesOfColumn(dataset, activeIndex), 10);
    } catch {
      return [];
    }
  }, [dataset, activeIndex]);

  const activeColumn = dataset.columns[activeIndex];
  const values = activeIndex >= 0 ? numericValuesOfColumn(dataset, activeIndex) : [];
  const maxCount = histogram.reduce((peak, bin) => Math.max(peak, bin.count), 0);
  const innerW = W - MARGIN.left - MARGIN.right;
  const innerH = H - MARGIN.top - MARGIN.bottom;
  const barWidth = histogram.length > 0 ? innerW / histogram.length : innerW;

  if (numericColumns.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <BarChart3 className="h-5 w-5 text-primary" aria-hidden="true" />
            توزيع الأعمدة الرقمية
          </CardTitle>
          <CardDescription>لا توجد أعمدة رقمية في هذه البيانات لعرض توزيعها.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2 text-lg">
          <BarChart3 className="h-5 w-5 text-primary" aria-hidden="true" />
          توزيع الأعمدة الرقمية
        </CardTitle>
        <div className="w-56 space-y-1">
          <Label className="sr-only" htmlFor="histogram-column">العمود الرقمي</Label>
          <Select
            value={activeColumn ? String(activeColumn.index) : ""}
            onValueChange={(value) => {
              const column = dataset.columns.find((item) => String(item.index) === value);
              setSelected(column?.name ?? "");
            }}
          >
            <SelectTrigger id="histogram-column" aria-label="اختر العمود الرقمي">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {numericColumns.map((column) => (
                <SelectItem key={column.index} value={String(column.index)}>
                  {column.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="ملخص التوزيع">
          <Badge variant="secondary" className="justify-center">n = {values.length}</Badge>
          {histogram.length > 0 ? (
            <>
              <Badge variant="secondary" className="justify-center" dir="ltr">
                min = {formatNumber(histogram[0].from)}
              </Badge>
              <Badge variant="secondary" className="justify-center" dir="ltr">
                max = {formatNumber(histogram[histogram.length - 1].to)}
              </Badge>
              <Badge variant="secondary" className="justify-center" dir="ltr">
                peak = {maxCount}
              </Badge>
            </>
          ) : null}
        </div>
        {histogram.length > 0 ? (
          <div className="overflow-hidden rounded-xl border border-border bg-white" dir="ltr">
            <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`مدرج تكراري للعمود ${activeColumn?.name ?? ""}`}>
              {[0, 0.5, 1].map((fraction) => {
                const y = MARGIN.top + innerH * fraction;
                return (
                  <g key={fraction}>
                    <line x1={MARGIN.left} x2={W - MARGIN.right} y1={y} y2={y} stroke="#e5e7eb" strokeWidth={1} />
                    <text x={MARGIN.left - 6} y={y + 4} fontSize={10} textAnchor="end" fill="#6b7280">
                      {Math.round(maxCount * (1 - fraction))}
                    </text>
                  </g>
                );
              })}
              {histogram.map((bin, index) => {
                const height = maxCount > 0 ? (bin.count / maxCount) * innerH : 0;
                const x = MARGIN.left + index * barWidth;
                const y = MARGIN.top + innerH - height;
                return (
                  <g key={index}>
                    <rect
                      x={x + 1.5}
                      y={y}
                      width={Math.max(2, barWidth - 3)}
                      height={height}
                      rx={3}
                      fill="#17855c"
                      fillOpacity={0.82}
                    />
                    {barWidth > 34 ? (
                      <text x={x + barWidth / 2} y={y - 4} fontSize={10} textAnchor="middle" fill="#374151">
                        {bin.count}
                      </text>
                    ) : null}
                  </g>
                );
              })}
              {histogram.map((bin, index) =>
                index % 2 === 0 || histogram.length <= 6 ? (
                  <text
                    key={`tick${index}`}
                    x={MARGIN.left + index * barWidth}
                    y={H - MARGIN.bottom + 16}
                    fontSize={9}
                    textAnchor="middle"
                    fill="#6b7280"
                  >
                    {formatNumber(bin.from)}
                  </text>
                ) : null,
              )}
              <line
                x1={MARGIN.left}
                x2={W - MARGIN.right}
                y1={MARGIN.top + innerH}
                y2={MARGIN.top + innerH}
                stroke="#6b7280"
                strokeWidth={1.5}
              />
            </svg>
          </div>
        ) : null}
        {histogram.length > 1 ? (
          <details className="rounded-lg border border-border p-3 text-xs">
            <summary className="cursor-pointer font-medium">تفاصيل الفئات العشر</summary>
            <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {histogram.map((bin, index) => (
                <BarRow
                  key={index}
                  label={`فئة ${index + 1}`}
                  value={`${formatNumber(bin.from)} → ${formatNumber(bin.to)} : ${bin.count}`}
                />
              ))}
            </div>
          </details>
        ) : null}
      </CardContent>
    </Card>
  );
}
