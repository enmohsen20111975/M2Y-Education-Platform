import { describe, expect, it } from "vitest";
import {
  buildEquationRow,
  defaultCalculatorValues,
  formatCalcNumber,
  formatOutputRow,
  formatWithUnit,
  serializeCalculatorRun,
  validateCalculatorInput,
  type CalculatorField,
} from "@/lib/calculator-helpers";

const fields: CalculatorField[] = [
  {
    kind: "number",
    key: "force",
    labelAr: "القوة",
    unit: { symbol: "kN", nameAr: "كيلونيوتن" },
    min: 0,
    required: true,
    defaultValue: 10,
  },
  {
    kind: "number",
    key: "area",
    labelAr: "المساحة",
    unit: { symbol: "mm2", nameAr: "مم²" },
    min: 1,
    required: true,
  },
  {
    kind: "select",
    key: "material",
    labelAr: "الخامة",
    options: [
      { value: "steel", labelAr: "فولاذ" },
      { value: "alu", labelAr: "ألومنيوم" },
    ],
    defaultValue: "steel",
  },
];

describe("validateCalculatorInput", () => {
  it("accepts valid input and parses numeric strings", () => {
    const result = validateCalculatorInput(fields, { force: "12.5", area: 25, material: "steel" });
    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
    expect(result.parsed.force).toBe(12.5);
    expect(result.parsed.area).toBe(25);
    expect(result.parsed.material).toBe("steel");
  });

  it("applies defaults for untouched fields", () => {
    const values = defaultCalculatorValues(fields);
    expect(values.force).toBe(10);
    expect(values.material).toBe("steel");
    const result = validateCalculatorInput(fields, values);
    expect(result.isValid).toBe(false); // area required and empty
    expect(result.errors.area).toContain("المساحة");
  });

  it("reports Arabic errors for out-of-range and malformed numbers", () => {
    const negative = validateCalculatorInput(fields, { force: -3, area: 2, material: "steel" });
    expect(negative.isValid).toBe(false);
    expect(negative.errors.force).toContain("الحد الأدنى");

    const malformed = validateCalculatorInput(fields, { force: "abc", area: 2, material: "steel" });
    expect(malformed.isValid).toBe(false);
    expect(malformed.errors.force).toContain("رقم");

    const tooBig = validateCalculatorInput(fields, { force: 10, area: 0, material: "steel" });
    expect(tooBig.errors.area).toContain("الحد الأدنى");
  });

  it("rejects unknown select options and requires mandatory selects", () => {
    const badOption = validateCalculatorInput(fields, { force: 1, area: 2, material: "wood" });
    expect(badOption.errors.material).toContain("الخيار غير معروف");

    const missing = validateCalculatorInput(fields, { force: 1, area: 2 });
    expect(missing.errors.material).toBeTruthy();
  });
});

describe("formatting helpers", () => {
  it("formats numbers with precision and thousands separators", () => {
    expect(formatCalcNumber(1234.5678, 2)).toBe("1,234.57");
    expect(formatCalcNumber(0.5, 0)).toBe("1");
    expect(formatCalcNumber(Number.NaN)).toBe("—");
  });

  it("appends unit symbols RTL-friendly", () => {
    expect(formatWithUnit(12.5, { symbol: "kN", nameAr: "كيلونيوتن" })).toBe("12.50 kN");
    expect(formatWithUnit(7, undefined)).toBe("7.00");
  });

  it("formats output rows with labels", () => {
    const row = formatOutputRow({
      key: "stress",
      labelAr: "الإجهاد",
      labelEn: "Stress",
      unit: { symbol: "MPa", nameAr: "ميجا باسكال" },
      value: 42.4,
      precision: 1,
    });
    expect(row.labelAr).toBe("الإجهاد");
    expect(row.display).toBe("42.4 MPa");
  });

  it("builds equation rows", () => {
    const row = buildEquationRow("σ = F / A", "σ = 10 / 25", "0.40 MPa");
    expect(row.formula).toBe("σ = F / A");
    expect(row.substituted).toBe("σ = 10 / 25");
    expect(row.result).toBe("0.40 MPa");
  });
});

describe("serializeCalculatorRun", () => {
  it("serializes a run for the Wave-5 save/export contract", () => {
    const run = serializeCalculatorRun(
      { slug: "stress-calculator" },
      { force: 10, area: 25 },
      {
        outputs: [{ key: "stress", labelAr: "الإجهاد", value: 0.4 }],
        equations: [{ formula: "σ = F / A", substituted: "σ = 10 / 25", result: "0.40" }],
        values: { stress: 0.4 },
      },
    );
    expect(run.toolSlug).toBe("stress-calculator");
    expect(JSON.parse(run.inputJson)).toEqual({ force: 10, area: 25 });
    const output = JSON.parse(run.outputJson) as { values: Record<string, number>; equations: unknown[] };
    expect(output.values.stress).toBe(0.4);
    expect(output.equations).toHaveLength(1);
  });
});
