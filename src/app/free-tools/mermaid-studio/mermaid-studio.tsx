"use client";

import * as React from "react";
import { Check, Code2, Download, FileImage } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLocale } from "@/components/shared/shell/locale-provider";
import {
  checkStructure,
  getMermaidTemplate,
  listMermaidTemplates,
} from "@/domains/free-tools/mermaid/mermaid-service";
import { downloadBlob, downloadText } from "@/app/engineering/charts/charts-export";
import { mermaidLabels, MERMAID_THEMES } from "./mermaid-labels";

/**
 * Mermaid Diagram-as-Code Studio (S3-OPERA): 10 ready templates, live
 * preview through mermaid.render with `securityLevel: "strict"`, graceful
 * syntax-error display (last valid frame is kept, never a crash), theme
 * toggle and SVG/PNG download — 100% browser-side.
 */

const MERMAID_THEME_VALUES = MERMAID_THEMES as unknown as readonly ("default" | "neutral" | "dark" | "forest")[];
const RENDER_DEBOUNCE_MS = 400;

function svgToPngBlob(svg: string, scale = 2): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = image.width * scale || 1600;
      canvas.height = image.height * scale || 900;
      const context = canvas.getContext("2d");
      if (!context) {
        reject(new Error("Canvas unavailable."));
        return;
      }
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("PNG encoding failed."))), "image/png");
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("SVG rasterization failed."));
    };
    image.src = url;
  });
}

export function MermaidStudio() {
  const { locale } = useLocale();
  const labels = mermaidLabels(locale);
  const isAr = locale === "ar";
  const templates = React.useMemo(() => listMermaidTemplates(), []);
  const [templateId, setTemplateId] = React.useState(templates[0].id);
  const [code, setCode] = React.useState(templates[0].code);
  const [theme, setTheme] = React.useState<(typeof MERMAID_THEME_VALUES)[number]>("default");
  const [svg, setSvg] = React.useState<string | null>(null);
  const [renderError, setRenderError] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);
  const renderCounter = React.useRef(0);

  const structure = React.useMemo(() => checkStructure(code), [code]);

  React.useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void (async () => {
        if (!structure.ok || cancelled) return;
        renderCounter.current += 1;
        try {
          const mermaid = (await import("mermaid")).default;
          mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme });
          const rendered = await mermaid.render(`m2y-mermaid-${renderCounter.current}`, code);
          if (!cancelled) {
            setSvg(rendered.svg);
            setRenderError(null);
          }
        } catch (error) {
          if (!cancelled) {
            setRenderError(error instanceof Error ? error.message : String(error));
          }
        }
      })();
    }, RENDER_DEBOUNCE_MS);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [code, theme, structure.ok]);

  const applyTemplate = (id: string) => {
    setTemplateId(id);
    setCode(getMermaidTemplate(id).code);
  };

  const name = (ar: string, en: string) => (isAr ? ar : en);

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{labels.badge}</Badge>
          <Badge variant="secondary" className="tabular-nums">{templates.length} templates</Badge>
          <Badge variant="outline">securityLevel: strict</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{labels.title}</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">{labels.subtitle}</p>
      </header>

      <div className="flex flex-wrap gap-2" role="group" aria-label={labels.templatesAria}>
        {templates.map((template) => (
          <Button
            key={template.id}
            type="button"
            size="sm"
            variant={template.id === templateId ? "default" : "outline"}
            aria-pressed={template.id === templateId}
            onClick={() => applyTemplate(template.id)}
          >
            {name(template.nameAr, template.nameEn)}
          </Button>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="h-fit">
          <CardContent className="space-y-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-bold text-primary">
                <Code2 className="h-4 w-4" aria-hidden="true" />
                {labels.editorTitle}
              </h2>
              <div className="flex items-center gap-2">
                {structure.kind ? <Badge variant="secondary">{structure.kind}</Badge> : null}
                <Badge variant="outline" className="tabular-nums">
                  {code.split(/\r?\n/).length} {labels.linesLabel}
                </Badge>
              </div>
            </div>
            <textarea
              value={code}
              onChange={(event) => setCode(event.target.value)}
              dir="ltr"
              spellCheck={false}
              rows={18}
              className="w-full rounded-lg border bg-card p-3 font-mono text-xs leading-5 outline-none focus:ring-2 focus:ring-primary/40"
              aria-label={labels.editorTitle}
            />
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  void navigator.clipboard?.writeText(code);
                  setCopied(true);
                  window.setTimeout(() => setCopied(false), 1500);
                }}
              >
                {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                {copied ? labels.copied : labels.copyCode}
              </Button>
              <label className="flex items-center gap-2 text-xs font-semibold">
                {labels.themeLabel}
                <Select value={theme} onValueChange={(value) => setTheme(value as (typeof MERMAID_THEME_VALUES)[number])}>
                  <SelectTrigger className="h-8 w-32 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {MERMAID_THEME_VALUES.map((option) => (
                      <SelectItem key={option} value={option}>{option}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="min-h-[420px]">
            <CardContent className="p-4">
              <h2 className="mb-3 text-sm font-bold text-primary">{labels.previewTitle}</h2>
              {svg ? (
                <div
                  className="overflow-x-auto rounded-lg border bg-white p-3 [&_svg]:h-auto [&_svg]:max-w-full"
                  dangerouslySetInnerHTML={{ __html: svg }}
                />
              ) : (
                <div className="flex h-[340px] items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
                  {structure.ok ? "…" : labels.structureError}
                </div>
              )}
            </CardContent>
          </Card>

          {renderError ? (
            <p className="rounded-lg border border-amber-500/40 bg-amber-500/5 p-3 text-xs leading-6 text-amber-800" role="alert">
              <span className="font-bold">{labels.renderError}</span>
              <br />
              <bdi dir="ltr" className="font-mono">{renderError}</bdi>
            </p>
          ) : null}

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Button
              type="button"
              disabled={!svg}
              onClick={() => svg && downloadText(svg, "m2y-mermaid-diagram.svg", "image/svg+xml;charset=utf-8")}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {labels.downloadSvg}
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={!svg}
              onClick={() => {
                if (!svg) return;
                void svgToPngBlob(svg).then((blob) => downloadBlob(blob, "m2y-mermaid-diagram.png"));
              }}
            >
              <FileImage className="h-4 w-4" aria-hidden="true" />
              {labels.downloadPng}
            </Button>
          </div>
          <p className="text-xs leading-6 text-muted-foreground">{labels.offlineNote}</p>
        </div>
      </div>
    </div>
  );
}
