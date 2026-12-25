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
import type { ElectricalCircuitModel } from "@/domains/engineering/simulators/electrical";
import { ElectricalNode } from "./electrical-node";
import { flowToModel, modelToFlow, type ElectricalFlowEdge, type ElectricalFlowNode } from "./xyflow-adapter";

/**
 * Interactive electrical canvas (Wave W8-C) over @xyflow/react. The parent
 * owns the canonical model (version bumped on structural edits); during free
 * editing the canvas reports the current model upward without re-syncing
 * (no feedback loop). Wires always connect the right-side source handle
 * ("ب") to a left-side target handle ("أ").
 */
const NODE_TYPES: NodeTypes = { electrical: ElectricalNode };

export interface ElectricalCanvasProps {
  doc: { model: ElectricalCircuitModel; version: number };
  badges: Record<string, string>;
  onModelChange: (model: ElectricalCircuitModel) => void;
  onSelectionChange: (nodeId: string | null) => void;
  canvasLabel: string;
}

export function ElectricalCanvas({ doc, badges, onModelChange, onSelectionChange, canvasLabel }: ElectricalCanvasProps) {
  const initial = modelToFlow(doc.model, badges);
  const [nodes, setNodes] = useNodesState<ElectricalFlowNode>(initial.nodes);
  const [edges, setEdges] = useEdgesState<ElectricalFlowEdge>(initial.edges);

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
    (nextNodes: readonly ElectricalFlowNode[], nextEdges: readonly ElectricalFlowEdge[]) => {
      onModelChange(flowToModel(nextNodes, nextEdges, doc.model.title));
    },
    [doc.model.title, onModelChange],
  );

  const handleNodesChange = useCallback(
    (changes: NodeChangeset<ElectricalFlowNode>) => {
      const next = changes.applyTo(nodes);
      setNodes(next);
      report(next, edges);
    },
    [nodes, edges, setNodes, report],
  );

  const handleEdgesChange = useCallback(
    (changes: EdgeChangeset<ElectricalFlowEdge>) => {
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
          sourceHandle: "b",
          target,
          targetHandle: "a",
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
      <ReactFlow<ElectricalFlowNode, ElectricalFlowEdge>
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
