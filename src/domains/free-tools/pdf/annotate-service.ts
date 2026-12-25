import { PDFDocument, StandardFonts, rgb, degrees, type PDFPage } from "pdf-lib";
import { parsePageRange } from "./pdf-service";

/**
 * Visual annotation engine for the free PDF studio (P2-Pro-Tools wave,
 * adapted from the staged pdf-editor advanced-features). Pure pdf-lib:
 * diagonal watermark, header/footer stamps with page numbers, and page
 * rotation — 100% client-side, zero uploads. Failures are loud and typed.
 *
 * NOTE: pdf-lib standard fonts cover the WinAnsi (Latin) repertoire only, so
 * stamp/watermark text is validated against it — Arabic text is rejected with
 * a clear typed error instead of silently producing a corrupt file.
 */

export type PdfAnnotationErrorCode =
  | "EMPTY_INPUT"
  | "INVALID_PDF"
  | "ENCRYPTED_PDF"
  | "EMPTY_TEXT"
  | "TEXT_NOT_LATIN"
  | "BAD_OPACITY"
  | "BAD_ROTATION"
  | "BAD_FONT_SIZE"
  | "PAGE_OUT_OF_RANGE";

export class PdfAnnotationError extends Error {
  readonly code: PdfAnnotationErrorCode;
  constructor(code: PdfAnnotationErrorCode, message: string) {
    super(message);
    this.name = "PdfAnnotationError";
    this.code = code;
  }
}

function fail(code: PdfAnnotationErrorCode, message: string): never {
  throw new PdfAnnotationError(code, message);
}

/** WinAnsi-safe Latin check: pdf-lib standard fonts cannot encode anything else. */
function assertLatin(text: string, label: string): void {
  if (!/^[\x20-\x7E\xA0-\xFF\n\r\t]*$/.test(text)) {
    fail("TEXT_NOT_LATIN", `${label}: خطوط PDF القياسية لا تدعم إلا الحروف اللاتينية (WinAnsi) — استخدم نصاً لاتينياً.`);
  }
}

function assertFiniteRange(value: number, min: number, max: number, code: PdfAnnotationErrorCode, message: string): void {
  if (!Number.isFinite(value) || value < min || value > max) fail(code, message);
}

interface LoadedDoc {
  doc: PDFDocument;
  pageCount: number;
}

async function loadForAnnotation(bytes: Uint8Array): Promise<LoadedDoc> {
  if (!bytes || bytes.length === 0) fail("EMPTY_INPUT", "ملف PDF فارغ — اختر ملفاً أولاً.");
  let doc: PDFDocument;
  try {
    doc = await PDFDocument.load(bytes, { ignoreEncryption: false, updateMetadata: false });
  } catch (caught) {
    const message = caught instanceof Error ? caught.message : "";
    if (/encrypt/i.test(message)) fail("ENCRYPTED_PDF", "الملف محمي بكلمة مرور — فك الحماية أولاً.");
    fail("INVALID_PDF", "الملف ليس مستند PDF صالحاً.");
  }
  const pages = doc.getPages();
  if (pages.length === 0) fail("INVALID_PDF", "المستند بلا صفحات.");
  return { doc, pageCount: pages.length };
}

/** Resolves an optional "1-3,5" style selection into zero-based indices. */
function resolvePages(spec: string | undefined, pageCount: number): number[] {
  if (spec === undefined || spec.trim() === "") {
    return Array.from({ length: pageCount }, (_, index) => index);
  }
  const pages = parsePageRange(spec, pageCount);
  if (pages.length === 0) fail("PAGE_OUT_OF_RANGE", "النطاق المحدد لا يطابق أي صفحة.");
  return pages;
}

function drawOn(page: PDFPage, draw: (page: PDFPage, width: number, height: number) => void): void {
  const { width, height } = page.getSize();
  draw(page, width, height);
}

export interface WatermarkOptions {
  text: string;
  /** 0..1 — recommended 0.15-0.35 for legibility under content. */
  opacity: number;
  /** Degrees counter-clockwise; diagonal default 45. */
  rotationDeg?: number;
  fontSize?: number;
  /** "1-3,7" subset, or omit for every page. */
  pages?: string;
  gray?: boolean;
}

/** Draws a diagonal watermark across the selected pages and returns new PDF bytes. */
export async function addWatermark(bytes: Uint8Array, options: WatermarkOptions): Promise<Uint8Array> {
  const text = options.text?.trim() ?? "";
  if (text.length === 0) fail("EMPTY_TEXT", "نص العلامة المائية فارغ.");
  assertLatin(text, "نص العلامة المائية");
  assertFiniteRange(options.opacity, 0.01, 1, "BAD_OPACITY", "الشفافية يجب أن تكون بين 0.01 و 1.");
  const rotationDeg = options.rotationDeg ?? 45;
  assertFiniteRange(rotationDeg, -180, 180, "BAD_ROTATION", "زاوية الدوران يجب أن تكون بين -180 و 180.");
  const fontSize = options.fontSize ?? 52;
  assertFiniteRange(fontSize, 8, 144, "BAD_FONT_SIZE", "حجم الخط يجب أن يكون بين 8 و 144.");

  const { doc, pageCount } = await loadForAnnotation(bytes);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const tint = options.gray === false ? rgb(0.85, 0.25, 0.2) : rgb(0.55, 0.57, 0.62);
  for (const pageIndex of resolvePages(options.pages, pageCount)) {
    const page = doc.getPage(pageIndex);
    drawOn(page, (target, width, height) => {
      target.drawText(text, {
        x: width / 2 - (font.widthOfTextAtSize(text, fontSize) / 2) * Math.cos((rotationDeg * Math.PI) / 180),
        y: height / 2 - (font.widthOfTextAtSize(text, fontSize) / 2) * Math.sin((rotationDeg * Math.PI) / 180),
        size: fontSize,
        font,
        color: tint,
        opacity: options.opacity,
        rotate: degrees(rotationDeg),
      });
    });
  }
  return doc.save({ useObjectStreams: false });
}

export interface StampOptions {
  headerText?: string;
  footerText?: string;
  /** Adds "Page {n} of {total}" at the footer centre. */
  showPageNumbers?: boolean;
  pageNumberTemplate?: string;
  fontSize?: number;
  pages?: string;
}

/** Stamps header/footer text (and page numbers) on the selected pages. */
export async function addStamps(bytes: Uint8Array, options: StampOptions): Promise<Uint8Array> {
  const header = options.headerText?.trim() ?? "";
  const footer = options.footerText?.trim() ?? "";
  const showNumbers = options.showPageNumbers ?? false;
  if (!header && !footer && !showNumbers) fail("EMPTY_TEXT", "أدخل نص ترويسة أو تذييل أو فعّل أرقام الصفحات.");
  if (header) assertLatin(header, "نص الترويسة");
  if (footer) assertLatin(footer, "نص التذييل");
  const fontSize = options.fontSize ?? 10;
  assertFiniteRange(fontSize, 6, 32, "BAD_FONT_SIZE", "حجم الخط يجب أن يكون بين 6 و 32.");

  const { doc, pageCount } = await loadForAnnotation(bytes);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const ink = rgb(0.25, 0.28, 0.32);
  for (const pageIndex of resolvePages(options.pages, pageCount)) {
    const page = doc.getPage(pageIndex);
    drawOn(page, (target, width, height) => {
      if (header) {
        target.drawText(header, { x: 40, y: height - 28, size: fontSize, font, color: ink });
      }
      if (footer) {
        target.drawText(footer, { x: 40, y: 20, size: fontSize, font, color: ink });
      }
      if (showNumbers) {
        const template = options.pageNumberTemplate ?? "Page {n} of {total}";
        const label = template.replace("{n}", String(pageIndex + 1)).replace("{total}", String(pageCount));
        assertLatin(label, "قالب أرقام الصفحات");
        const labelWidth = font.widthOfTextAtSize(label, fontSize);
        target.drawText(label, { x: width / 2 - labelWidth / 2, y: 20, size: fontSize, font, color: ink });
      }
    });
  }
  return doc.save({ useObjectStreams: false });
}

export interface RotateOptions {
  /** 90 | 180 | 270 degrees (clockwise). */
  rotationDeg: 90 | 180 | 270;
  pages?: string;
}

/** Rotates the selected pages (cumulative with existing rotation). */
export async function rotatePages(bytes: Uint8Array, options: RotateOptions): Promise<Uint8Array> {
  if (options.rotationDeg !== 90 && options.rotationDeg !== 180 && options.rotationDeg !== 270) {
    fail("BAD_ROTATION", "الزاوية المسموحة: 90 أو 180 أو 270 درجة.");
  }
  const { doc, pageCount } = await loadForAnnotation(bytes);
  for (const pageIndex of resolvePages(options.pages, pageCount)) {
    const page = doc.getPage(pageIndex);
    const current = page.getRotation().angle;
    page.setRotation(degrees((current + options.rotationDeg) % 360));
  }
  return doc.save({ useObjectStreams: false });
}
