/**
 * Canonical model of the digital logic simulator (P2-Pro-Tools wave, adapted
 * from EngiSuite-Analytics LogicSimulatorPage). Framework-agnostic data only:
 * the UI renders nodes/wires, tests and the truth-table generator speak this
 * vocabulary. Zero dependencies.
 */

/** Supported combinational node types (gates + I/O + composite blocks). */
export const LOGIC_NODE_TYPES = [
  "INPUT",
  "OUTPUT",
  "AND",
  "OR",
  "NOT",
  "NAND",
  "NOR",
  "XOR",
  "XNOR",
  "HALF_ADDER",
  "FULL_ADDER",
] as const;
export type LogicNodeType = (typeof LOGIC_NODE_TYPES)[number];

export const GATE_INPUT_COUNT: Record<LogicNodeType, number> = {
  INPUT: 0,
  OUTPUT: 1,
  AND: 2,
  OR: 2,
  NOT: 1,
  NAND: 2,
  NOR: 2,
  XOR: 2,
  XNOR: 2,
  HALF_ADDER: 2,
  FULL_ADDER: 3,
};

export const GATE_OUTPUT_COUNT: Record<LogicNodeType, number> = {
  INPUT: 1,
  OUTPUT: 0,
  AND: 1,
  OR: 1,
  NOT: 1,
  NAND: 1,
  NOR: 1,
  XOR: 1,
  XNOR: 1,
  HALF_ADDER: 2,
  FULL_ADDER: 2,
};

export const GATE_OUTPUT_LABELS: Record<LogicNodeType, readonly string[]> = {
  INPUT: ["Q"],
  OUTPUT: [],
  AND: ["Q"],
  OR: ["Q"],
  NOT: ["Q"],
  NAND: ["Q"],
  NOR: ["Q"],
  XOR: ["Q"],
  XNOR: ["Q"],
  HALF_ADDER: ["Sum", "Carry"],
  FULL_ADDER: ["Sum", "Cout"],
};

export interface LogicNodeModel {
  /** Stable unique id within the circuit (e.g. `n1`). */
  id: string;
  type: LogicNodeType;
  /** Display label (Arabic/English) e.g. «A», «المجموع». */
  label: string;
  /** Abstract canvas position (finite numbers, persisted as-is). */
  x: number;
  y: number;
}

export interface LogicWireModel {
  /** Stable unique id within the circuit. */
  id: string;
  /** Source node id — wires always leave from output port 0 of a node. */
  from: string;
  /** Destination node id + zero-based input port index. */
  to: string;
  toPort: number;
}

export interface LogicCircuitModel {
  name: string;
  nodes: LogicNodeModel[];
  wires: LogicWireModel[];
}

export type LogicValidationErrorCode =
  | "BAD_SHAPE"
  | "EMPTY_CIRCUIT"
  | "BAD_NODE"
  | "DUPLICATE_NODE_ID"
  | "NO_IO"
  | "BAD_WIRE"
  | "DUPLICATE_WIRE"
  | "PORT_OCCUPIED"
  | "UNKNOWN_NODE_REF"
  | "SELF_LOOP"
  | "FEEDBACK_LOOP";

export class LogicValidationError extends Error {
  readonly code: LogicValidationErrorCode;
  constructor(code: LogicValidationErrorCode, message: string) {
    super(message);
    this.name = "LogicValidationError";
    this.code = code;
  }
}

export interface TruthTableRow {
  /** Input values in canonical INPUT-node declaration order. */
  inputs: boolean[];
  /** Output values in canonical OUTPUT-node declaration order. */
  outputs: boolean[];
}

export interface TruthTable {
  inputLabels: string[];
  outputLabels: string[];
  rows: TruthTableRow[];
}
