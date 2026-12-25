/**
 * Canonical diagram model for the free Diagram Studio (Wave W7). The model is
 * framework-agnostic: the UI adapts it to @xyflow/react nodes/edges, tests and
 * JSON export/import speak this vocabulary only. Zero dependencies.
 */

export type DiagramNodeKind = "start" | "process" | "decision" | "output" | "note";

export const DIAGRAM_NODE_KINDS: readonly DiagramNodeKind[] = [
  "start",
  "process",
  "decision",
  "output",
  "note",
];

export interface DiagramNodeModel {
  /** Stable unique id within the diagram (e.g. `node-1`). */
  id: string;
  label: string;
  kind: DiagramNodeKind;
  /** Canvas position in abstract units (persisted as finite numbers). */
  x: number;
  y: number;
}

export interface DiagramEdgeModel {
  /** Stable unique id within the diagram (e.g. `edge-1`). */
  id: string;
  source: string;
  target: string;
  /** Optional short edge label (e.g. "نعم" / "لا"). */
  label?: string;
}

export interface DiagramModel {
  title: string;
  nodes: DiagramNodeModel[];
  edges: DiagramEdgeModel[];
}

export type DiagramValidationErrorCode =
  | "BAD_JSON"
  | "INVALID_SHAPE"
  | "INVALID_TITLE"
  | "NO_NODES"
  | "BAD_NODE"
  | "DUPLICATE_NODE_ID"
  | "BAD_EDGE"
  | "DUPLICATE_EDGE_ID"
  | "UNKNOWN_NODE_REF"
  | "SELF_LOOP"
  | "DUPLICATE_EDGE";

export class DiagramValidationError extends Error {
  readonly code: DiagramValidationErrorCode;
  constructor(code: DiagramValidationErrorCode, message: string) {
    super(message);
    this.name = "DiagramValidationError";
    this.code = code;
  }
}
