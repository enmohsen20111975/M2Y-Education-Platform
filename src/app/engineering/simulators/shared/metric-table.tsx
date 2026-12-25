"use client";

import * as React from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

/**
 * Shared results table for both simulators (Wave W8-C). Numbers are formatted
 * with one deterministic rule so solver output reads consistently everywhere.
 */
export interface MetricColumnSpec {
  key: string;
  labelAr: string;
  unit?: string;
}

export function formatMetric(value: number): string {
  if (!Number.isFinite(value)) return "—";
  const abs = Math.abs(value);
  if (abs === 0) return "0";
  if (abs >= 1000) return value.toFixed(0);
  if (abs >= 100) return value.toFixed(1);
  if (abs >= 1) return value.toFixed(2);
  if (abs >= 0.001) return value.toFixed(4);
  return value.toExponential(2);
}

export interface MetricTableProps {
  columns: MetricColumnSpec[];
  rows: Record<string, string | number>[];
  captionAr: string;
}

export function MetricTable({ columns, rows, captionAr }: MetricTableProps) {
  if (rows.length === 0) return null;
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <TableHead key={column.key}>
                {column.labelAr}
                {column.unit ? <span className="font-normal text-muted-foreground"> ({column.unit})</span> : null}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, index) => (
            <TableRow key={index}>
              {columns.map((column) => {
                const value = row[column.key];
                return (
                  <TableCell key={column.key} dir={typeof value === "number" ? "ltr" : undefined} className={typeof value === "number" ? "tabular-nums" : undefined}>
                    {typeof value === "number" ? formatMetric(value) : value}
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <p className="sr-only">{captionAr}</p>
    </div>
  );
}
