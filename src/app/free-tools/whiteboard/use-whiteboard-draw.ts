"use client";

import * as React from "react";
import {
  addElement, commit, createElementId, deleteElement, initialHistory, moveElement, snap,
  setTextElement, undo as undoHistory, redo as redoHistory,
} from "@/domains/free-tools/whiteboard/whiteboard-model";
import { WB_CANVAS_HEIGHT, WB_CANVAS_WIDTH } from "./whiteboard-render";
import { type WbElement, type WbGlyph, type WhiteboardDoc, type WhiteboardHistory } from "@/domains/free-tools/whiteboard/types";

/**
 * Pointer→vector interaction hook (S3-OPERA MEGA-F): owns the immutable
 * history, the in-progress draft element and select/drag — every commit goes
 * through the pure model ops, so undo/redo and JSON round-trips stay exact.
 */

export type WbTool = "select" | "stroke" | "line" | "arrow" | "rect" | "ellipse" | "block" | "text";

interface DrawHookInput {
  glyph: WbGlyph;
  blockLabel: string;
  blockWidth: number;
  blockHeight: number;
  defaultText: string;
}

export function useWhiteboardDraw(input: DrawHookInput) {
  const [history, setHistory] = React.useState<WhiteboardHistory>(() => initialHistory(blank()));
  const [tool, setTool] = React.useState<WbTool>("stroke");
  const [color, setColor] = React.useState("#1d4ed8");
  const [strokeWidth, setStrokeWidth] = React.useState(2.5);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [draft, setDraft] = React.useState<WbElement | null>(null);
  const [zoom, setZoom] = React.useState(1);
  const svgRef = React.useRef<SVGSVGElement | null>(null);
  const dragLast = React.useRef<{ x: number; y: number } | null>(null);

  const doc = history.present;
  const commitDoc = React.useCallback((next: WhiteboardDoc) => setHistory((prev) => commit(prev, next)), []);

  const toCanvas = React.useCallback((event: React.PointerEvent): { x: number; y: number } => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: ((event.clientX - rect.left) / rect.width) * WB_CANVAS_WIDTH / zoom,
      y: ((event.clientY - rect.top) / rect.height) * WB_CANVAS_HEIGHT / zoom,
    };
  }, [zoom]);

  const maybeSnap = React.useCallback((point: { x: number; y: number }) =>
    (doc.grid ? { x: snap(point.x, doc.gridSize), y: snap(point.y, doc.gridSize) } : point), [doc.grid, doc.gridSize]);

  const onPointerDown = React.useCallback((event: React.PointerEvent) => {
    const point = toCanvas(event);
    (event.target as Element).setPointerCapture?.(event.pointerId);
    if (tool === "select") {
      const hit = [...doc.elements].reverse().find((element) => hitTest(element, point));
      setSelectedId(hit?.id ?? null);
      dragLast.current = hit ? point : null;
      return;
    }
    if (tool === "block") {
      const snapped = maybeSnap(point);
      const element: WbElement = {
        id: createElementId(), kind: "block", glyph: input.glyph, color, strokeWidth,
        x: snapped.x, y: snapped.y, width: input.blockWidth, height: input.blockHeight, label: input.blockLabel,
      };
      commitDoc(addElement(doc, element));
      setSelectedId(element.id);
      return;
    }
    if (tool === "text") {
      const snapped = maybeSnap(point);
      const element: WbElement = {
        id: createElementId(), kind: "text", color, strokeWidth: 1,
        x: snapped.x, y: snapped.y, text: input.defaultText, fontSize: 16,
      };
      commitDoc(addElement(doc, element));
      setSelectedId(element.id);
      return;
    }
    const snapped = maybeSnap(point);
    const id = createElementId();
    if (tool === "stroke") setDraft({ id, kind: "stroke", color, strokeWidth, points: [point] });
    else if (tool === "line" || tool === "arrow") setDraft({ id, kind: tool, color, strokeWidth, x1: snapped.x, y1: snapped.y, x2: snapped.x, y2: snapped.y });
    else if (tool === "rect" || tool === "ellipse") setDraft({ id, kind: tool, color, strokeWidth, x: snapped.x, y: snapped.y, width: 1, height: 1, fill: null });
    setSelectedId(null);
  }, [tool, doc, color, strokeWidth, toCanvas, maybeSnap, commitDoc, input]);

  const onPointerMove = React.useCallback((event: React.PointerEvent) => {
    const point = toCanvas(event);
    if (draft) {
      setDraft((current) => updateDraft(current, point, maybeSnap));
      return;
    }
    if (tool === "select" && selectedId && dragLast.current) {
      const dx = point.x - dragLast.current.x;
      const dy = point.y - dragLast.current.y;
      dragLast.current = point;
      setHistory((prev) => ({ ...prev, present: moveElement(prev.present, selectedId, dx, dy) }));
    }
  }, [draft, tool, selectedId, toCanvas, maybeSnap]);

  const onPointerUp = React.useCallback(() => {
    if (draft) {
      const finished = finishDraft(draft, doc.grid, doc.gridSize);
      if (finished) commitDoc(addElement(doc, finished));
      setSelectedId(finished?.id ?? null);
      setDraft(null);
      return;
    }
    if (dragLast.current) {
      setHistory((prev) => commit(prev, prev.present));
      dragLast.current = null;
    }
  }, [draft, doc, commitDoc]);

  const editText = React.useCallback((id: string, text: string) => setHistory((prev) => ({ ...prev, present: setTextElement(prev.present, id, text) })), []);
  const deleteSelected = React.useCallback(() => {
    if (!selectedId) return;
    commitDoc(deleteElement(doc, selectedId));
    setSelectedId(null);
  }, [selectedId, doc, commitDoc]);
  const clearAll = React.useCallback(() => commitDoc({ ...doc, elements: [] }), [doc, commitDoc]);
  const loadDoc = React.useCallback((next: WhiteboardDoc) => {
    setHistory(initialHistory(next));
    setSelectedId(null);
    setDraft(null);
  }, []);
  const undo = React.useCallback(() => { setHistory(undoHistory); setSelectedId(null); }, []);
  const redo = React.useCallback(() => setHistory(redoHistory), []);

  return {
    doc, tool, setTool, color, setColor, strokeWidth, setStrokeWidth,
    selectedId, setSelectedId, zoom, setZoom, svgRef, draft,
    onPointerDown, onPointerMove, onPointerUp,
    editText, deleteSelected, clearAll, loadDoc, undo, redo,
    canUndo: history.past.length > 0, canRedo: history.future.length > 0,
  };
}

function blank(): WhiteboardDoc {
  return { version: 1, grid: true, gridSize: 20, elements: [] };
}

function hitTest(element: WbElement, point: { x: number; y: number }): boolean {
  const pad = 8;
  if (element.kind === "stroke") {
    return element.points.some((candidate) => Math.abs(candidate.x - point.x) <= pad && Math.abs(candidate.y - point.y) <= pad);
  }
  if (element.kind === "line" || element.kind === "arrow") {
    const inBox = point.x >= Math.min(element.x1, element.x2) - pad && point.x <= Math.max(element.x1, element.x2) + pad
      && point.y >= Math.min(element.y1, element.y2) - pad && point.y <= Math.max(element.y1, element.y2) + pad;
    return inBox;
  }
  if (element.kind === "text") {
    return point.x >= element.x - pad && point.x <= element.x + element.text.length * element.fontSize * 0.62 + pad
      && point.y >= element.y - element.fontSize && point.y <= element.y + pad;
  }
  return point.x >= element.x - pad && point.x <= element.x + element.width + pad
    && point.y >= element.y - pad && point.y <= element.y + element.height + pad;
}

function updateDraft(current: WbElement | null, point: { x: number; y: number }, snapPoint: (p: { x: number; y: number }) => { x: number; y: number }): WbElement | null {
  if (!current) return null;
  if (current.kind === "stroke") return { ...current, points: [...current.points, point] };
  if (current.kind === "line" || current.kind === "arrow") {
    const snapped = snapPoint(point);
    return { ...current, x2: snapped.x, y2: snapped.y };
  }
  // Block and text elements commit immediately — they are never drafts.
  if (current.kind === "block" || current.kind === "text") return current;
  const anchor = snapPoint({ x: current.x, y: current.y });
  const snapped = snapPoint(point);
  return {
    ...current,
    x: Math.min(anchor.x, snapped.x),
    y: Math.min(anchor.y, snapped.y),
    width: Math.max(Math.abs(snapped.x - anchor.x), 8),
    height: Math.max(Math.abs(snapped.y - anchor.y), 8),
  };
}

function finishDraft(draft: WbElement, grid: boolean, gridSize: number): WbElement | null {
  if (draft.kind === "stroke" && draft.points.length < 2) return null;
  if ((draft.kind === "line" || draft.kind === "arrow") && draft.x1 === draft.x2 && draft.y1 === draft.y2) return null;
  if (draft.kind === "rect" || draft.kind === "ellipse") {
    if (draft.width < 8 || draft.height < 8) return null;
  }
  if (!grid) return draft;
  return gridSnapElement(draft, gridSize);
}

function gridSnapElement(element: WbElement, gridSize: number): WbElement {
  const s = (value: number) => snap(value, gridSize);
  if (element.kind === "stroke") return { ...element, points: element.points.map((point) => ({ x: s(point.x), y: s(point.y) })) };
  if (element.kind === "line" || element.kind === "arrow") return { ...element, x1: s(element.x1), y1: s(element.y1), x2: s(element.x2), y2: s(element.y2) };
  return { ...element, x: s(element.x), y: s(element.y) };
}
