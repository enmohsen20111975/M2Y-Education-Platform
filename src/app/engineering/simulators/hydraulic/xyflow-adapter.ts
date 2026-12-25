import type { Edge, Node } from "@xyflow/react";
import type { HydraulicCircuitModel, HydraulicComponent, HydraulicComponentKind } from "@/domains/engineering/simulators/hydraulic";

/**
 * Mapping layer between the canonical HydraulicCircuitModel (domain, tested)
 * and the @xyflow/react shapes (Wave W8-C). Single-terminal elements expose
 * only their physical terminal: pump = "b" (outlet), relief/cylinder = "a"
 * (inlet); pipes/valves expose both. Pure data transformation.
 */

export type HydraulicFlowNodeData = {
  label: string;
  kind: HydraulicComponentKind;
  params: HydraulicComponent["params"];
  badge: string | null;
};
export type HydraulicFlowNode = Node<HydraulicFlowNodeData, "hydraulic">;
export type HydraulicFlowEdge = Edge;

const KIND_CLASS: Record<HydraulicComponentKind, string> = {
  pump: "border-amber-500/70 bg-amber-500/10",
  "relief-valve": "border-destructive/50 bg-destructive/5",
  "directional-valve": "border-border bg-card",
  "throttle-valve": "border-emerald-600/70 bg-emerald-600/10",
  pipe: "border-dashed border-muted-foreground/60 bg-muted",
  cylinder: "border-primary/60 bg-primary/5",
};

export function modelToFlow(
  model: HydraulicCircuitModel,
  badges: Record<string, string>,
): { nodes: HydraulicFlowNode[]; edges: HydraulicFlowEdge[] } {
  return {
    nodes: model.components.map((component) => ({
      id: component.id,
      type: "hydraulic" as const,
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
  nodes: readonly HydraulicFlowNode[],
  edges: readonly HydraulicFlowEdge[],
  title: string,
  densityKgM3: number,
  viscosityPaS: number,
): HydraulicCircuitModel {
  return {
    title,
    densityKgM3,
    viscosityPaS,
    components: nodes.map((node) => ({
      id: node.id,
      label: typeof node.data.label === "string" ? node.data.label : node.id,
      kind: node.data.kind,
      x: node.position.x,
      y: node.position.y,
      params: node.data.params,
    })) as HydraulicComponent[], // params travel verbatim from the canonical model — kind/params always set together in the view
    wires: edges
      .filter((edge) => Boolean(edge.sourceHandle) && Boolean(edge.targetHandle))
      .map((edge) => ({
        id: edge.id,
        fromComponentId: edge.source,
        fromTerminal: edge.sourceHandle === "a" ? ("a" as const) : ("b" as const),
        toComponentId: edge.target,
        toTerminal: edge.targetHandle === "a" ? ("a" as const) : ("b" as const),
      })),
  };
}
