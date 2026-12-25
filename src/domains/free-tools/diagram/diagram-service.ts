import {
  DIAGRAM_NODE_KINDS,
  DiagramValidationError,
  type DiagramEdgeModel,
  type DiagramModel,
  type DiagramNodeKind,
  type DiagramNodeModel,
  type DiagramValidationErrorCode,
} from "./types";

/**
 * Canonical validation + JSON serialization for the free Diagram Studio
 * (Wave W7). Every import/round-trip passes through here — invalid diagrams
 * fail loudly with typed codes (Constitution §11.6: no silent repair).
 */

const MAX_TITLE = 120;
const MAX_LABEL = 80;
const MAX_NODES = 200;
const MAX_EDGES = 400;

function fail(code: DiagramValidationErrorCode, message: string): never {
  throw new DiagramValidationError(code, message);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isNodeKind(value: unknown): value is DiagramNodeKind {
  return typeof value === "string" && DIAGRAM_NODE_KINDS.includes(value as DiagramNodeKind);
}

function requiredText(value: unknown, max: number): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    return "";
  }
  return value.trim().slice(0, max);
}

/** Validates an unknown payload into a safe DiagramModel (deep, typed). */
export function validateDiagramModel(input: unknown): DiagramModel {
  if (!isRecord(input)) {
    fail("INVALID_SHAPE", "الرسم غير صالح: البنية غير معروفة.");
  }
  const title = requiredText(input.title, MAX_TITLE);
  if (title.length === 0) {
    fail("INVALID_TITLE", "الرسم يحتاج عنواناً غير فارغ.");
  }
  if (!Array.isArray(input.nodes) || input.nodes.length === 0) {
    fail("NO_NODES", "الرسم يحتاج عقدة واحدة على الأقل.");
  }
  if (input.nodes.length > MAX_NODES) {
    fail("BAD_NODE", `عدد العقد يتجاوز الحد (${MAX_NODES}).`);
  }

  const nodes: DiagramNodeModel[] = [];
  const nodeIds = new Set<string>();
  for (const raw of input.nodes) {
    if (!isRecord(raw)) {
      fail("BAD_NODE", "عقدة غير صالحة داخل الرسم.");
    }
    const id = requiredText(raw.id, 60);
    const label = requiredText(raw.label, MAX_LABEL);
    if (id.length === 0 || label.length === 0) {
      fail("BAD_NODE", "كل عقدة تحتاج معرّفاً واسم غير فارغ.");
    }
    if (nodeIds.has(id)) {
      fail("DUPLICATE_NODE_ID", `معرّف عقدة مكرر: ${id}`);
    }
    if (!isFiniteNumber(raw.x) || !isFiniteNumber(raw.y)) {
      fail("BAD_NODE", `إحداثيات العقدة ${id} يجب أن تكون أرقاماً.`);
    }
    nodeIds.add(id);
    nodes.push({
      id,
      label,
      kind: isNodeKind(raw.kind) ? raw.kind : "process",
      x: raw.x,
      y: raw.y,
    });
  }

  const edges: DiagramEdgeModel[] = [];
  if (input.edges !== undefined) {
    if (!Array.isArray(input.edges)) {
      fail("BAD_EDGE", "الوصلات يجب أن تكون قائمة.");
    }
    if (input.edges.length > MAX_EDGES) {
      fail("BAD_EDGE", `عدد الوصلات يتجاوز الحد (${MAX_EDGES}).`);
    }
    const edgeIds = new Set<string>();
    const pairs = new Set<string>();
    for (const raw of input.edges) {
      if (!isRecord(raw)) {
        fail("BAD_EDGE", "وصلة غير صالحة داخل الرسم.");
      }
      const id = requiredText(raw.id, 60);
      const source = requiredText(raw.source, 60);
      const target = requiredText(raw.target, 60);
      if (id.length === 0 || source.length === 0 || target.length === 0) {
        fail("BAD_EDGE", "كل وصلة تحتاج معرّفاً ونقطة بداية ونهاية.");
      }
      if (edgeIds.has(id)) {
        fail("DUPLICATE_EDGE_ID", `معرّف وصلة مكرر: ${id}`);
      }
      if (!nodeIds.has(source) || !nodeIds.has(target)) {
        fail("UNKNOWN_NODE_REF", `وصلة تشير إلى عقدة غير موجودة: ${source} → ${target}`);
      }
      if (source === target) {
        fail("SELF_LOOP", `وصلة من عقدة إلى نفسها غير مسموحة: ${source}`);
      }
      const pair = `${source}->${target}`;
      if (pairs.has(pair)) {
        fail("DUPLICATE_EDGE", `وصلة مكررة بين العقدتين: ${pair}`);
      }
      edgeIds.add(id);
      pairs.add(pair);
      const label = raw.label === undefined || raw.label === null ? undefined : requiredText(raw.label, 40);
      edges.push({ id, source, target, ...(label && label.length > 0 ? { label } : {}) });
    }
  }

  return { title, nodes, edges };
}

/** Serializes a model to pretty JSON (export contract). */
export function serializeDiagram(model: DiagramModel): string {
  return JSON.stringify({ title: model.title, nodes: model.nodes, edges: model.edges }, null, 2);
}

/** Parses + validates a JSON string into a DiagramModel (import contract). */
export function deserializeDiagram(json: string): DiagramModel {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    fail("BAD_JSON", "نص JSON غير صالح — لا يمكن قراءة الرسم.");
  }
  return validateDiagramModel(parsed);
}

/** Empty editable diagram skeleton for the studio's "clear" action. */
export function createEmptyDiagram(title: string): DiagramModel {
  return validateDiagramModel({ title, nodes: [{ id: "node-1", label: "عقدة جديدة", kind: "process", x: 80, y: 120 }], edges: [] });
}

/** Generates the next free node id (`node-N`) for interactive adds. */
export function nextNodeId(nodes: readonly DiagramNodeModel[]): string {
  let max = 0;
  for (const node of nodes) {
    const match = /^node-(\d+)$/.exec(node.id);
    if (match) max = Math.max(max, Number.parseInt(match[1], 10));
  }
  return `node-${max + 1}`;
}

/** Generates the next free edge id (`edge-N`) for interactive connects. */
export function nextEdgeId(edges: readonly DiagramEdgeModel[]): string {
  let max = 0;
  for (const edge of edges) {
    const match = /^edge-(\d+)$/.exec(edge.id);
    if (match) max = Math.max(max, Number.parseInt(match[1], 10));
  }
  return `edge-${max + 1}`;
}
