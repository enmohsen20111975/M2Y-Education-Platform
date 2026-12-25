import type { Edge, Node } from "@xyflow/react";
import type { DiagramModel, DiagramNodeKind } from "@/domains/free-tools/diagram";

/**
 * Mapping layer between the canonical DiagramModel (domain, tested) and the
 * @xyflow/react node/edge shapes used by the canvas (Wave W7). Pure data
 * transformation — no React state, no DOM.
 */

export type StudioFlowNodeData = { label: string; kind: DiagramNodeKind };
export type StudioFlowNode = Node<StudioFlowNodeData, "default">;
export type StudioFlowEdge = Edge;

const KIND_CLASS: Record<DiagramNodeKind, string> = {
  start: "border-primary bg-primary text-primary-foreground",
  process: "border-border bg-card",
  decision: "border-amber-500/70 bg-amber-500/10",
  output: "border-emerald-600/70 bg-emerald-600/10",
  note: "border-dashed border-muted-foreground/60 bg-muted",
};

/** Converts a validated model into flow nodes/edges for the canvas. */
export function modelToFlow(model: DiagramModel): { nodes: StudioFlowNode[]; edges: StudioFlowEdge[] } {
  return {
    nodes: model.nodes.map((node) => ({
      id: node.id,
      type: "default" as const,
      position: { x: node.x, y: node.y },
      data: { label: node.label, kind: node.kind },
      className: KIND_CLASS[node.kind],
    })),
    edges: model.edges.map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      label: edge.label,
      type: "smoothstep" as const,
    })),
  };
}

/** Converts current canvas state back into a model shape (before validation). */
export function flowToModel(
  nodes: readonly StudioFlowNode[],
  edges: readonly StudioFlowEdge[],
  title: string,
): DiagramModel {
  return {
    title,
    nodes: nodes.map((node) => ({
      id: node.id,
      label: typeof node.data.label === "string" ? node.data.label : String(node.data.label),
      kind: node.data.kind,
      x: node.position.x,
      y: node.position.y,
    })),
    edges: edges.map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      ...(typeof edge.label === "string" && edge.label.length > 0 ? { label: edge.label } : {}),
    })),
  };
}
