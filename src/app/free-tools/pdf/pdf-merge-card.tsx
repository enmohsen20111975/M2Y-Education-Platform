"use client";

import { ChangeEvent, useId, useState } from "react";
import { Layers, Trash2, X, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { StatusBanner } from "@/components/shared/status-banner";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { baseName, downloadBytes, mergePdfs, readPdfFileBytes } from "@/domains/free-tools/pdf";

/**
 * Merge card: combines the selected PDFs in selection order and triggers a
 * local download. Failures (invalid/encrypted/empty) surface explicitly.
 */
export function PdfMergeCard() {
  const { copy } = useLocale();
  const c = copy.freeTools.pdf;
  const inputId = useId();
  const [files, setFiles] = useState<File[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function handleAdd(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    if (selected.length === 0) return;
    setFiles((current) => [...current, ...selected]);
    setNotice(null);
    setError(null);
    event.target.value = "";
  }

  function removeAt(index: number) {
    setFiles((current) => current.filter((_, position) => position !== index));
    setNotice(null);
    setError(null);
  }

  async function handleMerge() {
    setBusy(true);
    setNotice(null);
    setError(null);
    try {
      const inputs = [];
      for (const file of files) {
        inputs.push({ bytes: await readPdfFileBytes(file), label: file.name });
      }
      const merged = await mergePdfs(inputs);
      downloadBytes(merged, `m2y-merged-${baseName(files[0].name)}.pdf`);
      setNotice(c.mergeDone);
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
          <Layers className="h-5 w-5 text-primary" aria-hidden="true" />
          {c.mergeTitle}
        </CardTitle>
        <CardDescription>{c.mergeHint}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor={inputId}>{c.pickMultiple}</Label>
          <Input
            id={inputId}
            type="file"
            accept="application/pdf,.pdf"
            multiple
            disabled={busy}
            onChange={handleAdd}
          />
        </div>

        {files.length > 0 ? (
          <ul className="space-y-2" aria-label={c.pickMultiple}>
            {files.map((file, index) => (
              <li
                key={`${file.name}-${index}`}
                className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-sm"
              >
                <span className="flex items-center gap-2 truncate">
                  <Badge variant="outline">{index + 1}</Badge>
                  <span className="truncate" dir="ltr">{file.name}</span>
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={c.removeFile}
                  onClick={() => removeAt(index)}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        ) : null}

        {notice ? <StatusBanner state="success" title={notice} /> : null}
        {error ? <StatusBanner state="error" message={error} /> : null}

        <div className="flex flex-wrap gap-2">
          <Button onClick={() => void handleMerge()} disabled={busy || files.length < 2}>
            <Download className="h-4 w-4" aria-hidden="true" />
            {busy ? "..." : c.mergeButton}
          </Button>
          <Button
            variant="ghost"
            disabled={files.length === 0 || busy}
            onClick={() => {
              setFiles([]);
              setNotice(null);
              setError(null);
            }}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            {c.clearFiles}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
