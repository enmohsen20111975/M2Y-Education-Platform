"use client";

import "@xyflow/react/dist/style.css";
import { useCallback, useEffect } from "react";
import {
  addEdge,
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlow,
  useEdgesState,
  useNodesState,
  type Connection,
  type EdgeChangeset,
  type NodeChangeset,
  type OnSelectionChangeParams,
} from "@xyflow/react";
import type { DiagramModel } from "@/domains/free-tools/diagram";
import { flowToModel, modelToFlow, type StudioFlowEdge, type StudioFlowNode } from "./xyflow-adapter";

/**
 * Interactive engineering canvas (Wave W7): add/drag/connect via @xyflow/react.
 * The parent owns the canonical document (`doc.model` bumped on structural
 * changes); during free editing the canvas reports the current model upward
 * through `onModelChange` without re-syncing (no feedback loop).
 */

export interface DiagramCanvasProps {
  /** Structural document identity: bump `version` to force a reload + fitView. */
  doc: { model: DiagramModel; version: number };
  onModelChange: (model: DiagramModel) => void;
  onNodeDoubleClick: (nodeId: string) => void;
  onSelectionChange: (selectedIds: string[]) => void;
  canvasLabel: string;
}

export default function DiagramCanvas({ doc, onModelChange, onNodeDoubleClick, onSelectionChange, canvasLabel }: DiagramCanvasProps) {
  const initial = modelToFlow(doc.model);
  const [nodes, setNodes] = useNodesState<StudioFlowNode>(initial.nodes);
  const [edges, setEdges] = useEdgesState<StudioFlowEdge>(initial.edges);

  // Structural reloads (preset / import / add / rename / delete / clear).
  useEffect(() => {
    const flow = modelToFlow(doc.model);
    setNodes(flow.nodes);
    setEdges(flow.edges);
  }, [doc, setNodes, setEdges]);

  const report = useCallback(
    (nextNodes: readonly StudioFlowNode[], nextEdges: readonly StudioFlowEdge[]) => {
      onModelChange(flowToModel(nextNodes, nextEdges, doc.model.title));
    },
    [doc.model.title, onModelChange],
  );

  const onNodesChange = useCallback(
    (changes: NodeChangeset<StudioFlowNode>) => {
      const next = changes.applyTo(nodes);
      setNodes(next);
      report(next, edges);
    },
    [nodes, edges, setNodes, report],
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChangeset<StudioFlowEdge>) => {
      const next = changes.applyTo(edges);
      setEdges(next);
      report(nodes, next);
    },
    [nodes, edges, setEdges, report],
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      const { source, target } = connection;
      if (!source || !target || source === target) return;
      const duplicate = edges.some((edge) => edge.source === source && edge.target === target);
      if (duplicate) return;
      let nextId = 1;
      for (const edge of edges) {
        const match = /^edge-(\d+)$/.exec(edge.id);
        if (match) nextId = Math.max(nextId, Number.parseInt(match[1], 10) + 1);
      }
      const next = addEdge({ id: `edge-${nextId}`, source, target, type: "smoothstep" }, edges);
      setEdges(next);
      report(nodes, next);
    },
    [edges, nodes, setEdges, report],
  );

  const handleSelectionChange = useCallback(
    (params: OnSelectionChangeParams) => {
      onSelectionChange(params.nodes.map((node) => node.id));
    },
    [onSelectionChange],
  );

  return (
    <div className="h-[520px] w-full overflow-hidden rounded-xl border border-border" aria-label={canvasLabel} role="application">
      <ReactFlow<StudioFlowNode, StudioFlowEdge>
        key={doc.version}
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeDoubleClick={(_, node) => onNodeDoubleClick(node.id)}
        onSelectionChange={handleSelectionChange}
        fitView
        minZoom={0.25}
      >
        <Background variant={BackgroundVariant.Dots} gap={24} size={1.5} />
        <Controls />
        <MiniMap pannable zoomable />
      </ReactFlow>
    </div>
  );
}
