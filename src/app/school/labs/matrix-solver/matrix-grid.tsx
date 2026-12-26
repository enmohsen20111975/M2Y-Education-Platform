"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { useSchoolLocale } from "@/lib/school-i18n";

/**
 * Editable matrix grid (Wave SCHOOL-SIMS-ARMY): numeric cells with LTR
 * direction inside an RTL page, deterministic parsing (empty/invalid → 0) and
 * size change support. Pure presentational.
 */

export function MatrixGrid({
  matrix,
  onChange,
  label,
  maxCells = 12,
}: {
  matrix: number[][];
  onChange: (next: number[][]) => void;
  label: string;
  maxCells?: number;
}) {
  const { t } = useSchoolLocale();
  const update = (rowIndex: number, colIndex: number, raw: string) => {
    const parsed = raw.trim() === "" || Number.isNaN(Number(raw)) ? 0 : Number(raw);
    const next = matrix.map((row) => [...row]);
    next[rowIndex][colIndex] = parsed;
    onChange(next);
  };

  return (
    <div className="space-y-1" aria-label={label}>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <div className="inline-grid gap-1" style={{ gridTemplateColumns: `repeat(${matrix[0]?.length ?? 1}, minmax(3.2rem, 1fr))` }}>
        {matrix.map((row, rowIndex) =>
          row.map((value, colIndex) => (
            <Input
              key={`${rowIndex}-${colIndex}`}
              type="number"
              step="any"
              inputMode="decimal"
              dir="ltr"
              value={String(value)}
              onChange={(event) => update(rowIndex, colIndex, event.target.value)}
              className="h-9 w-14 text-center font-mono text-sm tabular-nums"
              aria-label={`${t("cellAria")} ${rowIndex + 1},${colIndex + 1} ${t("cellIn")} ${label}`}
            />
          )),
        )}
      </div>
      <p className="text-[10px] text-muted-foreground">
        <bdi dir="ltr">{matrix.length}×{matrix[0]?.length ?? 0}</bdi> — {t("maxCellsNote")} {maxCells} {t("cellsWord")}
      </p>
    </div>
  );
}

/** Creates an n×n zero matrix. */
export function zeroMatrix(n: number): number[][] {
  return Array.from({ length: n }, () => Array.from({ length: n }, () => 0));
}
