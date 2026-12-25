"use client";

import * as React from "react";
import { ArrowLeftRight, Gauge, MoveHorizontal, ShieldAlert, SlidersHorizontal, Minus } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { HydraulicComponentKind } from "@/domains/engineering/simulators/hydraulic";
import type { HydraulicFlowNode } from "./xyflow-adapter";

/**
 * Custom hydraulic component node (Wave W8-C). Single-terminal kinds expose
 * only their physical terminal: pump emits from "ب" (outlet); relief and
 * cylinder receive on "أ" (inlet, return to tank is implicit).
 */
const KIND_ICONS: Record<HydraulicComponentKind, LucideIcon> = {
  pump: Gauge,
  "relief-valve": ShieldAlert,
  "directional-valve": ArrowLeftRight,
  "throttle-valve": SlidersHorizontal,
  pipe: Minus,
  cylinder: MoveHorizontal,
};

export function HydraulicNode({ data }: NodeProps<HydraulicFlowNode>) {
  const Icon = KIND_ICONS[data.kind];
  const singleSource = data.kind === "pump";
  const singleTarget = data.kind === "relief-valve" || data.kind === "cylinder";
  return (
    <div className="flex min-w-[124px] items-center gap-2 rounded-xl border-2 border-inherit px-3 py-2 shadow-sm">
      {singleSource ? null : (
        <Handle id="a" type="target" position={Position.Left} isConnectable className="!h-3 !w-3 !border-2" aria-label="الطرف أ" />
      )}
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0">
        <div className="truncate text-sm font-medium">{data.label}</div>
        {data.badge ? (
          <div dir="ltr" className="truncate text-[11px] tabular-nums text-muted-foreground">
            {data.badge}
          </div>
        ) : null}
      </div>
      {singleTarget ? null : (
        <Handle id="b" type="source" position={Position.Right} isConnectable className="!h-3 !w-3 !border-2" aria-label="الطرف ب" />
      )}
    </div>
  );
}
