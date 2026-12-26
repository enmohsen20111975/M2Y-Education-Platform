import {
  GATE_INPUT_COUNT,
  GATE_OUTPUT_COUNT,
  GATE_OUTPUT_LABELS,
  LOGIC_NODE_TYPES,
  LogicValidationError,
  type LogicCircuitModel,
  type LogicNodeModel,
  type LogicNodeType,
  type LogicValidationErrorCode,
  type TruthTable,
  type TruthTableRow,
} from "./types";

/**
 * Pure combinational logic engine for the digital logic simulator
 * (P2-Pro-Tools wave). Validates circuits, evaluates gates, and generates
 * exact truth tables. No dependencies, no state — every failure is loud and
 * typed (Constitution §11.6).
 */

const MAX_NODES = 120;
const MAX_WIRES = 400;
/** 2^inputs cap: truth tables beyond 8 inputs are refused, not truncated. */
const MAX_TRUTH_INPUTS = 8;

function fail(code: LogicValidationErrorCode, message: string): never {
  throw new LogicValidationError(code, message);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNodeType(value: unknown): value is LogicNodeType {
  return typeof value === "string" && (LOGIC_NODE_TYPES as readonly string[]).includes(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

/** Validates an unknown payload into a safe LogicCircuitModel (deep, typed). */
export function validateLogicCircuit(input: unknown): LogicCircuitModel {
  if (!isRecord(input)) fail("BAD_SHAPE", "الدائرة غير صالحة: البنية غير معروفة.");
  const name = typeof input.name === "string" && input.name.trim() ? input.name.trim().slice(0, 80) : "دائرة منطقية";
  if (!Array.isArray(input.nodes) || input.nodes.length === 0) fail("EMPTY_CIRCUIT", "الدائرة تحتاج عقدة واحدة على الأقل.");
  if (input.nodes.length > MAX_NODES) fail("BAD_NODE", `عدد العقد يتجاوز الحد (${MAX_NODES}).`);

  const nodes: LogicNodeModel[] = [];
  const seenNodes = new Set<string>();
  for (const raw of input.nodes) {
    if (!isRecord(raw)) fail("BAD_NODE", "عقدة غير معروفة في الدائرة.");
    const id = typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : "";
    if (!id) fail("BAD_NODE", "كل عقدة تحتاج معرّفاً غير فارغ.");
    if (seenNodes.has(id)) fail("DUPLICATE_NODE_ID", `معرّف العقدة مكرر: ${id}.`);
    seenNodes.add(id);
    if (!isNodeType(raw.type)) fail("BAD_NODE", `نوع عقدة غير مدعوم: ${String(raw.type)}.`);
    if (!isFiniteNumber(raw.x) || !isFiniteNumber(raw.y)) fail("BAD_NODE", `موضع العقدة ${id} يجب أن يكون رقماً محدوداً.`);
    nodes.push({
      id,
      type: raw.type,
      label: typeof raw.label === "string" && raw.label.trim() ? raw.label.trim().slice(0, 40) : raw.type,
      x: raw.x,
      y: raw.y,
    });
  }
  if (!nodes.some((node) => node.type === "INPUT")) fail("NO_IO", "الدائرة تحتاج مُدخلاً (INPUT) واحداً على الأقل.");
  if (!nodes.some((node) => node.type === "OUTPUT")) fail("NO_IO", "الدائرة تحتاج مخرجاً (OUTPUT) واحداً على الأقل.");

  const wires = [];
  const seenWires = new Set<string>();
  const occupiedPorts = new Set<string>();
  const nodeById = new Map(nodes.map((node) => [node.id, node] as const));
  if (!Array.isArray(input.wires)) fail("BAD_WIRE", "قائمة الأسلاك مفقودة.");
  for (const raw of input.wires) {
    if (!isRecord(raw)) fail("BAD_WIRE", "سلك غير معروف.");
    const id = typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : "";
    if (!id) fail("BAD_WIRE", "كل سلك يحتاج معرّفاً.");
    if (seenWires.has(id)) fail("DUPLICATE_WIRE", `معرّف السلك مكرر: ${id}.`);
    const from = typeof raw.from === "string" ? raw.from : "";
    const to = typeof raw.to === "string" ? raw.to : "";
    const toPort = raw.toPort;
    const source = nodeById.get(from);
    const target = nodeById.get(to);
    if (!source) fail("UNKNOWN_NODE_REF", `سلك ${id}: مصدر غير موجود (${from}).`);
    if (!target) fail("UNKNOWN_NODE_REF", `سلك ${id}: هدف غير موجود (${to}).`);
    if (source === target) fail("SELF_LOOP", `سلك ${id}: لا يمكن ربط العقدة بنفسها.`);
    if (!isFiniteNumber(toPort) || !Number.isInteger(toPort) || toPort < 0 || toPort >= GATE_INPUT_COUNT[target.type]) {
      fail("BAD_WIRE", `سلك ${id}: منفذ الإدخال ${String(toPort)} غير موجود على ${target.type}.`);
    }
    if (GATE_OUTPUT_COUNT[source.type] < 1) fail("BAD_WIRE", `سلك ${id}: العقدة ${from} (${source.type}) بلا مخارج.`);
    const portKey = `${to}:${toPort}`;
    if (occupiedPorts.has(portKey)) fail("PORT_OCCUPIED", `منفذ الإدخال ${toPort} للعقدة ${to} مشغول مسبقاً.`);
    occupiedPorts.add(portKey);
    seenWires.add(id);
    wires.push({ id, from, to, toPort });
  }
  if (wires.length > MAX_WIRES) fail("BAD_WIRE", `عدد الأسلاك يتجاوز الحد (${MAX_WIRES}).`);
  return { name, nodes, wires };
}

/** Canonical INPUT nodes in declaration order. */
function inputNodes(nodes: readonly LogicNodeModel[]): LogicNodeModel[] {
  return nodes.filter((node) => node.type === "INPUT");
}

/** Canonical OUTPUT nodes in declaration order. */
function outputNodes(nodes: readonly LogicNodeModel[]): LogicNodeModel[] {
  return nodes.filter((node) => node.type === "OUTPUT");
}

/** Evaluates one gate of a known type given its input values. */
export function evaluateGate(type: LogicNodeType, inputs: readonly boolean[]): boolean[] {
  const needed = GATE_INPUT_COUNT[type];
  if (inputs.length !== needed) throw new LogicValidationError("BAD_WIRE", `البوابة ${type} تحتاج ${needed} مدخلاً.`);
  const a = inputs[0] ?? false;
  const b = inputs[1] ?? false;
  const c = inputs[2] ?? false;
  switch (type) {
    case "INPUT": return [a];
    case "AND": return [a && b];
    case "OR": return [a || b];
    case "NOT": return [!a];
    case "NAND": return [!(a && b)];
    case "NOR": return [!(a || b)];
    case "XOR": return [a !== b];
    case "XNOR": return [a === b];
    case "HALF_ADDER": return [a !== b, a && b];
    case "FULL_ADDER": return [(a !== b) !== c, (a && b) || (c && (a !== b))];
    case "OUTPUT": return [];
  }
}

/**
 * Kahn topological order over wires (from → to); INPUT nodes come first
 * naturally (no fan-in). Throws FEEDBACK_LOOP when a cycle blocks ordering.
 */
function topologicalOrder(circuit: LogicCircuitModel): string[] {
  const indegree = new Map<string, number>(circuit.nodes.map((node) => [node.id, 0] as const));
  const adjacency = new Map<string, string[]>();
  for (const wire of circuit.wires) {
    if (!adjacency.has(wire.from)) adjacency.set(wire.from, []);
    adjacency.get(wire.from)!.push(wire.to);
    indegree.set(wire.to, (indegree.get(wire.to) ?? 0) + 1);
  }
  const queue = circuit.nodes.filter((node) => (indegree.get(node.id) ?? 0) === 0).map((node) => node.id);
  const order: string[] = [];
  while (queue.length > 0) {
    const id = queue.shift()!;
    order.push(id);
    for (const next of adjacency.get(id) ?? []) {
      const remaining = (indegree.get(next) ?? 0) - 1;
      indegree.set(next, remaining);
      if (remaining === 0) queue.push(next);
    }
  }
  if (order.length !== circuit.nodes.length) {
    fail("FEEDBACK_LOOP", "الدائرة تحتوي حلقة تغذية راجعة — لا يمكن ترتيبها طوبولوجياً.");
  }
  // Deterministic stability: follow node declaration order within the DAG.
  return circuit.nodes.map((node) => node.id).filter((id) => order.includes(id));
}

/**
 * Solves the circuit for one input assignment with a single topological pass
 * — deterministic, no recomputation. Feedback loops fail loudly (Constitution
 * §11.6).
 */
export function solveCircuit(circuit: LogicCircuitModel, inputValues: Record<string, boolean>): Record<string, boolean[]> {
  const nodeById = new Map(circuit.nodes.map((node) => [node.id, node] as const));
  const fanIn = new Map<string, Array<{ from: string; toPort: number }>>();
  for (const wire of circuit.wires) {
    if (!fanIn.has(wire.to)) fanIn.set(wire.to, []);
    fanIn.get(wire.to)!.push({ from: wire.from, toPort: wire.toPort });
  }

  const values = new Map<string, boolean[]>();
  for (const id of topologicalOrder(circuit)) {
    const node = nodeById.get(id)!;
    if (node.type === "INPUT") {
      values.set(id, [inputValues[id] ?? false]);
      continue;
    }
    const upstream = fanIn.get(id) ?? [];
    if (upstream.length !== GATE_INPUT_COUNT[node.type]) {
      fail("BAD_WIRE", `البوابة ${node.label} (${node.type}) تحتاج ${GATE_INPUT_COUNT[node.type]} مدخلاً موصولاً.`);
    }
    const inputs = upstream.map((entry) => {
      const source = values.get(entry.from)!;
      const index = Math.min(entry.toPort, source.length - 1);
      return source[index];
    });
    values.set(id, evaluateGate(node.type, inputs));
  }

  const solved: Record<string, boolean[]> = {};
  for (const node of circuit.nodes) {
    if (node.type === "OUTPUT") {
      const upstream = fanIn.get(node.id) ?? [];
      const source = upstream[0] ? values.get(upstream[0].from) : undefined;
      solved[node.id] = [source ? source[upstream[0].toPort] ?? false : false];
    } else {
      solved[node.id] = values.get(node.id) ?? [false];
    }
  }
  return solved;
}

function requireAcyclic(circuit: LogicCircuitModel): void {
  // Kahn-style DFS cycle detection over wires (wires: from → to).
  const adjacency = new Map<string, string[]>();
  for (const wire of circuit.wires) {
    if (!adjacency.has(wire.from)) adjacency.set(wire.from, []);
    adjacency.get(wire.from)!.push(wire.to);
  }
  const state = new Map<string, 0 | 1 | 2>();
  const visit = (id: string): void => {
    const status = state.get(id) ?? 0;
    if (status === 1) fail("FEEDBACK_LOOP", `الدائرة تحتوي حلقة تغذية راجعة عبر ${id}.`);
    if (status === 2) return;
    state.set(id, 1);
    for (const next of adjacency.get(id) ?? []) visit(next);
    state.set(id, 2);
  };
  for (const node of circuit.nodes) visit(node.id);
}

/** Generates the complete truth table for a validated circuit (≤8 inputs). */
export function generateTruthTable(circuit: LogicCircuitModel): TruthTable {
  requireAcyclic(circuit);
  const inputs = inputNodes(circuit.nodes);
  const outputs = outputNodes(circuit.nodes);
  if (inputs.length === 0) fail("NO_IO", "جدول الحقيقة يحتاج مُدخلاً واحداً على الأقل.");
  if (inputs.length > MAX_TRUTH_INPUTS) fail("BAD_NODE", `جدول الحقيقة محدود بـ${MAX_TRUTH_INPUTS} مداخل (المطلوب ${inputs.length}).`);
  const inputLabels = inputs.map((node) => node.label);
  const outputLabels = outputs.map((node) => node.label);
  const rows: TruthTableRow[] = [];
  const total = 2 ** inputs.length;
  for (let mask = 0; mask < total; mask += 1) {
    const inputValues: Record<string, boolean> = {};
    const row: boolean[] = [];
    for (let bit = 0; bit < inputs.length; bit += 1) {
      const value = Boolean((mask >> (inputs.length - 1 - bit)) & 1);
      inputValues[inputs[bit].id] = value;
      row.push(value);
    }
    const solved = solveCircuit(circuit, inputValues);
    rows.push({ inputs: row, outputs: outputs.map((node) => solved[node.id]?.[0] ?? false) });
  }
  return { inputLabels, outputLabels, rows };
}

export { GATE_INPUT_COUNT, GATE_OUTPUT_COUNT, GATE_OUTPUT_LABELS };
