import {
  PDFDocument,
  type PDFFont,
  type PDFPage,
  type PDFPageDrawTextOptions,
} from "pdf-lib";

/**
 * Canonical PDF studio engine for the free lead-magnet suite (Wave W7).
 * 100% client-side pdf-lib (MIT) — zero server compute, zero uploads
 * (docs/04: free PDF tools run entirely in the browser). Every failure is
 * loud and typed: no silent truncation, no fake page counts.
 */

export type PdfStudioErrorCode =
  | "EMPTY_INPUT"
  | "INVALID_PDF"
  | "ENCRYPTED_PDF"
  | "EMPTY_RANGE"
  | "INVALID_RANGE"
  | "PAGE_OUT_OF_RANGE"
  | "MERGE_EMPTY";

export class PdfStudioError extends Error {
  readonly code: PdfStudioErrorCode;
  constructor(code: PdfStudioErrorCode, message: string) {
    super(message);
    this.name = "PdfStudioError";
    this.code = code;
  }
}

export interface PdfPageInfo {
  /** Zero-based page index. */
  index: number;
  /** One-based human page number. */
  pageNumber: number;
  widthPt: number;
  heightPt: number;
}

export interface PdfInspection {
  pageCount: number;
  pages: PdfPageInfo[];
}

const LOAD_OPTIONS = { ignoreEncryption: false, updateMetadata: false } as const;

/** Loads a PDF strictly: encrypted files fail loudly (no silent unlock). */
async function loadStrict(bytes: Uint8Array, label: string): Promise<PDFDocument> {
  if (!bytes || bytes.byteLength === 0) {
    throw new PdfStudioError("EMPTY_INPUT", `${label}: الملف فارغ.`);
  }
  try {
    return await PDFDocument.load(bytes, LOAD_OPTIONS);
  } catch (error) {
    const encrypted = error instanceof Error && /encrypt/i.test(error.message);
    throw new PdfStudioError(
      encrypted ? "ENCRYPTED_PDF" : "INVALID_PDF",
      encrypted
        ? `${label}: الملف محمي بكلمة مرور ولا يمكن معالجته.`
        : `${label}: الملف ليس PDF صالحاً.`,
    );
  }
}

/** Inspects a PDF: page count and per-page sizes in PDF points (72 pt/inch). */
export async function inspectPdf(bytes: Uint8Array, label = "PDF"): Promise<PdfInspection> {
  const doc = await loadStrict(bytes, label);
  const pages: PdfPageInfo[] = doc.getPageIndices().map((index) => {
    const { width, height } = doc.getPage(index).getSize();
    return { index, pageNumber: index + 1, widthPt: width, heightPt: height };
  });
  return { pageCount: pages.length, pages };
}

/**
 * Merges PDFs in the given order into one downloadable document.
 * Page order is preserved exactly (document order → page order).
 */
export async function mergePdfs(
  inputs: Array<{ bytes: Uint8Array; label: string }>,
): Promise<Uint8Array> {
  if (inputs.length === 0) {
    throw new PdfStudioError("MERGE_EMPTY", "اختر ملف PDF واحداً على الأقل للدمج.");
  }
  const merged = await PDFDocument.create();
  merged.setProducer("M2Y Free PDF Studio (pdf-lib)");
  for (const input of inputs) {
    const source = await loadStrict(input.bytes, input.label);
    const copied = await merged.copyPages(source, source.getPageIndices());
    for (const page of copied) {
      merged.addPage(page);
    }
  }
  return merged.save();
}

/**
 * Parses a page-range spec like `1-3,5` (1-based, inclusive) into a sorted
 * list of zero-based page indices. Duplicate tokens collapse; failures are
 * loud and typed.
 */
export function parsePageRange(spec: string, pageCount: number): number[] {
  const trimmed = spec.trim();
  if (trimmed.length === 0) {
    throw new PdfStudioError("EMPTY_RANGE", "اكتب نطاق الصفحات أولاً (مثال: 1-3,5).");
  }
  if (pageCount <= 0) {
    throw new PdfStudioError("PAGE_OUT_OF_RANGE", "المستند لا يحتوي صفحات.");
  }
  const seen = new Set<number>();
  for (const token of trimmed.split(",")) {
    const part = token.trim();
    if (part.length === 0) {
      throw new PdfStudioError("INVALID_RANGE", `نطاق غير صالح: "${token}" — استخدم صيغة 1-3,5.`);
    }
    const bounds = part.split("-");
    let start: number;
    let end: number;
    if (bounds.length === 1) {
      start = end = Number(part);
    } else if (bounds.length === 2) {
      start = Number(bounds[0]);
      end = Number(bounds[1]);
    } else {
      throw new PdfStudioError("INVALID_RANGE", `نطاق غير صالح: "${part}".`);
    }
    if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < start) {
      throw new PdfStudioError(
        "INVALID_RANGE",
        `نطاق غير صالح: "${part}" — أرقام صحيحة فقط والبداية قبل النهاية.`,
      );
    }
    if (start > pageCount || end > pageCount) {
      throw new PdfStudioError(
        "PAGE_OUT_OF_RANGE",
        `الصفحة خارج نطاق المستند (${pageCount} صفحة): "${part}".`,
      );
    }
    for (let page = start; page <= end; page += 1) {
      seen.add(page - 1);
    }
  }
  return [...seen].sort((a, b) => a - b);
}

/** Formats sorted zero-based page indices back to a compact 1-based spec (1-3,5). */
export function formatPageRange(sortedZeroBased: readonly number[]): string {
  if (sortedZeroBased.length === 0) return "";
  const oneBased = [...sortedZeroBased].sort((a, b) => a - b);
  const parts: string[] = [];
  let start = oneBased[0];
  let previous = oneBased[0];
  for (let i = 1; i <= oneBased.length; i += 1) {
    const current = oneBased[i];
    if (current !== previous + 1) {
      parts.push(start === previous ? `${start + 1}` : `${start + 1}-${previous + 1}`);
      start = current;
    }
    previous = current;
  }
  return parts.join(",");
}

/** Extracts a page range into a new standalone PDF (original untouched). */
export async function splitPdf(
  bytes: Uint8Array,
  rangeSpec: string,
  label = "PDF",
): Promise<{ bytes: Uint8Array; pages: number[]; rangeSpec: string }> {
  const source = await loadStrict(bytes, label);
  const indices = parsePageRange(rangeSpec, source.getPageCount());
  const output = await PDFDocument.create();
  output.setProducer("M2Y Free PDF Studio (pdf-lib)");
  const copied = await output.copyPages(source, indices);
  for (const page of copied) {
    output.addPage(page);
  }
  return {
    bytes: await output.save(),
    pages: indices.map((index) => index + 1),
    rangeSpec: formatPageRange(indices),
  };
}

/**
 * Builds a tiny labeled sample PDF in-memory (used by tests and the demo
 * generator). Text labels make page order verifiable after merge/split.
 */
export async function createSamplePdf(
  pages: Array<{ widthPt: number; heightPt: number; label: string }>,
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont("Helvetica");
  for (const spec of pages) {
    const page: PDFPage = doc.addPage([spec.widthPt, spec.heightPt]);
    const options: PDFPageDrawTextOptions = {
      x: 48,
      y: spec.heightPt - 72,
      size: 24,
      font: font as PDFFont,
    };
    page.drawText(spec.label, options);
  }
  return doc.save();
}
