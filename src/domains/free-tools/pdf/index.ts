/**
 * Public surface of the free PDF studio domain (Wave W7).
 * `pdf-service.ts` is the canonical engine (client/server-safe pure pdf-lib);
 * `browser.ts` adds File/Blob glue for UI use only.
 */

export {
  PdfStudioError,
  inspectPdf,
  mergePdfs,
  parsePageRange,
  formatPageRange,
  splitPdf,
  createSamplePdf,
} from "./pdf-service";
export type { PdfStudioErrorCode, PdfInspection, PdfPageInfo } from "./pdf-service";

export { addStamps, addWatermark, PdfAnnotationError, rotatePages } from "./annotate-service";
export type { PdfAnnotationErrorCode, RotateOptions, StampOptions, WatermarkOptions } from "./annotate-service";

export { readPdfFileBytes, downloadBytes, baseName } from "./browser";
