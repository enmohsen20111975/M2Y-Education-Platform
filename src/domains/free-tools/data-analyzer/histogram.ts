import type { CsvDataset } from "./csv-parser";

/**
 * Histogram distribution engine for the free data-analyzer (Wave TURBO-OSS).
 * Pure TypeScript, deterministic, zero dependencies — a thin, testable
 * generalization of the internal 10-bin histogram in stats-engine, with an
 * explicit bin count and inclusive right edge on the last bin.
 */

export interface HistogramBin {
  from: number;
  to: number;
  count: number;
}

/**
 * Partitions `values` into `binCount` equal-width bins over [min, max].
 * The last bin is closed (`to` inclusive) so the maximum value is always
 * counted. Throws on non-finite values, non-positive binCount, or values
 * containing NaN/Infinity — loud failures, no silent coercion (Constitution
 * §11).
 */
export function computeHistogram(values: readonly number[], binCount = 10): HistogramBin[] {
  if (!Number.isInteger(binCount) || binCount < 1) {
    throw new Error(`computeHistogram: binCount يجب أن يكون عدداً صحيحاً موجباً (استُلم ${binCount}).`);
  }
  for (const value of values) {
    if (!Number.isFinite(value)) {
      throw new Error("computeHistogram: القيم يجب أن تكون أرقاماً محدودة (بلا NaN/Infinity).");
    }
  }
  if (values.length === 0) return [];

  const min = values.reduce((low, value) => Math.min(low, value), values[0]);
  const max = values.reduce((high, value) => Math.max(high, value), values[0]);
  if (max === min) {
    return [{ from: min, to: max, count: values.length }];
  }

  const width = (max - min) / binCount;
  const counts = new Array<number>(binCount).fill(0);
  for (const value of values) {
    const offset = value - min;
    // Last bin is closed: the maximum lands in binCount-1, not an overflow bin.
    const index = value === max ? binCount - 1 : Math.min(Math.floor(offset / width), binCount - 1);
    counts[index] += 1;
  }
  return counts.map((count, index) => ({
    from: min + index * width,
    to: min + (index + 1) * width,
    count,
  }));
}

/** Extracts the finite numeric values of one column from a parsed dataset. */
export function numericValuesOfColumn(dataset: CsvDataset, columnIndex: number): number[] {
  const values: number[] = [];
  for (const row of dataset.rows) {
    const cell = row.cells[columnIndex];
    if (cell && cell.kind === "number") values.push(cell.value);
  }
  return values;
}
