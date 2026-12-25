"use client";

import { useId, useState } from "react";
import { FileSearch } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { inspectPdf, readPdfFileBytes, type PdfInspection } from "@/domains/free-tools/pdf";

/**
 * Inspect card: shows the page count and per-page sizes of a chosen PDF.
 * Pure client-side pdf-lib — the file never leaves the browser.
 */
export function PdfInspectCard() {
  const { copy } = useLocale();
  const c = copy.freeTools.pdf;
  const inputId = useId();
  const [fileName, setFileName] = useState<string | null>(null);
  const [inspection, setInspection] = useState<PdfInspection | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleFile(file: File | undefined) {
    setInspection(null);
    setError(null);
    setFileName(file?.name ?? null);
    if (!file) return;
    setBusy(true);
    try {
      const bytes = await readPdfFileBytes(file);
      setInspection(await inspectPdf(bytes, file.name));
    } catch (caught) {
      setInspection(null);
      setError(caught instanceof Error ? caught.message : copy.common.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <FileSearch className="h-5 w-5 text-primary" aria-hidden="true" />
          {c.inspectTitle}
        </CardTitle>
        <CardDescription>{c.inspectHint}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor={inputId}>{c.pickSingle}</Label>
          <Input
            id={inputId}
            type="file"
            accept="application/pdf,.pdf"
            disabled={busy}
            onChange={(event) => void handleFile(event.target.files?.[0])}
          />
          {fileName ? <p className="text-xs text-muted-foreground" dir="ltr">{fileName}</p> : null}
        </div>

        {error ? (
          <p role="alert" className="text-sm text-destructive">{error}</p>
        ) : null}

        {inspection ? (
          <div className="space-y-3">
            <Badge variant="secondary">{`${c.pageCount}: ${inspection.pageCount}`}</Badge>
            <div className="max-h-64 overflow-y-auto rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-muted/80 backdrop-blur">
                  <tr>
                    <th className="px-3 py-2 text-start font-medium">#</th>
                    <th className="px-3 py-2 text-start font-medium">{c.pageSize}</th>
                  </tr>
                </thead>
                <tbody>
                  {inspection.pages.map((page) => (
                    <tr key={page.index} className="border-t border-border">
                      <td className="px-3 py-1.5 tabular-nums">{page.pageNumber}</td>
                      <td className="px-3 py-1.5 tabular-nums" dir="ltr">
                        {`${Math.round(page.widthPt)} × ${Math.round(page.heightPt)} pt`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
