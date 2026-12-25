"use client";

import "@xyflow/react/dist/style.css";
import { useCallback, useEffect, useRef } from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlow,
  addEdge,
  useEdgesState,
  useNodesState,
  type Connection,
  type EdgeChangeset,
  type NodeChangeset,
  type NodeTypes,
  type OnSelectionChangeParams,
} from "@xyflow/react";
import type { HydraulicCircuitModel } from "@/domains/engineering/simulators/hydraulic";
import { HydraulicNode } from "./hydraulic-node";
import { flowToModel, modelToFlow, type HydraulicFlowEdge, type HydraulicFlowNode } from "./xyflow-adapter";

/**
 * Interactive hydraulic canvas (Wave W8-C) over @xyflow/react. Wires follow
 * flow direction: from a right-side outlet handle ("ب") into a left-side
 * inlet handle ("أ"). The parent owns the canonical model; structural edits
 * bump the version, free editing reports upward without re-syncing.
 */
const NODE_TYPES: NodeTypes = { hydraulic: HydraulicNode };

export interface HydraulicCanvasProps {
  doc: { model: HydraulicCircuitModel; version: number };
  badges: Record<string, string>;
  onModelChange: (model: HydraulicCircuitModel) => void;
  onSelectionChange: (nodeId: string | null) => void;
  canvasLabel: string;
}

export function HydraulicCanvas({ doc, badges, onModelChange, onSelectionChange, canvasLabel }: HydraulicCanvasProps) {
  const initial = modelToFlow(doc.model, badges);
  const [nodes, setNodes] = useNodesState<HydraulicFlowNode>(initial.nodes);
  const [edges, setEdges] = useEdgesState<HydraulicFlowEdge>(initial.edges);

  // Latest badges by ref so the structural sync below does not re-run (and
  // wipe node measurement) whenever results refresh.
  const badgesRef = useRef(badges);
  useEffect(() => {
    badgesRef.current = badges;
  }, [badges]);

  // Structural reloads (preset / add / edit / delete) — doc bumps only here.
  useEffect(() => {
    const flow = modelToFlow(doc.model, badgesRef.current);
    setNodes(flow.nodes);
    setEdges(flow.edges);
  }, [doc, setNodes, setEdges]);

  // Badge-only updates patch node data in place — never resets measurement.
  useEffect(() => {
    setNodes((current) =>
      current.map((node) => {
        const badge = badges[node.id] ?? null;
        return node.data.badge === badge ? node : { ...node, data: { ...node.data, badge } };
      }),
    );
  }, [badges, setNodes]);

  const report = useCallback(
    (nextNodes: readonly HydraulicFlowNode[], nextEdges: readonly HydraulicFlowEdge[]) => {
      onModelChange(flowToModel(nextNodes, nextEdges, doc.model.title, doc.model.densityKgM3, doc.model.viscosityPaS));
    },
    [doc.model, onModelChange],
  );

  const handleNodesChange = useCallback(
    (changes: NodeChangeset<HydraulicFlowNode>) => {
      const next = changes.applyTo(nodes);
      setNodes(next);
      report(next, edges);
    },
    [nodes, edges, setNodes, report],
  );

  const handleEdgesChange = useCallback(
    (changes: EdgeChangeset<HydraulicFlowEdge>) => {
      const next = changes.applyTo(edges);
      setEdges(next);
      report(nodes, next);
    },
    [nodes, edges, setEdges, report],
  );

  const handleConnect = useCallback(
    (connection: Connection) => {
      const { source, target } = connection;
      if (!source || !target || source === target) return;
      if (edges.some((edge) => edge.source === source && edge.target === target)) return;
      let nextId = 1;
      for (const edge of edges) {
        const match = /^wire-(\d+)$/.exec(edge.id);
        if (match) nextId = Math.max(nextId, Number.parseInt(match[1], 10) + 1);
      }
      const next = addEdge(
        {
          id: `wire-${nextId}`,
          source,
          sourceHandle: connection.sourceHandle ?? "b",
          target,
          targetHandle: connection.targetHandle ?? "a",
          type: "smoothstep",
          style: { strokeWidth: 2 },
        },
        edges,
      );
      setEdges(next);
      report(nodes, next);
    },
    [edges, nodes, setEdges, report],
  );

  const handleSelectionChange = useCallback(
    (params: OnSelectionChangeParams) => {
      onSelectionChange(params.nodes.length > 0 ? params.nodes[0].id : null);
    },
    [onSelectionChange],
  );

  return (
    <div className="h-[460px] w-full overflow-hidden rounded-xl border border-border sm:h-[520px]" role="application" aria-label={canvasLabel}>
      <ReactFlow<HydraulicFlowNode, HydraulicFlowEdge>
        key={doc.version}
        nodes={nodes}
        edges={edges}
        nodeTypes={NODE_TYPES}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onConnect={handleConnect}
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
