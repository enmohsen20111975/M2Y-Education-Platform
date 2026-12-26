"use client";

import * as React from "react";
import { Circle, Eraser, Hand, Minus, MoveUpRight, PenLine, Plus, Redo2, Square, Boxes, Type, Undo2, Maximize, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { type WbTool } from "./use-whiteboard-draw";
import { type WhiteboardChromeLabels } from "./whiteboard-labels";

/**
 * Whiteboard toolbar (S3-OPERA MEGA-F): tools, color/width, snap, zoom,
 * undo/redo, delete & clear — a thin controlled component fed by the hook.
 */

const WB_COLORS: readonly string[] = ["#1d4ed8", "#0f172a", "#dc2626", "#059669", "#d97706", "#7c3aed"];

export function WhiteboardToolbar({ labels, tool, setTool, color, setColor, strokeWidth, setStrokeWidth, zoom, setZoom, canUndo, canRedo, undo, redo, deleteSelected, clearAll, selectedId }: {
  labels: WhiteboardChromeLabels;
  tool: WbTool;
  setTool: (tool: WbTool) => void;
  color: string;
  setColor: (color: string) => void;
  strokeWidth: number;
  setStrokeWidth: (width: number) => void;
  zoom: number;
  setZoom: (zoom: number) => void;
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;
  deleteSelected: () => void;
  clearAll: () => void;
  selectedId: string | null;
}) {
  const tools: readonly { id: WbTool; label: string; icon: React.ReactNode }[] = [
    { id: "select", label: labels.toolSelect, icon: <Hand className="h-4 w-4" aria-hidden="true" /> },
    { id: "stroke", label: labels.toolStroke, icon: <PenLine className="h-4 w-4" aria-hidden="true" /> },
    { id: "line", label: labels.toolLine, icon: <Minus className="h-4 w-4" aria-hidden="true" /> },
    { id: "arrow", label: labels.toolArrow, icon: <MoveUpRight className="h-4 w-4" aria-hidden="true" /> },
    { id: "rect", label: labels.toolRect, icon: <Square className="h-4 w-4" aria-hidden="true" /> },
    { id: "ellipse", label: labels.toolEllipse, icon: <Circle className="h-4 w-4" aria-hidden="true" /> },
    { id: "block", label: labels.toolBlock, icon: <Boxes className="h-4 w-4" aria-hidden="true" /> },
    { id: "text", label: labels.toolText, icon: <Type className="h-4 w-4" aria-hidden="true" /> },
  ];
  return (
    <div className="flex flex-wrap items-center gap-1.5 rounded-xl border bg-card p-2">
      {tools.map((item) => (
        <Button
          key={item.id}
          type="button"
          size="sm"
          variant={tool === item.id ? "default" : "outline"}
          title={item.label}
          aria-label={item.label}
          aria-pressed={tool === item.id}
          onClick={() => setTool(item.id)}
        >
          {item.icon}
          <span className="sr-only">{item.label}</span>
        </Button>
      ))}
      <span className="mx-1 h-6 w-px bg-border" aria-hidden="true" />
      <div className="flex items-center gap-1" role="group" aria-label={labels.colorLabel}>
        {WB_COLORS.map((swatch) => (
          <button
            key={swatch}
            type="button"
            aria-label={`${labels.colorLabel} ${swatch}`}
            aria-pressed={color === swatch}
            onClick={() => setColor(swatch)}
            className={`h-6 w-6 rounded-full border-2 ${color === swatch ? "border-foreground" : "border-transparent"}`}
            style={{ backgroundColor: swatch }}
          />
        ))}
      </div>
      <label className="ml-2 flex items-center gap-1 text-xs font-semibold">
        {labels.widthLabel}
        <input
          type="range"
          min={1}
          max={8}
          step={0.5}
          value={strokeWidth}
          onChange={(event) => setStrokeWidth(Number(event.target.value))}
          className="w-20 accent-primary"
          aria-label={labels.widthLabel}
        />
      </label>
      <span className="mx-1 h-6 w-px bg-border" aria-hidden="true" />
      <Button type="button" size="sm" variant="outline" disabled={!canUndo} onClick={undo} aria-label={labels.undo} title={labels.undo}>
        <Undo2 className="h-4 w-4" aria-hidden="true" />
      </Button>
      <Button type="button" size="sm" variant="outline" disabled={!canRedo} onClick={redo} aria-label={labels.redo} title={labels.redo}>
        <Redo2 className="h-4 w-4" aria-hidden="true" />
      </Button>
      <Button type="button" size="sm" variant="outline" disabled={!selectedId} onClick={deleteSelected} aria-label={labels.deleteSelected} title={labels.deleteSelected}>
        <Trash2 className="h-4 w-4" aria-hidden="true" />
      </Button>
      <Button type="button" size="sm" variant="ghost" onClick={clearAll} aria-label={labels.clearAll} title={labels.clearAll}>
        <Eraser className="h-4 w-4" aria-hidden="true" />
      </Button>
      <span className="mx-1 h-6 w-px bg-border" aria-hidden="true" />
      <Button type="button" size="sm" variant="outline" onClick={() => setZoom(Math.max(0.4, zoom - 0.1))} aria-label={labels.zoomOut} title={labels.zoomOut}>
        <Plus className="h-4 w-4 rotate-45" aria-hidden="true" />
      </Button>
      <span className="min-w-[3rem] text-center text-xs font-bold tabular-nums" dir="ltr">{Math.round(zoom * 100)}%</span>
      <Button type="button" size="sm" variant="outline" onClick={() => setZoom(Math.min(2.5, zoom + 0.1))} aria-label={labels.zoomIn} title={labels.zoomIn}>
        <Plus className="h-4 w-4" aria-hidden="true" />
      </Button>
      <Button type="button" size="sm" variant="ghost" onClick={() => setZoom(1)} aria-label={labels.zoomReset} title={labels.zoomReset}>
        <Maximize className="h-4 w-4" aria-hidden="true" />
      </Button>
    </div>
  );
}
