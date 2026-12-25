import { describe, expect, it } from "vitest";
import {
  createEmptyDiagram,
  deserializeDiagram,
  nextEdgeId,
  nextNodeId,
  serializeDiagram,
  validateDiagramModel,
} from "@/domains/free-tools/diagram/diagram-service";
import { DIAGRAM_PRESETS } from "@/domains/free-tools/diagram/presets";
import { DiagramValidationError } from "@/domains/free-tools/diagram/types";

/**
 * Coverage for the Diagram Studio engine (Wave W7): presets, JSON
 * serialization round-trips, validation, and typed failure codes.
 */

const baseNode = { id: "node-1", label: "عقدة", kind: "process" as const, x: 10, y: 20 };

function diagramWith(overrides: Record<string, unknown>): unknown {
  return {
    title: "رسم اختبار",
    nodes: [{ ...baseNode }],
    edges: [],
    ...overrides,
  };
}

function expectCode(payload: unknown, code: string): void {
  try {
    validateDiagramModel(payload);
    expect.fail(`Expected DiagramValidationError with code ${code}`);
  } catch (caught) {
    if (caught instanceof Error && caught.message.startsWith("Expected DiagramValidationError")) throw caught;
    expect(caught).toBeInstanceOf(DiagramValidationError);
    expect((caught as DiagramValidationError).code).toBe(code);
  }
}

describe("presets", () => {
  it("exposes exactly three distinct, valid presets", () => {
    expect(DIAGRAM_PRESETS).toHaveLength(3);
    const ids = DIAGRAM_PRESETS.map((preset) => preset.id);
    expect(new Set(ids).size).toBe(3);
    for (const preset of DIAGRAM_PRESETS) {
      const validated = validateDiagramModel(preset.model);
      expect(validated.title).toBe(preset.model.title);
      expect(validated.nodes.length).toBeGreaterThan(1);
      expect(validated.edges.length).toBeGreaterThan(0);
    }
  });

  it("covers electrical, process, and RCA scenarios with distinct titles", () => {
    const [electrical, process, rca] = DIAGRAM_PRESETS;
    expect(electrical.id).toBe("electrical-single-line");
    expect(process.id).toBe("process-pump-flow");
    expect(rca.id).toBe("reliability-rca-tree");
    expect(new Set(DIAGRAM_PRESETS.map((preset) => preset.model.title)).size).toBe(3);
  });

  it("preset edges always reference existing nodes", () => {
    for (const preset of DIAGRAM_PRESETS) {
      const nodeIds = new Set(preset.model.nodes.map((node) => node.id));
      for (const edge of preset.model.edges) {
        expect(nodeIds.has(edge.source)).toBe(true);
        expect(nodeIds.has(edge.target)).toBe(true);
      }
    }
  });
});

describe("serialization round-trip", () => {
  it("serialize → deserialize restores the model exactly", () => {
    const source = DIAGRAM_PRESETS[2].model;
    const restored = deserializeDiagram(serializeDiagram(source));
    expect(restored).toEqual(source);
  });

  it("produces stable, re-parseable JSON", () => {
    const json = serializeDiagram(DIAGRAM_PRESETS[0].model);
    expect(() => JSON.parse(json)).not.toThrow();
    expect(json).toContain('"title"');
    expect(json).toContain('"nodes"');
    expect(json).toContain('"edges"');
  });
});

describe("validateDiagramModel", () => {
  it("accepts a valid minimal diagram", () => {
    const validated = validateDiagramModel(diagramWith({}));
    expect(validated.nodes).toHaveLength(1);
    expect(validated.edges).toHaveLength(0);
  });

  it("defaults unknown node kinds to process and trims text fields", () => {
    const validated = validateDiagramModel({
      title: "  عنوان  ",
      nodes: [{ id: " node-1 ", label: " نص ", kind: "alien", x: 0, y: -5 }],
      edges: [],
    });
    expect(validated.title).toBe("عنوان");
    expect(validated.nodes[0].id).toBe("node-1");
    expect(validated.nodes[0].label).toBe("نص");
    expect(validated.nodes[0].kind).toBe("process");
  });

  it("rejects bad JSON, bad shapes, empty titles, and nodeless diagrams", () => {
    expect(() => deserializeDiagram("{not json")).toThrowError(DiagramValidationError);
    expectCode(null, "INVALID_SHAPE");
    expectCode([], "INVALID_SHAPE");
    expectCode(diagramWith({ title: "" }), "INVALID_TITLE");
    expectCode(diagramWith({ title: "   " }), "INVALID_TITLE");
    expectCode(diagramWith({ nodes: [] }), "NO_NODES");
  });

  it("rejects malformed nodes", () => {
    expectCode(diagramWith({ nodes: [{ ...baseNode, label: "" }] }), "BAD_NODE");
    expectCode(diagramWith({ nodes: [{ ...baseNode, id: "" }] }), "BAD_NODE");
    expectCode(diagramWith({ nodes: [{ ...baseNode, x: "left" }] }), "BAD_NODE");
    expectCode(diagramWith({ nodes: [{ ...baseNode, y: Number.NaN }] }), "BAD_NODE");
    expectCode(diagramWith({ nodes: [baseNode, { ...baseNode, x: 99 }] }), "DUPLICATE_NODE_ID");
  });

  it("rejects malformed edges and dangling/self/duplicate references", () => {
    const second = { id: "node-2", label: "نهاية", kind: "output" as const, x: 40, y: 60 };
    const edge = { id: "edge-1", source: "node-1", target: "node-2" };
    expectCode(diagramWith({ nodes: [baseNode, second], edges: [{ id: "", source: "node-1", target: "node-2" }] }), "BAD_EDGE");
    expectCode(diagramWith({ nodes: [baseNode, second], edges: [{ ...edge, source: "ghost" }] }), "UNKNOWN_NODE_REF");
    expectCode(diagramWith({ nodes: [baseNode, second], edges: [{ ...edge, target: "ghost" }] }), "UNKNOWN_NODE_REF");
    expectCode(diagramWith({ nodes: [baseNode], edges: [{ ...edge, target: "node-1" }] }), "SELF_LOOP");
    expectCode(
      diagramWith({ nodes: [baseNode, second], edges: [edge, { ...edge, id: "edge-2" }] }),
      "DUPLICATE_EDGE",
    );
    expectCode(
      diagramWith({ nodes: [baseNode, second], edges: [edge, { ...edge, source: "node-2", target: "node-1" }] }),
      "DUPLICATE_EDGE_ID",
    );
  });

  it("supports optional edge labels with graceful null handling", () => {
    const second = { id: "node-2", label: "نهاية", kind: "output" as const, x: 40, y: 60 };
    const validated = validateDiagramModel({
      title: "رسم",
      nodes: [baseNode, second],
      edges: [{ id: "edge-1", source: "node-1", target: "node-2", label: "نعم" }, { id: "edge-2", source: "node-2", target: "node-1", label: null }],
    });
    expect(validated.edges[0].label).toBe("نعم");
    expect(validated.edges[1].label).toBeUndefined();
  });
});

describe("studio helpers", () => {
  it("creates a valid editable empty diagram", () => {
    const model = createEmptyDiagram("رسم جديد");
    expect(model.nodes).toHaveLength(1);
    expect(model.edges).toHaveLength(0);
    expect(validateDiagramModel(model)).toEqual(model);
  });

  it("generates sequential node and edge ids", () => {
    expect(nextNodeId([{ ...baseNode }])).toBe("node-2");
    expect(nextNodeId([{ ...baseNode, id: "node-4" }, { ...baseNode, id: "node-9" }])).toBe("node-10");
    expect(nextNodeId([{ ...baseNode, id: "custom" }])).toBe("node-1");
    expect(nextEdgeId([{ id: "edge-1", source: "node-1", target: "node-2" }])).toBe("edge-2");
    expect(nextEdgeId([])).toBe("edge-1");
  });
});
