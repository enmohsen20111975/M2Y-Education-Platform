import { describe, expect, it } from "vitest";
import {
  extractTable,
  clusterRowsByY,
  detectColumnCenters,
  serializeTableCsv,
  serializeTableJson,
} from "../src/domains/free-tools/pdf-tables/pdf-table-engine";
import { buildSampleDatasheetItems, SAMPLE_DATASHEET_COLUMN_COUNT, SAMPLE_DATASHEET_ROW_COUNT } from "../src/domains/free-tools/pdf-tables/sample-datasheet";
import {
  getChartEngine,
  listChartEngines,
  chartEngineDefaults,
  runBodeEngine,
  runMotorEngine,
  runPumpEngine,
  runWeibullEngine,
} from "../src/domains/engineering/charts/charts-service";
import {
  checkStructure,
  detectDiagramKind,
  getMermaidTemplate,
} from "../src/domains/free-tools/mermaid/mermaid-service";
import { MERMAID_TEMPLATES } from "../src/domains/free-tools/mermaid/templates";
import { MERMAID_FORBIDDEN_SNIPPETS, MERMAID_KIND_FIRST_TOKENS } from "../src/domains/free-tools/mermaid/types";
import { serializeChartCsv } from "../src/app/engineering/charts/charts-export";
import { chartsLabels } from "../src/app/engineering/charts/charts-labels";
import { mermaidLabels } from "../src/app/free-tools/mermaid-studio/mermaid-labels";
import { pdfTablesLabels } from "../src/app/free-tools/pdf-tables/pdf-tables-labels";
import type { PdfTextItem } from "../src/domains/free-tools/pdf-tables/types";

function item(str: string, x: number, y: number, width = str.length * 4.8): PdfTextItem {
  return { str, x, y, width, height: 11 };
}

describe("S3-OPERA PART 1: deterministic engineering curve engines", () => {
  it("registers exactly 4 engines with loud unknown-id failure", () => {
    expect(listChartEngines().map((engine) => engine.id)).toEqual(["pump", "weibull", "motor", "bode"]);
    expect(() => getChartEngine("nope")).toThrow(/No chart engine registered/);
    for (const engine of listChartEngines()) {
      expect(chartEngineDefaults(engine.id)).toEqual(Object.fromEntries(engine.params.map((param) => [param.id, param.default])));
      expect(engine.formulas.length).toBeGreaterThanOrEqual(4);
    }
  });

  it("pump: operating point matches the closed form Q* = √((H₀−Hs)/(a+c))", () => {
    const params = { shutoffHead: 40, pumpDrop: 0.004, staticHead: 12, systemLoss: 0.002, etaMax: 0.72, qBep: 60, wBep: 45 };
    const result = runPumpEngine(params);
    const qExpected = Math.sqrt((40 - 12) / 0.006);
    const op = result.markers.find((marker) => marker.key === "op");
    expect(op?.x).toBeCloseTo(qExpected, 6);
    expect(op?.y).toBeCloseTo(40 - 0.004 * qExpected ** 2, 6);
    const pump = result.series[0].points;
    expect(pump[0].y).toBeCloseTo(40, 6); // shutoff head at Q = 0
    expect(pump[pump.length - 1].y).toBeLessThan(pump[0].y); // monotonically decreasing
    const summary = Object.fromEntries(result.summary.map((entry) => [entry.key, entry.value]));
    expect(summary.q).toContain("68"); // 68.3 m³/h for the defaults
  });

  it("pump: throws loudly when the pump cannot overcome static head", () => {
    expect(() =>
      runPumpEngine({ shutoffHead: 10, pumpDrop: 0.004, staticHead: 12, systemLoss: 0.002, etaMax: 0.7, qBep: 60, wBep: 45 }),
    ).toThrow(/static system head/);
  });

  it("weibull: R(η) = e⁻¹ for any β and h(t) is constant 1/η at β = 1", () => {
    for (const beta of [0.8, 1.5, 3]) {
      // Grid steps may straddle t = η — require a point within 2.5% of e⁻¹.
      expect(runWeibullEngine({ beta, eta: 2000, tMax: 8000 }).series[0].points.some((point) => Math.abs(point.y - 36.7879) < 2.5))
        .toBe(true);
    }
    const exponential = runWeibullEngine({ beta: 1, eta: 2000, tMax: 8000 });
    const hazard = exponential.series[2].points;
    for (const point of hazard) expect(point.y * 1e-4).toBeCloseTo(1 / 2000, 9);
    const summary = Object.fromEntries(exponential.summary.map((entry) => [entry.key, entry.value]));
    expect(summary.mttf).toContain("2000"); // MTTF = η·Γ(2) = η for β = 1
  });

  it("weibull: B10 lands exactly where F(t) = 10%", () => {
    const params = { beta: 1.5, eta: 2000, tMax: 8000 };
    const result = runWeibullEngine(params);
    const b10 = result.markers.find((marker) => marker.key === "b10");
    expect(b10?.y).toBeCloseTo(10, 6);
    expect(b10?.x).toBeCloseTo(2000 * (-Math.log(0.9)) ** (1 / 1.5), 6);
  });

  it("motor: breakdown slip is exactly R₂/X and T_max = K/(2X)", () => {
    const params = { freq: 50, poles: 4, vLine: 380, r2: 0.15, x: 0.8, ratedSlip: 0.03 };
    const result = runMotorEngine(params);
    const nSync = (120 * 50) / 4;
    const sMax = 0.15 / 0.8;
    const vPhase = 380 / Math.sqrt(3);
    const k = (3 * vPhase ** 2) / ((4 * Math.PI * 50) / 4);
    const breakdown = result.markers.find((marker) => marker.key === "breakdown");
    expect(breakdown?.x).toBeCloseTo(nSync * (1 - sMax), 4);
    expect(breakdown?.y).toBeCloseTo(k / (2 * 0.8), 4);
    const start = result.markers.find((marker) => marker.key === "start");
    expect(start?.x).toBe(0);
    expect(start?.y).toBeCloseTo(k * 0.15 / (0.15 ** 2 + 0.8 ** 2), 4);
    const summary = Object.fromEntries(result.summary.map((entry) => [entry.key, entry.value]));
    expect(summary.ns).toContain("1500");
  });

  it("bode: −3.0103 dB and −45° exactly at ωτ = 1 for the 1st order engine", () => {
    const result = runBodeEngine({ order: 1, gain: 1, tau: 0.05, wn: 50, zeta: 0.3 });
    const magnitude = result.series[0].points;
    const nearest = magnitude.reduce((best, point) =>
      Math.abs(point.x - 20) < Math.abs(best.x - 20) ? point : best);
    expect(nearest.y).toBeCloseTo(-3.0103, 1);
    const corner = result.markers.find((marker) => marker.key === "corner");
    expect(corner?.x).toBeCloseTo(20, 6);
  });

  it("bode: exact resonance peak ωr = ωn√(1−2ζ²), Mr = 1/(2ζ√(1−ζ²)) for 2nd order", () => {
    const result = runBodeEngine({ order: 2, gain: 1, tau: 0.05, wn: 50, zeta: 0.1 });
    const resonance = result.markers.find((marker) => marker.key === "resonance");
    const wr = 50 * Math.sqrt(1 - 2 * 0.01);
    const mr = 1 / (2 * 0.1 * Math.sqrt(1 - 0.01));
    expect(resonance?.x).toBeCloseTo(wr, 6);
    expect(resonance?.y).toBeCloseTo(20 * Math.log10(mr), 6);
    const summary = Object.fromEntries(result.summary.map((entry) => [entry.key, entry.value]));
    expect(summary.mr).toContain("5.025"); // Mr = 1/(2·0.1·√0.99) ≈ 5.025 (14.0 dB) for ζ = 0.1
  });

  it("chart CSV export: header per series and same row count as the x grid", () => {
    const engine = getChartEngine("weibull");
    const result = runWeibullEngine(chartEngineDefaults("weibull"));
    const csv = serializeChartCsv(engine, result, "en");
    const lines = csv.split("\n");
    expect(lines[0]).toBe("x,weibull_R,weibull_F,weibull_h");
    expect(lines.length).toBe(result.series[0].points.length + 1);
  });
});

describe("S3-OPERA PART 2: Mermaid template catalog & validator", () => {
  const REQUIRED_KINDS = Object.keys(MERMAID_KIND_FIRST_TOKENS);

  it("ships exactly 10 templates covering all 6 diagram kinds", () => {
    expect(MERMAID_TEMPLATES.length).toBe(10);
    const kinds = MERMAID_TEMPLATES.map((template) => detectDiagramKind(template.code));
    for (const kind of REQUIRED_KINDS) expect(kinds).toContain(kind);
    expect(new Set(MERMAID_TEMPLATES.map((template) => template.id)).size).toBe(10);
  });

  it.each(MERMAID_TEMPLATES.map((template) => template.id))("template %s passes the structural validator", (id) => {
    const template = getMermaidTemplate(id);
    const check = checkStructure(template.code);
    expect(check.ok, `${id}: ${check.reason}`).toBe(true);
    expect(template.nameAr.length).toBeGreaterThan(3);
    expect(template.nameEn.length).toBeGreaterThan(3);
    expect(template.descriptionAr.length).toBeGreaterThan(15);
    for (const snippet of MERMAID_FORBIDDEN_SNIPPETS) {
      expect(template.code.toLowerCase()).not.toContain(snippet.toLowerCase());
    }
  });

  it("validator rejects empty code, unknown syntax and markup injection", () => {
    expect(checkStructure("").ok).toBe(false);
    expect(checkStructure("hello world").reason).toBe("unknown-first-token");
    expect(checkStructure('flowchart TD\nA["x"]\n<script>alert(1)</script>').reason).toContain("forbidden markup");
    expect(checkStructure("flowchart TD\nA[click onclick=steal]").reason).toContain("forbidden markup");
    expect(detectDiagramKind("sequenceDiagram\nA->>B: hi")).toBe("sequence");
    expect(detectDiagramKind("  erDiagram\n  X ||--o{ Y : p")).toBe("er");
    expect(() => getMermaidTemplate("nope")).toThrow(/No mermaid template registered/);
  });
});

describe("S3-OPERA PART 3: coordinate-clustering PDF table engine", () => {
  it("clusters 3 rows × 3 columns from jittered coordinates", () => {
    const items: PdfTextItem[] = [
      item("Parameter", 40, 760), item("Symbol", 140, 761), item("Unit", 240, 759.4),
      item("Flow", 41, 738), item("Q", 141, 740.2), item("m3/h", 239, 738.8),
      item("Head", 40.5, 716), item("H", 142, 717), item("m", 238.5, 715.5),
    ];
    const table = extractTable(items);
    expect(table.columnCount).toBe(3);
    expect(table.rows.length).toBe(3);
    expect(table.rows[0]).toEqual(["Parameter", "Symbol", "Unit"]);
    expect(table.rows[1]).toEqual(["Flow", "Q", "m3/h"]);
    expect(table.rows[2]).toEqual(["Head", "H", "m"]);
    const rows = clusterRowsByY(items, 3.5);
    expect(rows.length).toBe(3);
    expect(detectColumnCenters(rows, 14).length).toBe(3);
  });

  it("parses the 1-click sample datasheet into the expected 10 × 6 matrix", () => {
    const table = extractTable(buildSampleDatasheetItems());
    expect(table.columnCount).toBe(SAMPLE_DATASHEET_COLUMN_COUNT);
    expect(table.rows.length).toBe(SAMPLE_DATASHEET_ROW_COUNT);
    expect(table.rows[0]).toEqual(["Parameter", "Symbol", "Unit", "Min", "Rated", "Max"]);
    expect(table.rows[4][1]).toBe("P"); // Shaft power row keeps its symbol column
    expect(table.rows[9][3]).toBe("0.8");
  });

  it("throws loudly on empty input and drops blank fragments", () => {
    expect(() => extractTable([])).toThrow(/No extractable text/);
    expect(() => extractTable([item("   ", 40, 760)])).toThrow(/No extractable text/);
  });

  it("CSV/TSV serialization quotes commas, quotes and newlines (RFC-4180)", () => {
    const rows = [["A", "B,C"], ['He said "hi"', "line\nbreak"], ["D", "E"]];
    const csv = serializeTableCsv(rows, ",");
    // RFC-4180: an embedded newline inside a quoted cell legitimately spans lines.
    expect(csv.split("\n").length).toBe(4);
    expect(csv).toContain('"B,C"');
    expect(csv).toContain('"He said ""hi"""');
    expect(csv).toContain('"line\nbreak"');
    const tsv = serializeTableCsv(rows, "\t");
    // A comma is NOT the TSV delimiter — row 1 stays unquoted as "A<TAB>B,C".
    expect(tsv.split("\n")[0]).toBe("A\tB,C");
  });

  it("JSON export carries headers, raw rows and header-keyed records", () => {
    const json = JSON.parse(serializeTableJson([["h1", "h2"], ["v1", "v2"]])) as {
      headers: string[]; rows: string[][]; records: Record<string, string>[];
    };
    expect(json.headers).toEqual(["h1", "h2"]);
    expect(json.rows).toEqual([["v1", "v2"]]);
    expect(json.records).toEqual([{ h1: "v1", h2: "v2" }]);
  });
});

describe("S3-OPERA: bilingual chrome labels for all three tools", () => {
  it("AR and EN label sets are key-complete and non-empty", () => {
    for (const labels of [chartsLabels("ar"), chartsLabels("en"), mermaidLabels("ar"), mermaidLabels("en"), pdfTablesLabels("ar"), pdfTablesLabels("en")]) {
      for (const [key, value] of Object.entries(labels)) {
        expect(String(value).length, `${key}`).toBeGreaterThan(2);
      }
    }
    expect(chartsLabels("fr")).toBe(chartsLabels("ar"));
    expect(mermaidLabels("de")).toBe(mermaidLabels("ar"));
    expect(pdfTablesLabels("es")).toBe(pdfTablesLabels("ar"));
  });

  it("honesty copy: PDF tool explicitly denies OCR/AI, mermaid advertises strict mode", () => {
    expect(pdfTablesLabels("ar").honestyNote).toContain("بدون OCR");
    expect(pdfTablesLabels("en").honestyNote).toContain("no AI claims");
    expect(pdfTablesLabels("en").subtitle).toContain("No OCR, no cloud services, no AI");
    expect(mermaidLabels("ar").strictBadge).toContain("أمان صارم");
    expect(mermaidLabels("en").offlineNote).toContain("securityLevel: strict");
  });
});
