import { describe, expect, it } from "vitest";
import {
  DISCIPLINE_FILTERS,
  DISCIPLINE_LABELS_AR,
  adaptRunOutputs,
  adaptToolFields,
  buildRunExport,
  csvCell,
  filterToolsByDiscipline,
  formatPairs,
  formatRunStatus,
  historyToCsv,
  runExportToCsv,
  type RunHistoryItem,
  type ToolMeta,
} from "@/app/engineering/engineering-ui-helpers";

/**
 * Unit tests for the engineering UI adapters (Wave W5-W6 UI). They pin the
 * adaptation of the canonical W5 API payloads into the shared calculator
 * presentation types — the seam the dedicated calculator page depends on.
 */

const SAMPLE_TOOL: ToolMeta = {
  slug: "three-phase-power",
  discipline: "electrical",
  nameAr: "قدرة ثلاثية الأطوار (P, Q, S)",
  nameEn: "Three-Phase Power (P, Q, S)",
  descriptionAr: "حساب القدرة الظاهرية والفعالة من جهد الخط وتيار الخط ومعامل القدرة.",
  inputFields: [
    {
      key: "lineVoltage",
      labelAr: "جهد الخط (بين الأطوار)",
      labelEn: "Line voltage",
      unit: "V",
      min: 100,
      max: 35000,
      defaultValue: 400,
      step: 10,
      descriptionAr: "الجهد بين أي طورين (V_L).",
    },
    {
      key: "lineCurrent",
      labelAr: "تيار الخط",
      labelEn: "Line current",
      unit: "A",
      min: 0.1,
      max: 5000,
      defaultValue: 10,
      step: 0.1,
    },
  ],
  outputFields: [
    { key: "apparentPowerKVA", labelAr: "القدرة الظاهرية S", labelEn: "Apparent power S", unit: "kVA" },
    { key: "sinPhi", labelAr: "جيب زاوية الطور sin φ", labelEn: "Sine of phase angle", unit: "ratio" },
  ],
  equations: [{ id: "apparent-power", latex: "S = \\sqrt{3}\\, V_L I_L", descriptionAr: "القدرة الظاهرية." }],
  referenceExamples: [
    {
      titleAr: "لوحة توزيع 400 فولت — 10 أمبير",
      source: "مثال مقاس",
      inputs: { lineVoltage: 400, lineCurrent: 10 },
    },
  ],
};

describe("adaptToolFields — server metadata → shared calculator form schema", () => {
  it("maps every input field to a required number field with unit symbol", () => {
    const fields = adaptToolFields(SAMPLE_TOOL);
    expect(fields).toHaveLength(2);
    const first = fields[0];
    expect(first.kind).toBe("number");
    if (first.kind !== "number") throw new Error("expected number field");
    expect(first.key).toBe("lineVoltage");
    expect(first.labelAr).toBe("جهد الخط (بين الأطوار)");
    expect(first.labelEn).toBe("Line voltage");
    expect(first.unit).toEqual({ symbol: "V", nameAr: "V" });
    expect(first.min).toBe(100);
    expect(first.max).toBe(35000);
    expect(first.defaultValue).toBe(400);
    expect(first.step).toBe(10);
    expect(first.required).not.toBe(false);
  });

  it("keeps descriptionAr as helper text and omits step when absent", () => {
    const fields = adaptToolFields(SAMPLE_TOOL);
    const first = fields[0];
    if (first.kind !== "number") throw new Error("expected number field");
    expect(first.helperTextAr).toBe("الجهد بين أي طورين (V_L).");
    const second = fields[1];
    if (second.kind !== "number") throw new Error("expected number field");
    expect(second.step).toBe(0.1);
  });
});

describe("adaptRunOutputs — run response → shared CalculatorResult", () => {
  it("joins output metadata with computed values (3 decimals, 4 for ratio)", () => {
    const result = adaptRunOutputs(SAMPLE_TOOL, { apparentPowerKVA: 6.928203, sinPhi: 0.526783 });
    expect(result.outputs).toHaveLength(2);
    const apparent = result.outputs[0];
    expect(apparent.value).toBe(6.928203);
    expect(apparent.unit).toEqual({ symbol: "kVA", nameAr: "kVA" });
    expect(apparent.precision).toBe(3);
    const sine = result.outputs[1];
    expect(sine.precision).toBe(4);
    expect(result.values).toEqual({ apparentPowerKVA: 6.928203, sinPhi: 0.526783 });
  });

  it("renders an empty equations list (equations are presented from metadata separately)", () => {
    const result = adaptRunOutputs(SAMPLE_TOOL, { apparentPowerKVA: 1, sinPhi: 1 });
    expect(result.equations).toEqual([]);
  });

  it("never fabricates a missing output — NaN survives to the formatter (displays —)", () => {
    const result = adaptRunOutputs(SAMPLE_TOOL, { apparentPowerKVA: 1 });
    const sine = result.outputs.find((output) => output.key === "sinPhi");
    expect(typeof sine?.value).toBe("number");
    expect(Number.isNaN(sine?.value)).toBe(true);
  });
});

describe("formatPairs & formatRunStatus — history table cells", () => {
  it("formats label/unit pairs from real run data", () => {
    const text = formatPairs(SAMPLE_TOOL.inputFields, { lineVoltage: 400, lineCurrent: 10 });
    expect(text).toContain("جهد الخط (بين الأطوار): 400 V");
    expect(text).toContain("تيار الخط: 10 A");
    expect(text.split(" • ")).toHaveLength(2);
  });

  it("shows an explicit dash for null outputs", () => {
    expect(formatPairs(SAMPLE_TOOL.outputFields, null)).toBe("—");
  });

  it("maps canonical ToolRun statuses to Arabic labels", () => {
    expect(formatRunStatus("SUCCEEDED")).toBe("نجحت");
    expect(formatRunStatus("FAILED")).toBe("فشلت");
    expect(formatRunStatus("RUNNING")).toBe("قيد التنفيذ");
    expect(formatRunStatus("UNKNOWN")).toBe("UNKNOWN");
  });
});

describe("discipline filters", () => {
  it("exposes all + the six canonical disciplines with Arabic labels (Wave C3)", () => {
    expect(DISCIPLINE_FILTERS.map((entry) => entry.value)).toEqual([
      "all",
      "electrical",
      "mechanical",
      "hydraulic",
      "civil",
      "hvac",
      "reliability",
    ]);
    expect(DISCIPLINE_LABELS_AR.electrical).toBe("كهربائية");
    expect(DISCIPLINE_LABELS_AR.civil).toBe("مدنية / إنشائية");
    expect(DISCIPLINE_LABELS_AR.hvac).toBe("تكييف وتهوية");
    expect(DISCIPLINE_LABELS_AR.reliability).toBe("اعتمادية وصيانة");
  });

  it("filters catalog summaries without mutating the source list", () => {
    const tools = [
      { ...SAMPLE_TOOL, slug: "a", inputCount: 1, outputCount: 1, referenceExampleCount: 1 },
      {
        slug: "pump-power",
        discipline: "mechanical" as const,
        nameAr: "قدرة المضخة",
        nameEn: "Pump power",
        descriptionAr: "",
        inputCount: 2,
        outputCount: 1,
        referenceExampleCount: 2,
      },
    ];
    expect(filterToolsByDiscipline(tools, "all")).toHaveLength(2);
    const electrical = filterToolsByDiscipline(tools, "electrical");
    expect(electrical).toHaveLength(1);
    expect(electrical[0].slug).toBe("a");
  });
});

describe("export artifacts — JSON & CSV", () => {
  it("builds a structured JSON payload with tool identity, inputs and outputs", () => {
    const payload = buildRunExport(SAMPLE_TOOL, { lineVoltage: 400 }, { apparentPowerKVA: 6.928203 });
    expect(payload).toEqual({
      tool: { slug: "three-phase-power", discipline: "electrical", nameAr: SAMPLE_TOOL.nameAr },
      inputs: { lineVoltage: 400 },
      outputs: { apparentPowerKVA: 6.928203 },
    });
  });

  it("escapes CSV cells with quotes and commas", () => {
    expect(csvCell('القدرة "S"')).toBe('"القدرة ""S"""');
    expect(csvCell("a,b")).toBe('"a,b"');
  });

  it("emits section/key/label/value CSV rows (inputs then outputs, missing outputs skipped)", () => {
    const csv = runExportToCsv(SAMPLE_TOOL, { lineVoltage: 400, lineCurrent: 10 }, { apparentPowerKVA: 6.928 });
    const lines = csv.split("\n");
    expect(lines[0]).toBe('"section","key","label","value"');
    expect(lines[1]).toBe('"input","lineVoltage","جهد الخط (بين الأطوار)","400"');
    expect(lines[2]).toBe('"input","lineCurrent","تيار الخط","10"');
    expect(lines[3]).toBe('"output","apparentPowerKVA","القدرة الظاهرية S","6.928"');
    expect(lines).toHaveLength(4);
  });

  it("exports history rows with inputs/outputs joined by semicolons", () => {
    const runs: RunHistoryItem[] = [
      {
        id: "run-1",
        toolSlug: "three-phase-power",
        status: "SUCCEEDED",
        inputs: { lineVoltage: 400 },
        outputs: { apparentPowerKVA: 6.928203 },
      },
      { id: "run-2", toolSlug: null, status: "FAILED", inputs: { lineCurrent: 1 }, outputs: null },
    ];
    const csv = historyToCsv(runs);
    const lines = csv.split("\n");
    expect(lines).toHaveLength(3);
    expect(lines[1]).toContain('"run-1","three-phase-power","SUCCEEDED"');
    expect(lines[1]).toContain('"lineVoltage=400"');
    expect(lines[2]).toContain('"run-2","","FAILED"');
    expect(lines[2]).toContain('""');
  });
});
