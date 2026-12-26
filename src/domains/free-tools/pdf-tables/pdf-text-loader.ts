import { type PdfTextItem } from "./types";

/**
 * Client-only pdfjs-dist text loader (S3-OPERA). Extracts the vector text
 * layer (NOT OCR) as positioned items for the clustering engine. The worker
 * is resolved through the bundler exactly like the existing /free-tools/pdf
 * preview — no CDN, fully local; a failed worker URL falls back to pdfjs's
 * main-thread engine.
 */

const MAX_PAGES = 5;
const PAGE_Y_OFFSET = 10000; // keeps pages in order after coordinate concat

export async function loadPdfTextItems(bytes: Uint8Array, maxPages = MAX_PAGES): Promise<PdfTextItem[]> {
  const pdfjs = await import("pdfjs-dist");
  try {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/build/pdf.worker.min.mjs",
      import.meta.url,
    ).toString();
  } catch {
    // Worker URL resolution failed — pdfjs falls back to its main-thread engine.
  }
  const copy = new Uint8Array(bytes);
  const loadingTask = pdfjs.getDocument({ data: copy });
  const doc = await loadingTask.promise;
  const items: PdfTextItem[] = [];
  const pageCount = Math.min(doc.numPages, maxPages);
  for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
    const page = await doc.getPage(pageNumber);
    const content = await page.getTextContent();
    for (const raw of content.items) {
      if (!("str" in raw) || !("transform" in raw)) continue;
      const textItem = raw as { str: string; transform: number[]; width: number; height: number };
      if (textItem.str.trim().length === 0) continue;
      items.push({
        str: textItem.str,
        x: textItem.transform[4],
        y: textItem.transform[5] - (pageNumber - 1) * PAGE_Y_OFFSET,
        width: textItem.width,
        height: textItem.height,
      });
    }
    page.cleanup();
  }
  void loadingTask.destroy();
  return items;
}
