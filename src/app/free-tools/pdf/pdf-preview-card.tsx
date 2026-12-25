"use client";

import { useId, useState } from "react";
import nextDynamic from "next/dynamic";
import { Images } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { readPdfFileBytes } from "@/domains/free-tools/pdf";

const PdfPreviewGrid = nextDynamic(() => import("./pdf-preview-grid").then((m) => m.PdfPreviewGrid), {
  ssr: false,
  loading: () => (
    <div className="flex h-24 items-center justify-center rounded-xl border border-border bg-muted/30 text-sm text-muted-foreground">
      جارٍ تشغيل عارض المعاينات pdfjs…
    </div>
  ),
});

/**
 * Visual page previewer card (Wave TURBO-OSS): pick a PDF, see real rendered
 * thumbnails of its pages before merging or splitting — powered by pdfjs-dist,
 * 100% client-side, lazily loaded with { ssr: false }.
 */
export function PdfPreviewCard() {
  const inputId = useId();
  const [fileName, setFileName] = useState<string | null>(null);
  const [bytes, setBytes] = useState<Uint8Array | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleFile(file: File | undefined) {
    setBytes(null);
    setError(null);
    setFileName(file?.name ?? null);
    if (!file) return;
    setBusy(true);
    try {
      setBytes(await readPdfFileBytes(file));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "تعذّر قراءة الملف.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Images className="h-5 w-5 text-primary" aria-hidden="true" />
          معاينة الصفحات المرئية
        </CardTitle>
        <CardDescription>
          اختر ملف PDF وشاهد مصغّرات صفحاته مرسومة فعلياً داخل متصفحك (pdfjs) قبل الدمج أو
          التقسيم — لا يُرفع أي شيء إلى أي سيرفر.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor={inputId}>اختر ملف PDF للمعاينة</Label>
          <Input
            id={inputId}
            type="file"
            accept="application/pdf,.pdf"
            disabled={busy}
            onChange={(event) => void handleFile(event.target.files?.[0])}
          />
          {fileName ? (
            <p className="text-xs text-muted-foreground" dir="ltr">
              {fileName}
            </p>
          ) : null}
        </div>
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
        {bytes ? (
          <div className="space-y-3">
            <Badge variant="secondary">المعاينات مرسومة محلياً عبر pdfjs-dist</Badge>
            <PdfPreviewGrid bytes={bytes} />
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
