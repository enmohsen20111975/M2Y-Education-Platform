import type { Edge, Node } from "@xyflow/react";
import type {
  ElectricalCircuitModel,
  ElectricalComponent,
  ElectricalComponentKind,
} from "@/domains/engineering/simulators/electrical";

/**
 * Mapping layer between the canonical ElectricalCircuitModel (domain, tested)
 * and the @xyflow/react shapes used by the canvas (Wave W8-C). Component
 * params travel inside node data so free editing (drag/connect) never loses
 * them. Pure data transformation — no React state, no DOM.
 */

export type ElectricalFlowNodeData = {
  label: string;
  kind: ElectricalComponentKind;
  params: ElectricalComponent["params"];
  badge: string | null;
};
export type ElectricalFlowNode = Node<ElectricalFlowNodeData, "electrical">;
export type ElectricalFlowEdge = Edge;

const KIND_CLASS: Record<ElectricalComponentKind, string> = {
  "voltage-source": "border-amber-500/70 bg-amber-500/10",
  resistor: "border-border bg-card",
  load: "border-emerald-600/70 bg-emerald-600/10",
  switch: "border-primary/60 bg-primary/5",
};

export function modelToFlow(
  model: ElectricalCircuitModel,
  badges: Record<string, string>,
): { nodes: ElectricalFlowNode[]; edges: ElectricalFlowEdge[] } {
  return {
    nodes: model.components.map((component) => ({
      id: component.id,
      type: "electrical" as const,
      position: { x: component.x, y: component.y },
      data: { label: component.label, kind: component.kind, params: structuredClone(component.params), badge: badges[component.id] ?? null },
      className: KIND_CLASS[component.kind],
    })),
    edges: model.wires.map((wire) => ({
      id: wire.id,
      source: wire.fromComponentId,
      sourceHandle: wire.fromTerminal,
      target: wire.toComponentId,
      targetHandle: wire.toTerminal,
      type: "smoothstep" as const,
      style: { strokeWidth: 2 },
    })),
  };
}

export function flowToModel(
  nodes: readonly ElectricalFlowNode[],
  edges: readonly ElectricalFlowEdge[],
  title: string,
): ElectricalCircuitModel {
  return {
    title,
    components: nodes.map((node) => ({
      id: node.id,
      label: typeof node.data.label === "string" ? node.data.label : node.id,
      kind: node.data.kind,
      x: node.position.x,
      y: node.position.y,
      params: node.data.params,
    })) as ElectricalComponent[], // params travel verbatim from the canonical model — kind/params always set together in the view
    wires: edges
      .filter((edge) => edge.sourceHandle === "b" || edge.sourceHandle === "a")
      .map((edge) => ({
        id: edge.id,
        fromComponentId: edge.source,
        fromTerminal: edge.sourceHandle === "a" ? ("a" as const) : ("b" as const),
        toComponentId: edge.target,
        toTerminal: edge.targetHandle === "a" ? ("a" as const) : ("b" as const),
      })),
  };
}
