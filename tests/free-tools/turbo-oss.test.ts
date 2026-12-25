import { describe, expect, it } from "vitest";
import { CsvParseError, parseCsv } from "@/domains/free-tools/data-analyzer/csv-parser";
import {
  computeHistogram,
  numericValuesOfColumn,
} from "@/domains/free-tools/data-analyzer/histogram";
import {
  gravityEngineValue,
  inclineAcceleration,
  pairKineticEnergy,
  projectileAnalytical,
  mpsToMatterVelocity,
  matterVelocityToMps,
  vectorMomentum,
} from "@/app/school/labs/physics-helpers";

/**
 * Wave TURBO-OSS verification: papaparse-backed CSV parsing (Arabic/UTF-8
 * BOM, quoted commas, auto delimiters), histogram binning for the analyzer
 * distribution card, and the pure physics helpers behind the matter-js lab.
 */

describe("papaparse-backed parseCsv (TURBO-OSS)", () => {
  it("parses UTF-8 BOM Arabic CSV with semicolon delimiter", () => {
    const text = "\uFEFFالاسم;العمر;المدينة\nأحمد;30;القاهرة\nسارة;25;أسوان";
    const dataset = parseCsv(text);
    expect(dataset.headers).toEqual(["الاسم", "العمر", "المدينة"]);
    expect(dataset.rowCount).toBe(2);
    expect(dataset.delimiter).toBe(";");
    expect(dataset.columns[1].type).toBe("number");
    expect(dataset.rows[0].cells[0]).toEqual({ kind: "string", value: "أحمد" });
    expect(dataset.rows[1].cells[1]).toEqual({ kind: "number", value: 25 });
  });

  it("keeps quoted commas inside Arabic fields intact", () => {
    const dataset = parseCsv("المدينة,السكان\n\"القاهرة، مصر\",10000000");
    expect(dataset.rows[0].cells[0]).toEqual({ kind: "string", value: "القاهرة، مصر" });
    expect(dataset.columns[1].type).toBe("number");
    expect(dataset.delimiter).toBe(",");
  });

  it("auto-detects tab delimiters next to ; and ,", () => {
    const tab = parseCsv("name\tage\nAhmed\t30");
    expect(tab.delimiter).toBe("\t");
    const semicolon = parseCsv("name;age\nAhmed;30");
    expect(semicolon.delimiter).toBe(";");
    const comma = parseCsv("name,age\nAhmed,30");
    expect(comma.delimiter).toBe(",");
  });

  it("handles CRLF rows after a BOM without fabricating rows", () => {
    const dataset = parseCsv("\uFEFFa,b\r\n1,2\r\n3,4");
    expect(dataset.rowCount).toBe(2);
    expect(dataset.rows[1].cells[0]).toEqual({ kind: "number", value: 3 });
  });

  it("still fails loudly on unclosed quotes (MALFORMED_CSV)", () => {
    try {
      parseCsv("a,b\n\"unquoted,2");
      expect.unreachable("should have thrown");
    } catch (error) {
      expect(error).toBeInstanceOf(CsvParseError);
      expect((error as CsvParseError).code).toBe("MALFORMED_CSV");
    }
  });
});

describe("histogram binning (analyzer distribution card)", () => {
  it("partitions 100 values into 10 equal-width bins with an inclusive last bin", () => {
    const values = Array.from({ length: 100 }, (_, index) => index + 1); // 1..100
    const bins = computeHistogram(values, 10);
    expect(bins.length).toBe(10);
    expect(bins[0].from).toBe(1);
    expect(bins[bins.length - 1].to).toBe(100);
    const totalCount = bins.reduce((sum, bin) => sum + bin.count, 0);
    expect(totalCount).toBe(100);
    // Uniform data → every bin holds exactly 10 values.
    for (const bin of bins) expect(bin.count).toBe(10);
    // The maximum (100) lands inside the last bin, not an overflow bin.
    expect(bins[bins.length - 1].count).toBe(10);
  });

  it("collapses constant data into a single bin", () => {
    const bins = computeHistogram([5, 5, 5], 10);
    expect(bins.length).toBe(1);
    expect(bins[0]).toEqual({ from: 5, to: 5, count: 3 });
  });

  it("honors an explicit bin count", () => {
    const values = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    const bins = computeHistogram(values, 5);
    expect(bins.length).toBe(5);
    expect(bins.map((bin) => bin.count)).toEqual([2, 2, 2, 2, 2]);
  });

  it("returns empty for no values and rejects invalid input loudly", () => {
    expect(computeHistogram([], 10)).toEqual([]);
    expect(() => computeHistogram([1, 2], 0)).toThrow();
    expect(() => computeHistogram([1, Number.NaN], 10)).toThrow();
  });

  it("extracts numeric column values from a parsed dataset", () => {
    const dataset = parseCsv("temp_c,label\n68,A\n54,B\n79,C");
    expect(numericValuesOfColumn(dataset, 0)).toEqual([68, 54, 79]);
    expect(numericValuesOfColumn(dataset, 1)).toEqual([]);
  });
});

describe("physics helpers for the matter-js motion lab", () => {
  it("matches the closed-form projectile solution", () => {
    const analytical = projectileAnalytical(20, 45, 10);
    expect(analytical.flightTime).toBeCloseTo(2 * 20 * Math.SQRT1_2 / 10, 10);
    expect(analytical.maxHeight).toBeCloseTo(10, 10);
    expect(analytical.range).toBeCloseTo(40, 10);
  });

  it("computes incline acceleration and clamps static friction to zero", () => {
    const sliding = inclineAcceleration(9.8, 30, 0.3);
    expect(sliding).toBeCloseTo(9.8 * (0.5 - 0.3 * Math.cos(Math.PI / 6)), 10);
    expect(sliding).toBeGreaterThan(0);
    // tan(10°) ≈ 0.176 < 0.3 → static friction holds the body.
    expect(inclineAcceleration(9.8, 10, 0.3)).toBe(0);
  });

  it("maps m/s to matter px/step velocities and back losslessly", () => {
    const matterVelocity = mpsToMatterVelocity(20, 10);
    expect(matterVelocity).toBeCloseTo((20 * 10) / 60, 10);
    expect(matterVelocityToMps(matterVelocity, 10)).toBeCloseTo(20, 10);
    expect(() => mpsToMatterVelocity(1, 0)).toThrow();
  });

  it("converts g (m/s²) into the matter engine gravity value", () => {
    expect(gravityEngineValue(10, 10)).toBeCloseTo(0.1, 10);
    expect(gravityEngineValue(1.6, 12)).toBeCloseTo((1.6 * 12) / 1000, 12);
  });

  it("computes two-body momentum and kinetic energy for the collision readouts", () => {
    const momentum = vectorMomentum(2, 6, 0);
    expect(momentum).toEqual({ px: 12, py: 0, magnitude: 12 });
    // m1·v1 + m2·v2 with opposite directions: 2·6 + 4·(−3) = 0 (conserved).
    const totalPx = vectorMomentum(2, 6, 0).px + vectorMomentum(4, -3, 0).px;
    expect(totalPx).toBe(0);
    // ½·2·6² + ½·4·3² = 36 + 18 = 54 J.
    expect(pairKineticEnergy(2, 6, 0, 4, -3, 0)).toBeCloseTo(54, 10);
  });
});
