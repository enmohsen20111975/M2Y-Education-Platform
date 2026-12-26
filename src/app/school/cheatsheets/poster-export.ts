import { POSTER_HEIGHT, POSTER_WIDTH } from "@/domains/school/cheatsheets/poster-svg";

/**
 * Client-only export pipeline for the cheat-sheet posters (S2-OPERA): the
 * pure-SVG string produced by the domain renderer is turned into a PNG via
 * the browser Canvas API, saved as an .svg file, or printed on A4 — 100%
 * client-side, no servers, no dependencies (docs/08 honesty rule: we market
 * exactly what the tool is).
 */

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Rasterizes the poster SVG to a crisp 2× PNG blob via Canvas. */
export function svgToPngBlob(svg: string, scale = 2): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const svgUrl = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = POSTER_WIDTH * scale;
      canvas.height = POSTER_HEIGHT * scale;
      const context = canvas.getContext("2d");
      if (!context) {
        URL.revokeObjectURL(svgUrl);
        reject(new Error("Canvas 2D context unavailable."));
        return;
      }
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(svgUrl);
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("PNG encoding failed."))),
        "image/png",
      );
    };
    image.onerror = () => {
      URL.revokeObjectURL(svgUrl);
      reject(new Error("SVG rasterization failed."));
    };
    image.src = svgUrl;
  });
}

/** One-click "تحميل صورة للمراجعة": SVG → Canvas PNG download. */
export async function downloadPosterPng(svg: string, filename: string): Promise<void> {
  downloadBlob(await svgToPngBlob(svg), filename);
}

/** Vector download (crisp at any zoom — ideal for WhatsApp documents). */
export function downloadPosterSvg(svg: string, filename: string): void {
  downloadBlob(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }), filename);
}

/** Prints the poster on an A4 page through a hidden iframe (no popups). */
export function printPosterSvg(svg: string, title: string): void {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = "position:fixed;width:0;height:0;border:0;visibility:hidden;";
  document.body.appendChild(frame);
  const doc = frame.contentDocument;
  if (!doc) {
    frame.remove();
    return;
  }
  doc.open();
  doc.write(
    `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${title}</title>` +
      `<style>@page{size:A4 portrait;margin:8mm}html,body{margin:0;padding:0;background:#fff}svg{width:100%;height:auto}</style>` +
      `</head><body>${svg}</body></html>`,
  );
  doc.close();
  window.setTimeout(() => {
    frame.contentWindow?.focus();
    frame.contentWindow?.print();
    window.setTimeout(() => frame.remove(), 1500);
  }, 350);
}
