"use client";

import dynamic from "next/dynamic";

/**
 * Client shell for the PDF Table Extractor (S3-OPERA): pdf.js and the file
 * picker are browser-only, so the extractor mounts with { ssr: false }.
 */

const PdfTableExtractor = dynamic(() => import("./pdf-table-extractor").then((mod) => mod.PdfTableExtractor), {
  ssr: false,
  loading: () => (
    <div className="flex h-[220px] items-center justify-center rounded-xl border bg-muted/30 text-sm text-muted-foreground">
      Loading extractor…
    </div>
  ),
});

export function PdfTablesView() {
  return <PdfTableExtractor />;
}
