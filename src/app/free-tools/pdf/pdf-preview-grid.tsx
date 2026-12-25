"use client";

import * as React from "react";
import { AlertTriangle } from "lucide-react";

/**
 * pdfjs-dist (Apache-2.0, Wave TURBO-OSS) visual thumbnail grid — 100% in the
 * browser. This component is loaded via next/dynamic(..., { ssr: false }) and
 * itself lazy-imports `pdfjs-dist` inside the effect, so the heavy engine
 * never touches the main bundle. If the worker is unavailable (headless test
 * environments, blocked assets) it degrades gracefully to an explicit notice
 * — never a crash.
 */

export interface PdfPreviewGridProps {
  bytes: Uint8Array;
  maxPages?: number;
}

interface ThumbState {
  pageNumber: number;
  url: string;
}

const THUMBNAIL_WIDTH_PX = 220;

export function PdfPreviewGrid({ bytes, maxPages = 12 }: PdfPreviewGridProps) {
  const [thumbs, setThumbs] = React.useState<ThumbState[]>([]);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [totalPages, setTotalPages] = React.useState<number | null>(null);

  React.useEffect(() => {
    let cancelled = false;
    const createdUrls: string[] = [];

    async function renderThumbnails() {
      try {
        const pdfjs = await import("pdfjs-dist");
        try {
          pdfjs.GlobalWorkerOptions.workerSrc = new URL(
            "pdfjs-dist/build/pdf.worker.min.mjs",
            import.meta.url,
          ).toString();
        } catch {
          // Worker URL resolution failed — pdfjs falls back to its main-thread
          // engine; the explicit try/catch below still guards the render.
        }
        const copy = new Uint8Array(bytes);
        const loadingTask = pdfjs.getDocument({ data: copy });
        const doc = await loadingTask.promise;
        if (cancelled) {
          void loadingTask.destroy();
          return;
        }
        setTotalPages(doc.numPages);
        const pageCount = Math.min(doc.numPages, maxPages);
        const results: ThumbState[] = [];
        for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
          const page = await doc.getPage(pageNumber);
          const base = page.getViewport({ scale: 1 });
          const scale = Math.min(1.5, THUMBNAIL_WIDTH_PX / base.width);
          const viewport = page.getViewport({ scale });
          const canvas = document.createElement("canvas");
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          const context = canvas.getContext("2d");
          if (!context) continue;
          await page.render({ canvas, canvasContext: context, viewport }).promise;
          const url = canvas.toDataURL("image/png");
          createdUrls.push(url);
          results.push({ pageNumber, url });
          page.cleanup();
        }
        if (!cancelled) setThumbs(results);
        void loadingTask.destroy();
      } catch {
        if (!cancelled) {
          setThumbs([]);
          setNotice(
            "تعذّر توليد المعاينات المرئية في هذه البيئة — يمكنك الاستمرار بالفحص والدمج والتقسيم كالمعتاد.",
          );
        }
      }
    }

    void renderThumbnails();
    return () => {
      cancelled = true;
      createdUrls.forEach((url) => URL.revokeObjectURL?.(url));
    };
  }, [bytes, maxPages]);

  if (notice) {
    return (
      <p
        role="status"
        className="flex items-start gap-2 rounded-lg border border-border bg-muted/30 p-3 text-sm text-muted-foreground"
      >
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        {notice}
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {totalPages !== null && totalPages > thumbs.length ? (
        <p className="text-xs text-muted-foreground">
          تُعرض أول {thumbs.length} صفحة من أصل {totalPages} — استخدم الفحص أو التقسيم لبقية
          الملف.
        </p>
      ) : null}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" aria-label="معاينات الصفحات">
        {thumbs.map((thumb) => (
          <li key={thumb.pageNumber} className="space-y-1 rounded-xl border border-border p-2">
            {/* eslint-disable-next-line @next/next/no-img-element -- data URL from client canvas */}
            <img
              src={thumb.url}
              alt={`معاينة الصفحة ${thumb.pageNumber}`}
              className="block w-full rounded-lg border border-border bg-white"
            />
            <p className="text-center text-xs text-muted-foreground">صفحة {thumb.pageNumber}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default PdfPreviewGrid;
