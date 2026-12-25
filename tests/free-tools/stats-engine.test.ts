import { describe, expect, it } from "vitest";
import { analyzeCsvDataset, CsvParseError, pearsonCorrelation, quantile } from "@/domains/free-tools/data-analyzer/index";
import { parseCsv } from "@/domains/free-tools/data-analyzer/csv-parser";
import { summarizeDataset } from "@/domains/free-tools/data-analyzer/stats-engine";

/**
 * Exact descriptive statistics and correlation, verified against
 * hand-computed textbook values.
 */

const CLASSIC = "score\n2\n4\n4\n4\n5\n5\n7\n9";

describe("quantiles (linear interpolation, inclusive)", () => {
  it("computes quantiles exactly", () => {
    expect(quantile([1, 2, 3, 4], 0.5)).toBeCloseTo(2.5, 12);
    expect(quantile([1, 2, 3, 4], 0.25)).toBeCloseTo(1.75, 12);
    expect(quantile([1, 2, 3, 4], 0.75)).toBeCloseTo(3.25, 12);
    expect(quantile([5], 0.5)).toBeCloseTo(5, 12);
    expect(quantile([], 0.5)).toBeNull();
  });
});

describe("per-column descriptive statistics (exact values)", () => {
  const summary = summarizeDataset(parseCsv(CLASSIC));

  it("computes mean/median/min/max/count/missing exactly", () => {
    const column = summary.columns[0];
    expect(column.type).toBe("number");
    expect(column.count).toBe(8);
    expect(column.missing).toBe(0);
    expect(column.min).toBe(2);
    expect(column.max).toBe(9);
    expect(column.mean).toBeCloseTo(5, 12);
    expect(column.median).toBeCloseTo(4.5, 12);
  });

  it("computes the sample standard deviation (n-1) exactly", () => {
    const column = summary.columns[0];
    // Σd² = 32, n−1 = 7 → stdDev = √(32/7) ≈ 2.1380899353
    expect(column.stdDev).toBeCloseTo(Math.sqrt(32 / 7), 12);
  });

  it("computes quartiles Q1/Q3 with linear interpolation", () => {
    const column = summary.columns[0];
    expect(column.q1).toBeCloseTo(4, 12);
    expect(column.q3).toBeCloseTo(5.5, 12);
  });

  it("builds a 10-bin histogram that accounts for every value", () => {
    const column = summary.columns[0];
    expect(column.histogram.length).toBe(10);
    const total = column.histogram.reduce((sum, bin) => sum + bin.count, 0);
    expect(total).toBe(8);
    const firstBin = column.histogram[0];
    expect(firstBin.from).toBe(2);
    expect(firstBin.count).toBe(1);
  });

  it("returns a single bin for a constant column and null stdDev for n=1", () => {
    const constant = summarizeDataset(parseCsv("val\n5\n5\n5")).columns[0];
    expect(constant.stdDev).toBeCloseTo(0, 12);
    expect(constant.histogram.length).toBe(1);
    expect(constant.histogram[0].count).toBe(3);

    const single = summarizeDataset(parseCsv("val\n42")).columns[0];
    expect(single.stdDev).toBeNull();
    expect(single.median).toBeCloseTo(42, 12);
  });

  it("string columns get count/missing but no numeric stats", () => {
    const summary2 = summarizeDataset(parseCsv("name\nAhmed\nSara"));
    const column = summary2.columns[0];
    expect(column.type).toBe("string");
    expect(column.count).toBe(2);
    expect(column.mean).toBeNull();
    expect(column.median).toBeNull();
    expect(column.histogram).toEqual([]);
  });
});

describe("Pearson correlation (exact textbook values)", () => {
  it("perfect positive and negative linear relations", () => {
    expect(pearsonCorrelation([1, 2, 3, 4, 5], [2, 4, 6, 8, 10])).toBeCloseTo(1, 12);
    expect(pearsonCorrelation([1, 2, 3, 4, 5], [10, 8, 6, 4, 2])).toBeCloseTo(-1, 12);
  });

  it("computes r = 0.8 exactly for the canonical example (Σdxdy=8, Σdx²=Σdy²=10)", () => {
    const r = pearsonCorrelation([1, 2, 3, 4, 5], [1, 3, 2, 5, 4]);
    expect(r).toBeCloseTo(0.8, 12);
  });

  it("returns null for zero-variance or insufficient data (never a fake number)", () => {
    expect(pearsonCorrelation([5, 5, 5], [1, 2, 3])).toBeNull();
    expect(pearsonCorrelation([1], [2])).toBeNull();
  });

  it("throws on length mismatch", () => {
    expect(() => pearsonCorrelation([1, 2], [1])).toThrow();
  });

  it("uses row-aligned pairwise pairs and skips rows missing either side", () => {
    const csv = "x,y\n1,2\n2,4\n,6\n3,\n4,8\n5,10";
    const dataset = parseCsv(csv);
    const summary = summarizeDataset(dataset);
    expect(summary.correlations.length).toBe(1);
    expect(summary.correlations[0].r).toBeCloseTo(1, 12);
    expect(summary.correlations[0].n).toBe(4);
  });
});

describe("analyzeCsvDataset — single clean entry point", () => {
  it("returns the full analysis payload (meta + columns + correlations)", () => {
    const analysis = analyzeCsvDataset("month,sales\n1,100\n2,200\n3,300\n4,400");
    expect(analysis.rowCount).toBe(4);
    expect(analysis.dataset.headers).toEqual(["month", "sales"]);
    expect(analysis.dataset.delimiter).toBe(",");
    expect(analysis.columns.map((column) => column.type)).toEqual(["number", "number"]);
    expect(analysis.columns[0].mean).toBeCloseTo(2.5, 12);
    expect(analysis.correlations.length).toBe(1);
    expect(analysis.correlations[0].r).toBeCloseTo(1, 12);
  });

  it("propagates parse errors with their stable codes", () => {
    expect(() => analyzeCsvDataset("")).toThrow(CsvParseError);
  });

  it("caps correlation matrix at 12 numeric columns", () => {
    const header = Array.from({ length: 14 }, (_, index) => `c${index}`).join(",");
    const rows = Array.from({ length: 5 }, (_, rowIndex) =>
      Array.from({ length: 14 }, (_, colIndex) => String(rowIndex + colIndex + 1)).join(","),
    ).join("\n");
    const analysis = analyzeCsvDataset(`${header}\n${rows}`);
    const numericColumns = analysis.columns.filter((column) => column.type === "number");
    expect(numericColumns.length).toBe(14);
    const expectedPairs = (12 * 11) / 2;
    expect(analysis.correlations.length).toBe(expectedPairs);
  });
});
