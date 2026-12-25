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
  CATEGORY_LABELS_AR,
  DIAGRAM_SHAPE_CATEGORIES,
  DIAGRAM_TEMPLATE_CATEGORIES,
  DIAGRAM_TEMPLATES,
  diagramToSvg,
  findDiagramTemplate,
} from "./shapes-and-templates";
export type {
  DiagramShapeCategory,
  DiagramShapeSpec,
  DiagramTemplate,
  DiagramTemplateCategory,
  DiagramTemplateId,
} from "./shapes-and-templates";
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
