/**
 * Client-only export helpers for the PDF Table Extractor (S3-OPERA):
 * blob downloads and clipboard copy — 100% browser-side, deterministic.
 */

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function downloadText(content: string, filename: string, mime = "text/csv;charset=utf-8"): void {
  downloadBlob(new Blob([`\ufeff${content}`], { type: mime }), filename);
}

export async function copyToClipboard(content: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(content);
    return true;
  } catch {
    return false;
  }
}
