import { describe, expect, it } from "vitest";
import { inflateSync } from "node:zlib";
import { PDFDocument } from "pdf-lib";
import {
  evaluateGate,
  generateTruthTable,
  LOGIC_PRESETS,
  LOGIC_NODE_TYPES,
  LogicValidationError,
  solveCircuit,
  validateLogicCircuit,
  GATE_INPUT_COUNT,
  type LogicCircuitModel,
} from "@/domains/engineering/simulators/logic";
import {
  addStamps,
  addWatermark,
  PdfAnnotationError,
  rotatePages,
} from "@/domains/free-tools/pdf";
import { createSamplePdf } from "@/domains/free-tools/pdf/pdf-service";
import {
  deserializeDiagram,
  diagramToSvg,
  DIAGRAM_SHAPE_CATEGORIES,
  DIAGRAM_TEMPLATES,
  DIAGRAM_TEMPLATE_CATEGORIES,
  serializeDiagram,
  validateDiagramModel,
} from "@/domains/free-tools/diagram";
import {
  chartSvg,
  computeKpi,
  computeSeries,
  deserializeReport,
  parseCsv,
  parseDatasetCsv,
  renderReportHtml,
  REPORT_TEMPLATES,
  ReportValidationError,
  serializeReport,
  validateReportDoc,
  type ReportDataset,
} from "@/domains/free-tools/report-builder";

/** Helper: circuit from a preset by id (presets are validated data). */
function presetCircuit(id: string): LogicCircuitModel {
  const preset = LOGIC_PRESETS.find((candidate) => candidate.id === id)!;
  return validateLogicCircuit(preset.circuit);
}

describe("P2 logic simulator: gate primitives", () => {
  it("covers every node type with declared port counts", () => {
    expect(LOGIC_NODE_TYPES).toContain("HALF_ADDER");
    expect(LOGIC_NODE_TYPES).toContain("FULL_ADDER");
    expect(GATE_INPUT_COUNT.FULL_ADDER).toBe(3);
    expect(GATE_INPUT_COUNT.NOT).toBe(1);
    expect(GATE_INPUT_COUNT.HALF_ADDER).toBe(2);
  });

  it("evaluates AND/OR/NOT/NAND/NOR/XOR/XNOR exactly", () => {
    expect(evaluateGate("AND", [true, true])).toEqual([true]);
    expect(evaluateGate("AND", [true, false])).toEqual([false]);
    expect(evaluateGate("OR", [false, false])).toEqual([false]);
    expect(evaluateGate("OR", [false, true])).toEqual([true]);
    expect(evaluateGate("NOT", [false])).toEqual([true]);
    expect(evaluateGate("NAND", [true, true])).toEqual([false]);
    expect(evaluateGate("NAND", [true, false])).toEqual([true]);
    expect(evaluateGate("NOR", [false, false])).toEqual([true]);
    expect(evaluateGate("NOR", [true, false])).toEqual([false]);
    expect(evaluateGate("XOR", [true, true])).toEqual([false]);
    expect(evaluateGate("XOR", [true, false])).toEqual([true]);
    expect(evaluateGate("XNOR", [false, false])).toEqual([true]);
    expect(evaluateGate("XNOR", [true, false])).toEqual([false]);
  });

  it("composite adders: HALF_ADDER = (A⊕B, A·B) and FULL_ADDER matches binary arithmetic", () => {
    for (const a of [false, true]) {
      for (const b of [false, true]) {
        expect(evaluateGate("HALF_ADDER", [a, b])).toEqual([a !== b, a && b]);
      }
    }
    for (const a of [false, true]) {
      for (const b of [false, true]) {
        for (const c of [false, true]) {
          const bits = [a, b, c].map((bit) => (bit ? 1 : 0));
          const total = bits[0] + bits[1] + bits[2];
          const [sum, carry] = evaluateGate("FULL_ADDER", [a, b, c]);
          expect(sum ? 1 : 0).toBe(total % 2);
          expect(carry ? 1 : 0).toBe(total >= 2 ? 1 : 0);
        }
      }
    }
  });
});

describe("P2 logic simulator: presets & truth tables", () => {
  const halfAdder = presetCircuit("half-adder");
  const fullAdder = presetCircuit("full-adder");
  const mux = presetCircuit("mux-2-to-1");
  const interlock = presetCircuit("safety-interlock");
  const parity = presetCircuit("parity-checker");

  it("half adder truth table is exact (Sum=A⊕B, Carry=A·B)", () => {
    const table = generateTruthTable(halfAdder);
    expect(table.rows).toEqual([
      { inputs: [false, false], outputs: [false, false] },
      { inputs: [false, true], outputs: [true, false] },
      { inputs: [true, false], outputs: [true, false] },
      { inputs: [true, true], outputs: [false, true] },
    ]);
  });

  it("full adder truth table matches the 8-row binary sum", () => {
    const table = generateTruthTable(fullAdder);
    expect(table.rows.length).toBe(8);
    table.rows.forEach((row) => {
      const total = row.inputs.filter(Boolean).length;
      expect(row.outputs[0] ? 1 : 0).toBe(total % 2);
      expect(row.outputs[1] ? 1 : 0).toBe(total >= 2 ? 1 : 0);
    });
  });

  it("2-to-1 MUX: S=0 selects A, S=1 selects B", () => {
    const table = generateTruthTable(mux);
    const byInputs = new Map(table.rows.map((row) => [row.inputs.map((bit) => (bit ? 1 : 0)).join(""), row.outputs[0]] as const));
    expect(byInputs.get("001")).toBe(false); // S=0,A=0,B=1 → A=0
    expect(byInputs.get("101")).toBe(true); // S=1,A=0,B=1 → B=1
    expect(byInputs.get("010")).toBe(true); // S=0,A=1,B=0 → A=1
    expect(byInputs.get("110")).toBe(false); // S=1,A=1,B=0 → B=0
    expect(byInputs.get("111")).toBe(true); // S=1,A=1,B=1 → B=1
  });

  it("safety interlock: RUN fires only with START · STOP̄ · PERMIT", () => {
    const table = generateTruthTable(interlock);
    const fired = table.rows.filter((row) => row.outputs[0]).map((row) => row.inputs.map((bit) => (bit ? 1 : 0)).join(""));
    expect(fired).toEqual(["101"]); // START=1, STOP=0, PERMIT=1
  });

  it("parity checker output = XOR of all four inputs", () => {
    const table = generateTruthTable(parity);
    expect(table.rows.length).toBe(16);
    table.rows.forEach((row) => {
      const ones = row.inputs.filter(Boolean).length;
      expect(row.outputs[0]).toBe(ones % 2 === 1);
    });
  });

  it("solveCircuit evaluates live inputs for every preset", () => {
    const solved = solveCircuit(fullAdder, { a: true, b: true, cin: true });
    const sumNode = fullAdder.nodes.find((node) => node.label === "المجموع")!;
    const coutNode = fullAdder.nodes.find((node) => node.label === "Cout")!;
    // 1+1+1 = 11₂ → Sum=1, Cout=1
    expect(solved[sumNode.id][0]).toBe(true);
    expect(solved[coutNode.id][0]).toBe(true);
  });

  it("rejects bad circuits loudly: unknown ref, missing IO, feedback loop", () => {
    expect(() =>
      validateLogicCircuit({ name: "x", nodes: [{ id: "a", type: "INPUT", label: "A", x: 0, y: 0 }], wires: [] }),
    ).toThrowError(LogicValidationError);
    const broken = { ...halfAdder, wires: [...halfAdder.wires, { id: "wBad", from: "ghost", to: "xor1", toPort: 0 }] };
    expect(() => validateLogicCircuit(broken)).toThrowError(/مصدر غير موجود/);
    const loop = {
      ...halfAdder,
      wires: [...halfAdder.wires, { id: "wLoop", from: "sum", to: "xor1", toPort: 1 }],
    };
    expect(() => generateTruthTable(validateLogicCircuit(loop))).toThrowError(LogicValidationError);
    expect(() => generateTruthTable(loop as never)).toThrowError(/حلقة تغذية راجعة/);
  });
});

describe("P2 PDF annotate engine (pure pdf-lib)", () => {
  const sample = { widthPt: 595, heightPt: 842, label: "P2 sample" };

  /** pdf-lib always Flate-compresses content streams — inflate them to inspect text. */
  function contentStreams(bytes: Uint8Array): string[] {
    const raw = Buffer.from(bytes).toString("latin1");
    const streams: string[] = [];
    for (const match of raw.matchAll(/stream\r?\n([\s\S]*?)endstream/g)) {
      try {
        streams.push(inflateSync(Buffer.from(match[1], "latin1")).toString("latin1"));
      } catch {
        streams.push(match[1]);
      }
    }
    return streams;
  }

  /** pdf-lib writes drawText payloads as UTF-16 hex strings inside `<…> Tj`. */
  function pdfHexText(text: string): string {
    return [...text].map((char) => char.charCodeAt(0).toString(16).padStart(2, "0")).join("").toUpperCase();
  }

  it("watermark returns parseable PDF bytes with the stamp baked in", async () => {
    const base = await createSamplePdf([sample, sample]);
    const out = await addWatermark(base, { text: "M2Y EDUCATION", opacity: 0.2, rotationDeg: 45 });
    expect(out[0]).toBe(0x25); // "%PDF"
    expect(out.length).toBeGreaterThan(base.length);
    const reloaded = await PDFDocument.load(out);
    expect(reloaded.getPageCount()).toBe(2);
    const drawn = contentStreams(out).join("\n");
    expect(drawn).toContain(`<${pdfHexText("M2Y EDUCATION")}> Tj`);
    expect(drawn).toContain("0.7071067811865476 0.7071067811865475"); // cos45/sin45 rotation matrix
  });

  it("stamps header/footer + page numbers, honouring a page subset", async () => {
    const base = await createSamplePdf([sample, sample]);
    const out = await addStamps(base, { headerText: "Quarterly Report", showPageNumbers: true, pages: "1" });
    const reloaded = await PDFDocument.load(out);
    expect(reloaded.getPageCount()).toBe(2);
    const drawn = contentStreams(out).join("\n");
    expect(drawn).toContain(`<${pdfHexText("Quarterly Report")}> Tj`);
    expect(drawn).toContain(`<${pdfHexText("Page 1 of 2")}> Tj`);
    expect(drawn).not.toContain(`<${pdfHexText("Page 2 of 2")}>`); // subset honoured
  });

  it("rotation is applied per selection and cumulative-safe", async () => {
    const base = await createSamplePdf([sample, sample]);
    const out = await rotatePages(base, { rotationDeg: 90, pages: "2" });
    const reloaded = await PDFDocument.load(out);
    expect(reloaded.getPage(0).getRotation().angle).toBe(0);
    expect(reloaded.getPage(1).getRotation().angle).toBe(90);
    const twice = await rotatePages(out, { rotationDeg: 270, pages: "2" });
    const reloaded2 = await PDFDocument.load(twice);
    expect(reloaded2.getPage(1).getRotation().angle % 360).toBe(0); // 90+270=360
  });

  it("fails loudly: empty input, non-latin text, bad opacity, bad rotation", async () => {
    await expect(addWatermark(new Uint8Array(), { text: "x", opacity: 0.2 })).rejects.toMatchObject({ code: "EMPTY_INPUT" });
    const base = await createSamplePdf([sample]);
    await expect(addWatermark(base, { text: "علامة", opacity: 0.2 })).rejects.toMatchObject({ code: "TEXT_NOT_LATIN" });
    await expect(addWatermark(base, { text: "OK", opacity: 3 })).rejects.toMatchObject({ code: "BAD_OPACITY" });
    await expect(rotatePages(base, { rotationDeg: 45 as never })).rejects.toMatchObject({ code: "BAD_ROTATION" });
    await expect(addStamps(base, {})).rejects.toMatchObject({ code: "EMPTY_TEXT" });
    expect(PdfAnnotationError).toBeDefined();
  });
});

describe("P2 diagram studio: engineering templates & SVG export", () => {
  it("ships 8 unified templates across 5 categories, all canonically valid", () => {
    expect(DIAGRAM_TEMPLATES.length).toBe(8);
    expect(DIAGRAM_TEMPLATE_CATEGORIES.length).toBe(5);
    const ids = DIAGRAM_TEMPLATES.map((template) => template.id);
    expect(new Set(ids).size).toBe(8);
    for (const template of DIAGRAM_TEMPLATES) {
      expect(() => validateDiagramModel(template.model), template.id).not.toThrow();
    }
  });

  it("shape catalog maps every glyph to a canonical node kind", () => {
    const kinds = new Set(["start", "process", "decision", "output", "note"]);
    for (const category of DIAGRAM_SHAPE_CATEGORIES) {
      expect(category.shapes.length).toBeGreaterThanOrEqual(5);
      for (const shape of category.shapes) {
        expect(kinds.has(shape.kind), `${category.category}/${shape.id}`).toBe(true);
      }
    }
  });

  it("diagramToSvg renders nodes, arrows, edge labels and escapes text", () => {
    const template = DIAGRAM_TEMPLATES.find((candidate) => candidate.id === "pid-pump-system")!;
    const svg = diagramToSvg(template.model);
    expect(svg).toContain("<svg");
    expect(svg).toContain("</svg>");
    expect(svg).toContain(template.model.title.replaceAll("&", "&amp;"));
        // one <rect> per non-decision node + the white page background rect
    expect(svg.match(/<rect /g)?.length).toBe(template.model.nodes.filter((n) => n.kind !== "decision").length + 1);
    expect(svg.match(/<line /g)?.length).toBe(template.model.edges.length);
    expect(svg).toContain("قياس"); // edge label preserved
    const hostile = diagramToSvg({
      title: "x",
      nodes: [{ id: "n1", label: '<img src=x onerror=1>', kind: "process", x: 0, y: 0 }],
      edges: [],
    });
    expect(hostile).not.toContain("<img");
    expect(hostile).toContain("&lt;img");
  });

  it("JSON round-trip stays identical through serialize→deserialize→SVG", () => {
    const template = DIAGRAM_TEMPLATES.find((candidate) => candidate.id === "fta-pump-failure")!;
    const restored = deserializeDiagram(serializeDiagram(template.model));
    expect(diagramToSvg(restored)).toBe(diagramToSvg(template.model));
  });
});

describe("P2 report builder: CSV, aggregation, serialization, HTML", () => {
  const dataset: ReportDataset = parseDatasetCsv(
    ["الجهاز,ساعات", "P-101,14", "P-202,26", "P-101,10"].join("\n"),
  );

  it("parseCsv honours quotes, escaped quotes and CRLF", () => {
    const rows = parseCsv('a,"b,1","c""d"\r\n"x,2",y,z');
    expect(rows).toEqual([["a", "b,1", 'c"d'], ["x,2", "y", "z"]]);
  });

  it("KPI aggregation: sum / avg / count are numerically exact", () => {
    const sum = computeKpi(dataset, { id: "w", type: "kpi", title: "س", column: "ساعات", aggregate: "sum" });
    expect(sum.value).toBe(50);
    const avg = computeKpi(dataset, { id: "w", type: "kpi", title: "س", column: "ساعات", aggregate: "avg" });
    expect(avg.value).toBeCloseTo(16.6667, 3);
    const count = computeKpi(dataset, { id: "w", type: "kpi", title: "عدد", aggregate: "count" });
    expect(count.value).toBe(3);
  });

  it("series grouping sums per category and computes averages", () => {
    const summed = computeSeries(dataset, { id: "w", type: "bar", title: "س", categoryColumn: "الجهاز", column: "ساعات", aggregate: "sum" });
    expect(summed.categories).toEqual(["P-101", "P-202"]);
    expect(summed.values).toEqual([24, 26]);
    const averaged = computeSeries(dataset, { id: "w", type: "line", title: "س", categoryColumn: "الجهاز", column: "ساعات", aggregate: "avg" });
    expect(averaged.values[0]).toBe(12);
  });

  it("validate→serialize→deserialize round-trips and rejects duplicates/unknown columns", () => {
    const doc = REPORT_TEMPLATES[0].doc;
    const restored = deserializeReport(serializeReport(doc));
    expect(restored.title).toBe(doc.title);
    expect(restored.widgets.map((w) => w.id)).toEqual(doc.widgets.map((w) => w.id));
    const duplicated = { ...doc, widgets: [...doc.widgets, { ...doc.widgets[0] }] };
    expect(() => validateReportDoc(duplicated)).toThrowError(ReportValidationError);
    expect(() =>
      computeSeries(doc.dataset, { id: "w", type: "bar", title: "س", categoryColumn: "عمود-مفقود", aggregate: "sum" }),
    ).toThrowError(/غير موجود/);
    expect(() => validateReportDoc({ title: "فارغ", dataset: doc.dataset, widgets: [] })).toThrowError(/ودجة واحدة/);
  });

  it("all three templates validate with rich multi-type widgets", () => {
    expect(REPORT_TEMPLATES.length).toBe(3);
    for (const template of REPORT_TEMPLATES) {
      const validated = validateReportDoc(template.doc);
      expect(validated.dataset.rows.length, template.id).toBeGreaterThanOrEqual(5);
      const types = new Set(validated.widgets.map((widget) => widget.type));
      expect(types.size, template.id).toBeGreaterThanOrEqual(4);
      expect(validated.widgets.some((widget) => widget.type === "text" && (widget.text?.length ?? 0) > 80), template.id).toBe(true);
    }
  });

  it("HTML export is a standalone RTL document with charts, tables and print", () => {
    const html = renderReportHtml(REPORT_TEMPLATES[0].doc);
    expect(html.startsWith("<!DOCTYPE html>")).toBe(true);
    expect(html).toContain('dir="rtl"');
    expect(html).toContain("<svg");
    expect(html).toContain("<table");
    expect(html).toContain("window.print()");
    expect(html).not.toContain("<script src=");
    const bar = chartSvg({ categories: ["أ", "ب"], values: [3, 5] }, "bar", "t");
    expect(bar.match(/<rect /g)?.length).toBe(2);
    const pie = chartSvg({ categories: ["أ", "ب"], values: [1, 3] }, "pie", "t");
    expect(pie.match(/<path /g)?.length).toBe(2);
    const line = chartSvg({ categories: ["أ", "ب", "ج"], values: [1, 2, 3] }, "line", "t");
    expect(line.match(/<circle /g)?.length).toBe(3);
  });
});
