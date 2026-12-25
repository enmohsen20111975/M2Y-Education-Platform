"use client";

import * as React from "react";
import { BatteryCharging, Lightbulb, Spline, ToggleLeft } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { ElectricalComponentKind } from "@/domains/engineering/simulators/electrical";
import type { ElectricalFlowNode } from "./xyflow-adapter";

/**
 * Custom 2-terminal electrical component node (Wave W8-C): terminal "أ" on
 * the left accepts wires (target handle "a"); terminal "ب" on the right
 * emits wires (source handle "b") — matching conventional current direction.
 */
const KIND_ICONS: Record<ElectricalComponentKind, LucideIcon> = {
  "voltage-source": BatteryCharging,
  resistor: Spline,
  load: Lightbulb,
  switch: ToggleLeft,
};

export function ElectricalNode({ data }: NodeProps<ElectricalFlowNode>) {
  const Icon = KIND_ICONS[data.kind];
  return (
    <div className="flex min-w-[124px] items-center gap-2 rounded-xl border-2 border-inherit px-3 py-2 shadow-sm">
      <Handle id="a" type="target" position={Position.Left} isConnectable className="!h-3 !w-3 !border-2" aria-label="الطرف أ" />
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0">
        <div className="truncate text-sm font-medium">{data.label}</div>
        {data.badge ? (
          <div dir="ltr" className="truncate text-[11px] tabular-nums text-muted-foreground">
            {data.badge}
          </div>
        ) : null}
      </div>
      <Handle id="b" type="source" position={Position.Right} isConnectable className="!h-3 !w-3 !border-2" aria-label="الطرف ب" />
    </div>
  );
}
