"use client";

import { useId, useState } from "react";
import { Scissors, Download, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { StatusBanner } from "@/components/shared/status-banner";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { baseName, downloadBytes, readPdfFileBytes, splitPdf } from "@/domains/free-tools/pdf";

/**
 * Split card: extracts a page range (e.g. `1-3,5`) into a standalone PDF.
 * The original file stays untouched; failures surface with typed messages.
 */
export function PdfSplitCard() {
  const { copy } = useLocale();
  const c = copy.freeTools.pdf;
  const fileId = useId();
  const rangeId = useId();
  const [file, setFile] = useState<File | null>(null);
  const [range, setRange] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSplit() {
    if (!file) return;
    setBusy(true);
    setNotice(null);
    setError(null);
    try {
      const bytes = await readPdfFileBytes(file);
      const extracted = await splitPdf(bytes, range, file.name);
      downloadBytes(extracted.bytes, `${baseName(file.name)}-pages-${extracted.rangeSpec}.pdf`);
      setNotice(`${c.splitDone} (${extracted.pages.join(", ")})`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : copy.common.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Scissors className="h-5 w-5 text-primary" aria-hidden="true" />
          {c.splitTitle}
        </CardTitle>
        <CardDescription>{c.splitHint}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor={fileId}>{c.pickSingle}</Label>
            <Input
              id={fileId}
              type="file"
              accept="application/pdf,.pdf"
              disabled={busy}
              onChange={(event) => {
                setFile(event.target.files?.[0] ?? null);
                setNotice(null);
                setError(null);
              }}
            />
            {file ? <p className="text-xs text-muted-foreground" dir="ltr">{file.name}</p> : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor={rangeId}>{c.splitRangeLabel}</Label>
            <Input
              id={rangeId}
              value={range}
              onChange={(event) => setRange(event.target.value)}
              placeholder={c.splitRangePlaceholder}
              dir="ltr"
              disabled={busy}
            />
          </div>
        </div>

        {notice ? <StatusBanner state="success" title={notice} /> : null}
        {error ? <StatusBanner state="error" message={error} /> : null}

        <div className="flex flex-wrap gap-2">
          <Button onClick={() => void handleSplit()} disabled={busy || !file || range.trim().length === 0}>
            <Download className="h-4 w-4" aria-hidden="true" />
            {busy ? "..." : c.splitButton}
          </Button>
          <Button
            variant="ghost"
            disabled={!file || busy}
            onClick={() => {
              setFile(null);
              setRange("");
              setNotice(null);
              setError(null);
            }}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            {c.clearFiles}
          </Button>
        </div>
        {notice ? <Badge variant="secondary">{c.downloadSplit}</Badge> : null}
      </CardContent>
    </Card>
  );
}
