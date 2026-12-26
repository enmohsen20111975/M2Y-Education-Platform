"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { parseWhiteboardDoc } from "@/domains/free-tools/whiteboard/whiteboard-io";
import { whiteboardToSvg } from "@/domains/free-tools/whiteboard/whiteboard-svg";
import { type WbGlyph } from "@/domains/free-tools/whiteboard/types";
import { whiteboardLabels, WB_BLOCK_PRESETS } from "./whiteboard-labels";
import { WhiteboardToolbar } from "./whiteboard-toolbar";
import { WhiteboardSidebar, blockPresetFor } from "./whiteboard-sidebar";
import { WhiteboardSurface, WB_CANVAS_HEIGHT, WB_CANVAS_WIDTH } from "./whiteboard-render";
import { useWhiteboardDraw } from "./use-whiteboard-draw";
import { downloadBlob, downloadText, svgToPngBlob } from "./whiteboard-export";

/**
 * Freehand Engineering Whiteboard studio (S3-OPERA MEGA-F): pointer-driven
 * vector sketching over the pure immutable model, with 1-click starter
 * sketches, undo/redo, zoom, and SVG/PNG/JSON export — zero servers, zero AI.
 */

export function WhiteboardStudio() {
  const { locale } = useLocale();
  const labels = whiteboardLabels(locale);
  const isAr = locale === "ar";
  const [glyph] = React.useState<WbGlyph>("motor");
  const [loadError, setLoadError] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const preset = blockPresetFor(glyph, isAr ? "ar" : "en");

  const board = useWhiteboardDraw({
    glyph,
    blockLabel: preset.label,
    blockWidth: preset.width,
    blockHeight: preset.height,
    defaultText: isAr ? "ملاحظة هندسية" : "Engineering note",
  });

  const selectedText = board.doc.elements.find(
    (element): element is Extract<typeof element, { kind: "text" }> => element.kind === "text" && element.id === board.selectedId,
  ) ?? null;

  const handleLoadJson = async (file: File) => {
    const raw = await file.text();
    const parsed = parseWhiteboardDoc(raw);
    if (parsed.ok) {
      board.loadDoc(parsed.doc);
      setLoadError(false);
    } else {
      setLoadError(true);
    }
  };

  const exportSvg = () => downloadText(whiteboardToSvg(board.doc), "m2y-whiteboard.svg", "image/svg+xml;charset=utf-8");
  const exportPng = () => void svgToPngBlob(whiteboardToSvg(board.doc)).then((blob) => downloadBlob(blob, "m2y-whiteboard.png"));
  const saveJson = () => downloadText(JSON.stringify(board.doc), "m2y-whiteboard.json", "application/json;charset=utf-8");

  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{labels.badge}</Badge>
          <Badge variant="secondary" className="tabular-nums">{board.doc.elements.length} {labels.elementsCount}</Badge>
          <Badge variant="outline">SVG vector · no server</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{labels.title}</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">{labels.subtitle}</p>
      </header>

      <WhiteboardToolbar
        labels={labels}
        tool={board.tool}
        setTool={board.setTool}
        color={board.color}
        setColor={board.setColor}
        strokeWidth={board.strokeWidth}
        setStrokeWidth={board.setStrokeWidth}
        zoom={board.zoom}
        setZoom={board.setZoom}
        canUndo={board.canUndo}
        canRedo={board.canRedo}
        undo={board.undo}
        redo={board.redo}
        deleteSelected={board.deleteSelected}
        clearAll={board.clearAll}
        selectedId={board.selectedId}
      />

      <div className="grid gap-5 xl:grid-cols-[1fr_300px]">
        <div
          className="min-h-[420px] overflow-hidden rounded-xl"
          onPointerDown={board.onPointerDown}
          onPointerMove={board.onPointerMove}
          onPointerUp={board.onPointerUp}
          onPointerLeave={board.onPointerUp}
        >
          <WhiteboardSurface
            doc={board.doc}
            scale={board.zoom}
            selectedId={board.selectedId}
            draft={board.draft}
            onSelect={board.setSelectedId}
          />
        </div>
        <WhiteboardSidebar
          labels={labels}
          locale={isAr ? "ar" : "en"}
          onLoadDoc={board.loadDoc}
          selectedText={selectedText}
          onEditText={board.editText}
          onExportSvg={exportSvg}
          onExportPng={exportPng}
          onSaveJson={saveJson}
          onLoadJson={(file) => void handleLoadJson(file)}
          onLoadError={loadError}
          fileInputRef={fileInputRef}
        />
      </div>
      <span className="sr-only">{`${WB_CANVAS_WIDTH}×${WB_CANVAS_HEIGHT} ${Object.keys(WB_BLOCK_PRESETS).length} glyphs`}</span>
    </div>
  );
}
