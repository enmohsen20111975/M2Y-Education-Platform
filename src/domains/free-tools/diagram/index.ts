/**
 * Public surface of the free Diagram Studio domain (Wave W7).
 * `diagram-service.ts` is the canonical validate/serialize engine;
 * `presets.ts` holds the three ready diagrams; `types.ts` the model contract.
 */

export {
  validateDiagramModel,
  serializeDiagram,
  deserializeDiagram,
  createEmptyDiagram,
  nextNodeId,
  nextEdgeId,
} from "./diagram-service";
export { DIAGRAM_PRESETS, ELECTRICAL_SINGLE_LINE, PROCESS_PUMP_FLOW, RELIABILITY_RCA_TREE } from "./presets";
export type { DiagramPreset } from "./presets";
export {
  DIAGRAM_NODE_KINDS,
  DiagramValidationError,
} from "./types";
export type {
  DiagramEdgeModel,
  DiagramModel,
  DiagramNodeKind,
  DiagramNodeModel,
  DiagramValidationErrorCode,
} from "./types";
