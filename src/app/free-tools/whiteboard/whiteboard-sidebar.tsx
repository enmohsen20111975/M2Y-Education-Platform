"use client";

import * as React from "react";
import { Boxes, Download, FileImage, FileJson, FolderOpen, PenTool } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { WB_GLYPHS, type WbGlyph, type WbElement, type WhiteboardDoc } from "@/domains/free-tools/whiteboard/types";
import { buildSketch, type WbSketchId } from "@/domains/free-tools/whiteboard/whiteboard-sketches";
import { WB_BLOCK_PRESETS, type WhiteboardChromeLabels } from "./whiteboard-labels";

/**
 * Whiteboard sidebar (S3-OPERA MEGA-F): 1-click starter sketches, engineering
 * glyph picker for the block tool, selected-note editor and export/save.
 */

export function WhiteboardSidebar({ labels, locale, onLoadDoc, selectedText, onEditText, onExportSvg, onExportPng, onSaveJson, onLoadJson, onLoadError, fileInputRef }: {
  labels: WhiteboardChromeLabels;
  locale: "ar" | "en";
  onLoadDoc: (doc: WhiteboardDoc) => void;
  selectedText: (WbElement & { kind: "text" }) | null;
  onEditText: (id: string, text: string) => void;
  onExportSvg: () => void;
  onExportPng: () => void;
  onSaveJson: () => void;
  onLoadJson: (file: File) => void;
  onLoadError: boolean;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
}) {
  const sketchLabels: Record<WbSketchId, string> = {
    feeder: labels.sketchFeeder, piping: labels.sketchPiping,
    freebody: labels.sketchFreebody, blank: labels.sketchBlank,
  };
  const [glyph, setGlyph] = React.useState<WbGlyph>("motor");
  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="space-y-2 p-4">
          <h2 className="flex items-center gap-2 text-sm font-bold text-primary">
            <PenTool className="h-4 w-4" aria-hidden="true" />
            {labels.sketchesTitle}
          </h2>
          {(Object.keys(sketchLabels) as WbSketchId[]).map((id) => (
            <Button key={id} type="button" size="sm" variant="outline" className="w-full justify-start" onClick={() => onLoadDoc(buildSketch(id))}>
              {sketchLabels[id]}
            </Button>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-2 p-4">
          <h2 className="flex items-center gap-2 text-sm font-bold text-primary">
            <Boxes className="h-4 w-4" aria-hidden="true" />
            {labels.glyphsTitle}
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {WB_GLYPHS.map((option) => (
              <Button
                key={option}
                type="button"
                size="sm"
                variant={glyph === option ? "default" : "outline"}
                onClick={() => setGlyph(option)}
              >
                {labels.glyphLabels[option]}
              </Button>
            ))}
          </div>
          <p className="text-[11px] leading-5 text-muted-foreground">{labels.toolBlock}: {labels.glyphLabels[glyph]}</p>
        </CardContent>
      </Card>

      {selectedText ? (
        <Card>
          <CardContent className="space-y-2 p-4">
            <h2 className="text-sm font-bold text-primary">{labels.textEditTitle}</h2>
            <p className="text-[11px] text-muted-foreground">{labels.textEditHint}</p>
            <textarea
              value={selectedText.text}
              onChange={(event) => onEditText(selectedText.id, event.target.value)}
              rows={3}
              className="w-full rounded-lg border bg-card p-2 text-sm outline-none focus:ring-2 focus:ring-primary/40"
              aria-label={labels.textEditTitle}
            />
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardContent className="space-y-2 p-4">
          <h2 className="flex items-center gap-2 text-sm font-bold text-primary">
            <Download className="h-4 w-4" aria-hidden="true" />
            {labels.exportTitle}
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" size="sm" onClick={onExportSvg}>{labels.exportSvg}</Button>
            <Button type="button" size="sm" variant="secondary" onClick={onExportPng}>
              <FileImage className="h-3.5 w-3.5" aria-hidden="true" />
              {labels.exportPng}
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={onSaveJson}>
              <FileJson className="h-3.5 w-3.5" aria-hidden="true" />
              {labels.saveJson}
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => fileInputRef.current?.click()}>
              <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
              {labels.loadJson}
            </Button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            aria-label={labels.loadJson}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) onLoadJson(file);
              event.target.value = "";
            }}
          />
          {onLoadError ? (
            <p className="rounded-lg border border-red-500/40 bg-red-500/5 p-2 text-xs text-red-700" role="alert">{labels.loadError}</p>
          ) : null}
          <p className="text-[11px] leading-5 text-muted-foreground">{labels.offlineNote}</p>
          <p className="text-[11px] text-muted-foreground" dir="rtl">{locale === "ar" ? "" : "نفس الأدوات بالعربية من شريط اللغة أعلى الصفحة."}</p>
        </CardContent>
      </Card>
    </div>
  );
}

/** Resolves the default block geometry/label for the active glyph. */
export function blockPresetFor(glyph: WbGlyph, locale: "ar" | "en"): { width: number; height: number; label: string } {
  const preset = WB_BLOCK_PRESETS[glyph];
  return { width: preset.width, height: preset.height, label: locale === "en" ? preset.labelEn : preset.labelAr };
}
