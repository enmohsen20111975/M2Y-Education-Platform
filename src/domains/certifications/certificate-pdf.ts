import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";

/**
 * Official M2Y completion-certificate PDF generator (Wave PRO-CERTIFICATES).
 * Pure TypeScript over pdf-lib StandardFonts only: every dynamic string is
 * passed through the WinAnsi sanitizer so arbitrary learner names (Arabic or
 * any Unicode) can never crash font encoding, and the visible certificate
 * text stays crisp English/ASCII for print-ready output. No node/browser
 * specific APIs — runs on the server (certificate route) and in Vitest.
 *
 * A4 landscape, double border, deterministic verification serial:
 *   M2Y-<CODE>-<YYYY>-<HASH6>
 */

// ─────────────────────────── Public contract ───────────────────────────

export interface CertificatePdfData {
  /** Official certification code, e.g. "CMRP" (kept ASCII by the catalog). */
  certificationCode: string;
  /** English certification title from the canonical catalog. */
  certificationTitleEn: string;
  /** Learner display name — may be any Unicode; sanitized internally. */
  learnerName: string;
  /** Learner email (ASCII). */
  learnerEmail: string;
  /** Passing score percentage, e.g. 86.7. */
  scorePercentage: number;
  /** Completion date (the passing attempt submission). */
  completedAt: Date;
  /** Deterministic verification serial from buildCertificateSerialCode. */
  serialCode: string;
  /** Issuing organization branding override (defaults to M2Y Education Academy). */
  issuingOrganizationEn?: string;
}

// ─────────────────────────── WinAnsi-safe text ───────────────────────────

/**
 * Informal Latin transliteration for Arabic letters so Arabic learner names
 * render as readable uppercase initials instead of "?" placeholders.
 */
const ARABIC_TRANSLITERATION: Readonly<Record<string, string>> = {
  ا: "A", أ: "A", إ: "I", آ: "AA", ب: "B", ت: "T", ث: "TH", ج: "J", ح: "H",
  خ: "KH", د: "D", ذ: "DH", ر: "R", ز: "Z", س: "S", ش: "SH", ص: "S", ض: "D",
  ط: "T", ظ: "Z", ع: "A", غ: "GH", ف: "F", ق: "Q", ك: "K", ل: "L", م: "M",
  ن: "N", ه: "H", و: "W", ي: "Y", ى: "A", ء: "", ئ: "Y", ؤ: "W", ة: "H",
};

/** Conservative subset guaranteed inside WinAnsiEncoding (safe for StandardFonts). */
const WINANSI_EXTRA =
  "\u20AC\u201A\u0192\u201E\u2026\u2020\u2021\u02C6\u2030\u0160\u2039\u0152\u017D" +
  "\u2018\u2019\u201C\u201D\u2022\u2013\u2014\u02DC\u2122\u0161\u203A\u0153\u017E\u0178";

function isWinAnsiSafe(char: string): boolean {
  if (ARABIC_TRANSLITERATION[char] !== undefined) return false;
  const code = char.charCodeAt(0);
  if (char.length === 1 && code >= 0x20 && code <= 0x7e) return true;
  if (char.length === 1 && code >= 0xc0 && code <= 0xff) return true;
  return WINANSI_EXTRA.includes(char);
}

/**
 * Single canonical sanitizer for pdf-lib StandardFonts text: NFKD-normalizes,
 * strips combining marks, transliterates Arabic letters, and replaces any
 * remaining non-WinAnsi character with "?" — never throws, never garbles.
 */
export function sanitizeWinAnsiText(value: string): string {
  let output = "";
  const normalized = value.normalize("NFKD").replace(/\p{M}/gu, "");
  for (const char of normalized) {
    const arabic = ARABIC_TRANSLITERATION[char];
    if (arabic !== undefined) {
      output += arabic;
      continue;
    }
    output += isWinAnsiSafe(char) ? char : "?";
  }
  return output.replace(/\s+/g, " ").trim();
}

/** Shrinks the font size until the text fits maxWidth (never below minSize). */
export function fitFontSize(
  text: string,
  font: PDFFont,
  startSize: number,
  minSize: number,
  maxWidth: number,
): number {
  let size = startSize;
  while (size > minSize && font.widthOfTextAtSize(text, size) > maxWidth) {
    size -= 0.5;
  }
  return size;
}

/** Greedy word-wrap for PDF text lines (used by certificates and reports). */
export function wrapPdfText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const words = sanitizeWinAnsiText(text).split(" ").filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth || !current) {
      current = candidate;
      continue;
    }
    lines.push(current);
    current = word;
  }
  if (current) lines.push(current);
  return lines;
}

// ─────────────────────────── Deterministic serial ───────────────────────────

/** cyrb53 — small, fast, deterministic 53-bit string hash (pure JS). */
function cyrb53(input: string): number {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let index = 0; index < input.length; index += 1) {
    const ch = input.charCodeAt(index);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

export interface CertificateSerialInput {
  code: string;
  userId: string;
  attemptId: string;
  year: number;
}

/**
 * Deterministic verification serial: same (code, user, attempt, year) always
 * yields the same code — M2Y-<CODE>-<YYYY>-<HASH6> (HASH6 = base36 cyrb53).
 */
export function buildCertificateSerialCode(input: CertificateSerialInput): string {
  const code = sanitizeWinAnsiText(input.code).toUpperCase().replace(/[^A-Z0-9]/g, "") || "CERT";
  const year = Number.isInteger(input.year) ? String(input.year).padStart(4, "0").slice(-4) : "0000";
  const hash = cyrb53(`${input.userId}:${input.attemptId}:${input.year}`);
  const hash6 = hash.toString(36).padStart(6, "0").slice(-6).toUpperCase();
  return `M2Y-${code}-${year}-${hash6}`;
}

// ─────────────────────────── PDF generation ───────────────────────────

const PAGE_WIDTH = 841.89; // A4 landscape
const PAGE_HEIGHT = 595.28;

const NAVY = rgb(0.09, 0.15, 0.3);
const TEAL = rgb(0.02, 0.47, 0.45);
const GOLD = rgb(0.72, 0.53, 0.18);
const INK = rgb(0.1, 0.12, 0.16);
const MUTED = rgb(0.38, 0.42, 0.48);

function drawCentered(
  page: PDFPage,
  text: string,
  font: PDFFont,
  size: number,
  y: number,
  color = INK,
): void {
  const safe = sanitizeWinAnsiText(text);
  const width = font.widthOfTextAtSize(safe, size);
  page.drawText(safe, { x: (PAGE_WIDTH - width) / 2, y, size, font, color });
}

function drawInfoColumn(
  page: PDFPage,
  centerX: number,
  label: string,
  value: string,
  regular: PDFFont,
  bold: PDFFont,
  y: number,
): void {
  drawCentered(page, label, regular, 8.5, y + 14, MUTED);
  drawCentered(page, value, bold, 11.5, y, NAVY);
}

/**
 * Generates the official one-page A4 landscape completion certificate.
 * Returns raw PDF bytes starting with the %PDF- signature.
 */
export async function generateCertificatePdf(data: CertificatePdfData): Promise<Uint8Array> {
  const document = await PDFDocument.create();
  const page = document.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  const regular = await document.embedFont(StandardFonts.Helvetica);
  const bold = await document.embedFont(StandardFonts.HelveticaBold);
  const italic = await document.embedFont(StandardFonts.HelveticaOblique);

  const organization = sanitizeWinAnsiText(
    data.issuingOrganizationEn ?? "M2Y Education Academy",
  ).toUpperCase();
  const learnerName = sanitizeWinAnsiText(data.learnerName) || sanitizeWinAnsiText(data.learnerEmail);
  const learnerEmail = sanitizeWinAnsiText(data.learnerEmail);
  const certificationTitle = sanitizeWinAnsiText(data.certificationTitleEn);
  const serial = sanitizeWinAnsiText(data.serialCode).toUpperCase();
  const completionDate = data.completedAt.toISOString().slice(0, 10);
  const score = `${data.scorePercentage.toFixed(1)}%`;

  // Double border frame.
  page.drawRectangle({
    x: 22, y: 22, width: PAGE_WIDTH - 44, height: PAGE_HEIGHT - 44,
    borderColor: NAVY, borderWidth: 2.5,
  });
  page.drawRectangle({
    x: 32, y: 32, width: PAGE_WIDTH - 64, height: PAGE_HEIGHT - 64,
    borderColor: GOLD, borderWidth: 0.8,
  });

  // Issuing branding header.
  drawCentered(page, organization, bold, 19, PAGE_HEIGHT - 72, NAVY);
  drawCentered(
    page,
    "Professional Training & International Certification Preparation",
    regular, 9.5, PAGE_HEIGHT - 90, MUTED,
  );
  page.drawLine({
    start: { x: PAGE_WIDTH / 2 - 130, y: PAGE_HEIGHT - 102 },
    end: { x: PAGE_WIDTH / 2 + 130, y: PAGE_HEIGHT - 102 },
    thickness: 1.2, color: TEAL,
  });

  // Title.
  drawCentered(page, "CERTIFICATE OF COMPLETION", bold, 30, PAGE_HEIGHT - 148, NAVY);

  // Learner block.
  drawCentered(page, "This certificate is proudly presented to", italic, 11.5, PAGE_HEIGHT - 190, MUTED);
  const nameSize = fitFontSize(learnerName, bold, 30, 14, PAGE_WIDTH - 220);
  drawCentered(page, learnerName, bold, nameSize, PAGE_HEIGHT - 232, INK);
  const nameWidth = bold.widthOfTextAtSize(learnerName, nameSize);
  page.drawLine({
    start: { x: (PAGE_WIDTH - nameWidth) / 2 - 24, y: PAGE_HEIGHT - 244 },
    end: { x: (PAGE_WIDTH + nameWidth) / 2 + 24, y: PAGE_HEIGHT - 244 },
    thickness: 1.1, color: GOLD,
  });
  drawCentered(page, learnerEmail, regular, 10, PAGE_HEIGHT - 262, MUTED);

  // Certification block.
  drawCentered(
    page,
    "for successfully completing the preparation program and passing the practice examination of",
    regular, 11, PAGE_HEIGHT - 300, MUTED,
  );
  const certLine = `${data.certificationCode} — ${certificationTitle}`;
  const certSize = fitFontSize(certLine, bold, 16, 10, PAGE_WIDTH - 200);
  drawCentered(page, certLine, bold, certSize, PAGE_HEIGHT - 332, TEAL);

  // Facts row: score / date / serial.
  const factsY = 132;
  drawInfoColumn(page, PAGE_WIDTH / 4, "SCORE", score, regular, bold, factsY);
  drawInfoColumn(page, PAGE_WIDTH / 2, "DATE OF COMPLETION", completionDate, regular, bold, factsY);
  drawInfoColumn(page, (PAGE_WIDTH * 3) / 4, "VERIFICATION SERIAL", serial, regular, bold, factsY);

  // Footer.
  drawCentered(
    page,
    "Issued electronically by the M2Y Education Academy — authenticity is verified by the serial code above.",
    regular, 8.5, 74, MUTED,
  );
  drawCentered(page, `Issued on ${completionDate}`, regular, 8.5, 60, MUTED);

  return document.save();
}
