import type { CsvCell, CsvDataset } from "./csv-parser";

/**
 * Descriptive statistics engine for the free data-analyzer (Wave W7 core).
 * Pure TypeScript, deterministic, zero dependencies. Quantiles use the
 * standard linear-interpolation method (position (n-1)*p, "inclusive"), and
 * stdDev is the SAMPLE standard deviation (n-1) — documented and tested.
 */

const HISTOGRAM_BINS = 10;
const MAX_CORRELATION_COLUMNS = 12;

export interface NumericColumnSummary {
  column: string;
  type: "number" | "string" | "empty";
  count: number;
  missing: number;
  min: number | null;
  max: number | null;
  mean: number | null;
  median: number | null;
  stdDev: number | null;
  q1: number | null;
  q3: number | null;
  histogram: Array<{ from: number; to: number; count: number }>;
}

export interface CorrelationResult {
  columnA: string;
  columnB: string;
  n: number;
  r: number;
}

export interface DatasetSummary {
  rowCount: number;
  columns: NumericColumnSummary[];
  correlations: CorrelationResult[];
}

function assertFinite(value: number, label: string): void {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} يجب أن يكون رقماً محدوداً.`);
  }
}

/** Linear-interpolation quantile on an ascending-sorted array. */
export function quantile(sortedAscending: number[], p: number): number | null {
  if (sortedAscending.length === 0) return null;
  const position = (sortedAscending.length - 1) * p;
  const lower = Math.floor(position);
  const upper = Math.min(lower + 1, sortedAscending.length - 1);
  const fraction = position - lower;
  return (
    sortedAscending[lower] + fraction * (sortedAscending[upper] - sortedAscending[lower])
  );
}

function buildHistogram(sorted: number[], count: number): Array<{ from: number; to: number; count: number }> {
  if (count === 0) return [];
  const min = sorted[0];
  const max = sorted[count - 1];
  if (max === min) {
    return [{ from: min, to: max, count }];
  }
  const binWidth = (max - min) / HISTOGRAM_BINS;
  const counts = new Array<number>(HISTOGRAM_BINS).fill(0);
  for (const value of sorted) {
    let binIndex = Math.floor((value - min) / binWidth);
    if (binIndex < 0) binIndex = 0;
    if (binIndex >= HISTOGRAM_BINS) binIndex = HISTOGRAM_BINS - 1;
    counts[binIndex] += 1;
  }
  return counts.map((binCount, index) => ({
    from: min + index * binWidth,
    to: min + (index + 1) * binWidth,
    count: binCount,
  }));
}

function summarizeColumn(dataset: CsvDataset, columnIndex: number): NumericColumnSummary {
  const meta = dataset.columns[columnIndex];
  // count = all non-empty cells (numbers AND strings); numeric stats only for
  // number-typed columns.
  let count = 0;
  const values: number[] = [];
  for (const row of dataset.rows) {
    const cell = row.cells[columnIndex];
    if (cell.kind === "empty") continue;
    count += 1;
    if (cell.kind === "number") values.push(cell.value);
  }
  const missing = dataset.rowCount - count;
  const base: NumericColumnSummary = {
    column: meta.name,
    type: meta.type,
    count,
    missing,
    min: null,
    max: null,
    mean: null,
    median: null,
    stdDev: null,
    q1: null,
    q3: null,
    histogram: [],
  };
  if (meta.type !== "number" || count === 0) return base;

  const sorted = [...values].sort((a, b) => a - b);
  const sum = sorted.reduce((total, value) => total + value, 0);
  const mean = sum / count;
  let sumSquaredDeviations = 0;
  for (const value of sorted) sumSquaredDeviations += (value - mean) ** 2;
  const stdDev = count >= 2 ? Math.sqrt(sumSquaredDeviations / (count - 1)) : null;

  return {
    ...base,
    min: sorted[0],
    max: sorted[count - 1],
    mean,
    median: quantile(sorted, 0.5),
    stdDev,
    q1: quantile(sorted, 0.25),
    q3: quantile(sorted, 0.75),
    histogram: buildHistogram(sorted, count),
  };
}

/**
 * Pearson correlation over row-aligned pairs where BOTH cells are numeric.
 * Returns null when there are fewer than 2 pairs or a zero variance — an
 * explicit null, never a fabricated number.
 */
export function pearsonCorrelation(xs: number[], ys: number[]): number | null {
  if (xs.length !== ys.length) {
    throw new Error("قائمتا القيم يجب أن تكونا بنفس الطول.");
  }
  const n = xs.length;
  if (n < 2) return null;
  const meanX = xs.reduce((sum, value) => sum + value, 0) / n;
  const meanY = ys.reduce((sum, value) => sum + value, 0) / n;
  let covariance = 0;
  let varianceX = 0;
  let varianceY = 0;
  for (let i = 0; i < n; i += 1) {
    const dx = xs[i] - meanX;
    const dy = ys[i] - meanY;
    covariance += dx * dy;
    varianceX += dx * dx;
    varianceY += dy * dy;
  }
  if (varianceX === 0 || varianceY === 0) return null;
  return covariance / Math.sqrt(varianceX * varianceY);
}

function buildCorrelations(dataset: CsvDataset): CorrelationResult[] {
  const numericColumns = dataset.columns
    .filter((column) => column.type === "number")
    .slice(0, MAX_CORRELATION_COLUMNS);
  const results: CorrelationResult[] = [];
  for (let a = 0; a < numericColumns.length; a += 1) {
    for (let b = a + 1; b < numericColumns.length; b += 1) {
      const xs: number[] = [];
      const ys: number[] = [];
      for (const row of dataset.rows) {
        const cellA = row.cells[numericColumns[a].index];
        const cellB = row.cells[numericColumns[b].index];
        if (cellA.kind === "number" && cellB.kind === "number") {
          xs.push(cellA.value);
          ys.push(cellB.value);
        }
      }
      const r = pearsonCorrelation(xs, ys);
      if (r !== null) {
        results.push({
          columnA: numericColumns[a].name,
          columnB: numericColumns[b].name,
          n: xs.length,
          r,
        });
      }
    }
  }
  return results;
}

/** Full per-column summary + pairwise correlations for one parsed dataset. */
export function summarizeDataset(dataset: CsvDataset): DatasetSummary {
  for (const column of dataset.columns) {
    assertFinite(column.index, "فهرس العمود");
  }
  const columns = dataset.columns.map((_, index) => summarizeColumn(dataset, index));
  return {
    rowCount: dataset.rowCount,
    columns,
    correlations: buildCorrelations(dataset),
  };
}
