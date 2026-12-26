"use client";

import { ChangeEvent, useId, useState } from "react";
import { Download, Stamp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { StatusBanner } from "@/components/shared/status-banner";
import {
  addStamps,
  addWatermark,
  baseName,
  downloadBytes,
  PdfAnnotationError,
  readPdfFileBytes,
  rotatePages,
} from "@/domains/free-tools/pdf";

/**
 * Annotate card (P2-Pro-Tools wave): diagonal watermark, header/footer text
 * stamps with page numbers, and page rotation — all pure pdf-lib, 100% in
 * the browser. One file in, one annotated file out; failures surface loudly.
 */

type AnnotateMode = "watermark" | "stamps" | "rotate";

const MODE_LABELS: Record<AnnotateMode, string> = {
  watermark: "علامة مائية مائلة",
  stamps: "ترويسة/تذييل وأرقام صفحات",
  rotate: "تدوير الصفحات",
};

export function PdfAnnotateCard() {
  const inputId = useId();
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<AnnotateMode>("watermark");
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Watermark inputs
  const [watermarkText, setWatermarkText] = useState("M2Y EDUCATION");
  const [opacity, setOpacity] = useState(0.2);
  const [rotationDeg, setRotationDeg] = useState(45);
  // Stamp inputs
  const [headerText, setHeaderText] = useState("");
  const [footerText, setFooterText] = useState("M2Y Education Platform");
  const [showPageNumbers, setShowPageNumbers] = useState(true);
  // Rotation + shared
  const [rotateDeg, setRotateDeg] = useState<90 | 180 | 270>(90);
  const [pagesSpec, setPagesSpec] = useState("");

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null;
    setFile(selected);
    setNotice(null);
    setError(null);
    event.target.value = "";
  }

  async function handleApply() {
    if (!file) return;
    setBusy(true);
    setNotice(null);
    setError(null);
    try {
      const bytes = await readPdfFileBytes(file);
      const pages = pagesSpec.trim() === "" ? undefined : pagesSpec.trim();
      let output: Uint8Array;
      if (mode === "watermark") {
        output = await addWatermark(bytes, { text: watermarkText, opacity, rotationDeg, pages });
      } else if (mode === "stamps") {
        output = await addStamps(bytes, { headerText, footerText, showPageNumbers, pages });
      } else {
        output = await rotatePages(bytes, { rotationDeg: rotateDeg, pages });
      }
      const suffix = mode === "watermark" ? "watermarked" : mode === "stamps" ? "stamped" : "rotated";
      downloadBytes(output, `${baseName(file.name)}-${suffix}.pdf`);
      setNotice(`تم تطبيق العملية وتنزيل الملف: ${baseName(file.name)}-${suffix}.pdf`);
    } catch (caught) {
      setNotice(null);
      setError(
        caught instanceof PdfAnnotationError
          ? caught.message
          : "تعذّر تحرير المستند — تأكد أنه ملف PDF صالح غير محمي.",
      );
    } finally {
      setBusy(false);
    }
  }

  const modeButtons = (Object.keys(MODE_LABELS) as AnnotateMode[]).map((candidate) => (
    <Button
      key={candidate}
      type="button"
      size="sm"
      variant={mode === candidate ? "default" : "outline"}
      onClick={() => setMode(candidate)}
    >
      {MODE_LABELS[candidate]}
    </Button>
  ));

  return (
    <Card>
      <CardHeader className="space-y-2">
        <CardTitle className="flex flex-wrap items-center gap-2 text-lg">
          <Stamp className="h-5 w-5" aria-hidden="true" />
          تحرير مرئي: علامة مائية وأختام وتدوير
          <Badge variant="outline">معالجة داخل المتصفح</Badge>
        </CardTitle>
        <CardDescription>
          علامة مائية مائلة بزاوية وشفافية مضبوطة، ترويسة/تذييل مع ترقيم «Page {1} of {1}» تلقائي، وتدوير صفحات
          محددة بنطاق «1-3,5». النصوص اللاتينية فقط (خطوط PDF القياسية) — لا يُرفع أي ملف لأي خادم.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-2 sm:max-w-sm">
          <Label htmlFor={inputId}>ملف PDF</Label>
          <Input id={inputId} type="file" accept="application/pdf" onChange={handleFile} />
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="نوع العملية">
          {modeButtons}
        </div>

        {mode === "watermark" ? (
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="grid gap-1.5">
              <Label htmlFor="wm-text">نص العلامة</Label>
              <Input id="wm-text" dir="ltr" value={watermarkText} onChange={(e) => setWatermarkText(e.target.value)} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="wm-opacity">الشفافية ({opacity.toFixed(2)})</Label>
              <Input
                id="wm-opacity"
                type="range"
                min={0.05}
                max={0.6}
                step={0.05}
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="wm-angle">الزاوية ({rotationDeg}°)</Label>
              <Input
                id="wm-angle"
                type="range"
                min={-90}
                max={90}
                step={15}
                value={rotationDeg}
                onChange={(e) => setRotationDeg(Number(e.target.value))}
              />
            </div>
          </div>
        ) : null}

        {mode === "stamps" ? (
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="grid gap-1.5">
              <Label htmlFor="st-header">الترويسة (اختياري)</Label>
              <Input id="st-header" dir="ltr" placeholder="Quarterly Report — 2026" value={headerText} onChange={(e) => setHeaderText(e.target.value)} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="st-footer">التذييل (اختياري)</Label>
              <Input id="st-footer" dir="ltr" value={footerText} onChange={(e) => setFooterText(e.target.value)} />
            </div>
            <label className="flex items-end gap-2 text-sm">
              <input type="checkbox" checked={showPageNumbers} onChange={(e) => setShowPageNumbers(e.target.checked)} />
              ترقيم «Page n of total»
            </label>
          </div>
        ) : null}

        {mode === "rotate" ? (
          <div className="flex flex-wrap items-end gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="rot-angle">الزاوية</Label>
              <select
                id="rot-angle"
                className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
                value={rotateDeg}
                onChange={(e) => setRotateDeg(Number(e.target.value) as 90 | 180 | 270)}
              >
                <option value={90}>90°</option>
                <option value={180}>180°</option>
                <option value={270}>270°</option>
              </select>
            </div>
          </div>
        ) : null}

        <div className="grid gap-3 sm:max-w-xs">
          <Label htmlFor="st-pages">نطاق الصفحات (اختياري)</Label>
          <Input id="st-pages" dir="ltr" placeholder="1-3,5 (فارغ = الكل)" value={pagesSpec} onChange={(e) => setPagesSpec(e.target.value)} />
        </div>

        {notice ? <StatusBanner state="success" title={notice} /> : null}
        {error ? <StatusBanner state="error" message={error} /> : null}

        <Button onClick={handleApply} disabled={!file || busy} className="w-fit">
          <Download className="h-4 w-4" aria-hidden="true" />
          {busy ? "جارٍ التطبيق…" : "تطبيق وتنزيل"}
        </Button>
      </CardContent>
    </Card>
  );
}
