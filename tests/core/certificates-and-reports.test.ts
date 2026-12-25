import { beforeAll, describe, expect, it } from "vitest";
import zlib from "node:zlib";
import { PDFArray, PDFDocument, PDFRawStream } from "pdf-lib";
import {
  buildCertificateSerialCode,
  generateCertificatePdf,
  sanitizeWinAnsiText,
} from "@/domains/certifications/certificate-pdf";
import { generateEngineeringReportPdf } from "@/domains/engineering/report-pdf";
import { GET as certificateGET } from "@/app/api/v1/certifications/certificate/route";
import { addQuestion, createExam, recordExamAttempt } from "@/core/db/exams";
import { createUser } from "@/core/db/users";
import { ensureSeedProducts } from "@/core/db/products";
import { ensureTestDb } from "./helpers/test-db";
import { jsonRequest, sessionCookieFor, uniqueEmail } from "./helpers/http";

/**
 * Wave PRO-CERTIFICATES-AND-REPORTS: official certificate PDFs, engineering
 * calculation report PDFs, deterministic serials, and the server-gated
 * certificate download route (canonical DAL only — no direct PrismaClient).
 */

const base = "http://localhost/api/v1/certifications/certificate";

/** Inflates every page content stream and decodes pdf-lib hex text runs. */
async function extractPdfText(bytes: Uint8Array): Promise<string> {
  const document = await PDFDocument.load(bytes);
  let text = "";
  for (const page of document.getPages()) {
    const contents = page.node.Contents();
    const items = contents instanceof PDFArray ? contents.asArray() : [contents];
    for (const item of items) {
      const stream = item instanceof PDFRawStream ? item : document.context.lookup(item);
      if (!(stream instanceof PDFRawStream)) continue;
      const inflated = zlib.inflateSync(Buffer.from(stream.getContents())).toString("latin1");
      text += inflated.replace(/<([0-9A-Fa-f]+)> Tj/g, (_match, hex: string) => ` ${Buffer.from(hex, "hex").toString("latin1")} `);
    }
  }
  return text;
}

beforeAll(() => {
  ensureTestDb();
});

describe("sanitizeWinAnsiText — StandardFonts never crash on arbitrary input", () => {
  it("transliterates Arabic and keeps WinAnsi-safe characters intact", () => {
    expect(sanitizeWinAnsiText("محمد أحمد")).toBe("MHMD AHMD");
    expect(sanitizeWinAnsiText("O'Brien–Smith €120")).toBe("O'Brien–Smith €120");
  });

  it("replaces unmappable characters instead of throwing", () => {
    const sanitized = sanitizeWinAnsiText("李小明 🎉");
    expect(sanitized).not.toContain("李");
    expect(typeof sanitized).toBe("string");
  });
});

describe("buildCertificateSerialCode — deterministic verification serial", () => {
  it("is deterministic and well formatted (M2Y-<CODE>-<YYYY>-<HASH6>)", () => {
    const input = { code: "CMRP", userId: "user-1", attemptId: "attempt-1", year: 2025 };
    const first = buildCertificateSerialCode(input);
    const second = buildCertificateSerialCode(input);
    expect(first).toBe(second);
    expect(first).toMatch(/^M2Y-CMRP-2025-[A-Z0-9]{6}$/);
  });

  it("differs for different identities and sanitizes exotic codes", () => {
    const base = { code: "CMRP", userId: "user-1", attemptId: "attempt-1", year: 2025 };
    const otherUser = buildCertificateSerialCode({ ...base, userId: "user-2" });
    const otherAttempt = buildCertificateSerialCode({ ...base, attemptId: "attempt-2" });
    expect(otherUser).not.toBe(buildCertificateSerialCode(base));
    expect(otherAttempt).not.toBe(buildCertificateSerialCode(base));
    expect(buildCertificateSerialCode({ ...base, code: "LSS" })).toMatch(/^M2Y-LSS-\d{4}-[A-Z0-9]{6}$/);
  });
});

describe("generateCertificatePdf — official completion certificate", () => {
  it("produces a valid one-page landscape A4 PDF with serial and learner data", async () => {
    const serial = buildCertificateSerialCode({ code: "CMRP", userId: "u-42", attemptId: "a-42", year: 2025 });
    const bytes = await generateCertificatePdf({
      certificationCode: "CMRP",
      certificationTitleEn: "Certified Maintenance & Reliability Professional",
      learnerName: "محمد أحمد عبد الله",
      learnerEmail: "learner@m2y.test",
      scorePercentage: 86.7,
      completedAt: new Date("2025-11-15T09:30:00Z"),
      serialCode: serial,
    });

    const magic = String.fromCharCode(...bytes.slice(0, 5));
    expect(magic).toBe("%PDF-");
    const document = await PDFDocument.load(bytes);
    expect(document.getPageCount()).toBe(1);
    const page = document.getPage(0);
    expect(page.getWidth()).toBeCloseTo(841.89, 1); // A4 landscape
    expect(page.getHeight()).toBeCloseTo(595.28, 1);

    const text = await extractPdfText(bytes);
    expect(text).toContain("CERTIFICATE OF COMPLETION");
    expect(text).toContain("M2Y EDUCATION ACADEMY");
    expect(text).toContain(serial);
    expect(text).toContain("CMRP");
    expect(text).toContain("MHMD AHMD ABD ALLH"); // sanitized Arabic name
    expect(text).toContain("86.7%");
  });

  it("handles arbitrary Unicode names (CJK, emoji, symbols) without throwing", async () => {
    const bytes = await generateCertificatePdf({
      certificationCode: "LSS",
      certificationTitleEn: "Lean Six Sigma",
      learnerName: "李小明 🎉 نام-دانشمند",
      learnerEmail: "unicode@m2y.test",
      scorePercentage: 92,
      completedAt: new Date("2025-01-02T00:00:00Z"),
      serialCode: buildCertificateSerialCode({ code: "LSS", userId: "u", attemptId: "a", year: 2025 }),
    });
    const document = await PDFDocument.load(bytes);
    expect(document.getPageCount()).toBe(1);
    const text = await extractPdfText(bytes);
    expect(text).toContain("unicode@m2y.test");
  });
});

describe("generateEngineeringReportPdf — pro calculation sheet", () => {
  it("produces a valid portrait A4 PDF containing inputs, results, units and notes", async () => {
    const bytes = await generateEngineeringReportPdf({
      toolTitle: "حاسبة هبوط الجهد في الكابلات",
      toolTitleEn: "Cable Voltage Drop Calculator",
      discipline: "كهربائية",
      generatedAt: new Date("2025-12-25T14:30:00Z"),
      projectNote: "مشروع مصنع الأسمنت — الخط الثاني",
      inputs: [
        { label: "Load Current", value: "120.000", unit: "A" },
        { label: "طول الكابل", value: "85.000", unit: "m" },
      ],
      results: [
        { label: "Voltage Drop", value: "2.834", unit: "V" },
        { label: "Drop Ratio", value: "0.7445", unit: "ratio" },
      ],
      notes: ["تحقق من تحمل الكابل للتيار القصير."],
    });

    const magic = String.fromCharCode(...bytes.slice(0, 5));
    expect(magic).toBe("%PDF-");
    const document = await PDFDocument.load(bytes);
    expect(document.getPageCount()).toBe(1);
    const page = document.getPage(0);
    expect(page.getWidth()).toBeCloseTo(595.28, 1); // A4 portrait
    expect(page.getHeight()).toBeCloseTo(841.89, 1);

    const text = await extractPdfText(bytes);
    expect(text).toContain("M2Y ENGINEERING");
    expect(text).toContain("Inputs");
    expect(text).toContain("Load Current");
    expect(text).toContain("120.000");
    expect(text).toContain("Results / Calculated Outputs");
    expect(text).toContain("2.834");
    expect(text).toContain("Engineering Notes & Warnings");
    expect(text).toContain("Page 1 of 1");
  });

  it("renders a disclaimer and page numbers, and survives empty optional fields", async () => {
    const bytes = await generateEngineeringReportPdf({
      toolTitle: "حاسبة اختبار",
      toolTitleEn: "Test Calculator",
      discipline: "ميكانيكية",
      generatedAt: new Date("2025-06-01T00:00:00Z"),
      inputs: [{ label: "Input", value: "1.000", unit: "mm" }],
      results: [{ label: "Output", value: "2.000", unit: "mm" }],
    });
    const text = await extractPdfText(bytes);
    expect(text).toContain("preliminary design support only");
    expect(text).toContain("Page 1 of 1");
  });
});

describe("GET /api/v1/certifications/certificate — server-gated download", () => {
  it("rejects unauthenticated requests with HTTP 401", async () => {
    await ensureSeedProducts();
    const response = await certificateGET(jsonRequest(`${base}?attemptId=does-not-matter`));
    expect(response.status).toBe(401);
    const body = (await response.json()) as { error?: { code?: string } };
    expect(body.error?.code).toBe("UNAUTHENTICATED");
  });

  it("issues a real PDF for a genuinely passed certification attempt", async () => {
    await ensureSeedProducts();
    const email = uniqueEmail("cert-holder");
    const user = await createUser({ email, passwordHash: "test-hash", name: "محمد أحمد" });

    const exam = await createExam({
      productSlug: "CERTIFICATIONS",
      slug: "cmrp-practice-exam",
      titleAr: "الامتحان التجريبي الشامل",
      titleEn: "CMRP Full Practice Exam",
      passScore: 70,
    });
    const questionOne = await addQuestion({ examId: exam.id, textAr: `سؤال أول ${Date.now()}`, options: ["أ", "ب"], correctIndex: 0 });
    const questionTwo = await addQuestion({ examId: exam.id, textAr: `سؤال ثانٍ ${Date.now()}`, options: ["أ", "ب"], correctIndex: 1 });
    const attempt = await recordExamAttempt({
      examId: exam.id,
      userId: user.id,
      answers: { [questionOne.id]: 0, [questionTwo.id]: 1 },
    });
    expect(attempt.passed).toBe(true);

    const cookie = sessionCookieFor(user.id, email, "STUDENT");
    const response = await certificateGET(jsonRequest(`${base}?attemptId=${encodeURIComponent(attempt.id)}`, { cookie }));
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/pdf");
    expect(response.headers.get("content-disposition")).toContain('filename="M2Y-Certificate-CMRP.pdf"');
    expect(response.headers.get("cache-control")).toBe("private, no-store");

    const bytes = new Uint8Array(await response.arrayBuffer());
    expect(String.fromCharCode(...bytes.slice(0, 5))).toBe("%PDF-");
    const document = await PDFDocument.load(bytes);
    expect(document.getPageCount()).toBe(1);
    const text = await extractPdfText(bytes);
    expect(text).toContain("CMRP");
    expect(text).toContain(email);
    expect(text).toContain("MHMD AHMD");
  });

  it("returns HTTP 403 for a failed attempt (no certificate without a real pass)", async () => {
    await ensureSeedProducts();
    const email = uniqueEmail("cert-failed");
    const user = await createUser({ email, passwordHash: "test-hash" });

    const exam = await createExam({
      productSlug: "CERTIFICATIONS",
      slug: "cmrp-practice-exam-failed",
      titleAr: "الامتحان التجريبي الشامل",
      titleEn: "CMRP Full Practice Exam",
      passScore: 70,
    });
    const questionOne = await addQuestion({ examId: exam.id, textAr: `سؤال فاشل أ ${Date.now()}`, options: ["أ", "ب"], correctIndex: 0 });
    const questionTwo = await addQuestion({ examId: exam.id, textAr: `سؤال فاشل ب ${Date.now()}`, options: ["أ", "ب"], correctIndex: 1 });
    const attempt = await recordExamAttempt({
      examId: exam.id,
      userId: user.id,
      answers: { [questionOne.id]: 1, [questionTwo.id]: 0 }, // 0 correct → failed
    });
    expect(attempt.passed).toBe(false);

    const cookie = sessionCookieFor(user.id, email, "STUDENT");
    const response = await certificateGET(jsonRequest(`${base}?attemptId=${encodeURIComponent(attempt.id)}`, { cookie }));
    expect(response.status).toBe(403);
    const body = (await response.json()) as { error?: { code?: string } };
    expect(body.error?.code).toBe("FORBIDDEN");
  });

  it("returns HTTP 400 when attemptId is missing", async () => {
    await ensureSeedProducts();
    const email = uniqueEmail("cert-missing");
    const user = await createUser({ email, passwordHash: "test-hash" });
    const cookie = sessionCookieFor(user.id, email, "STUDENT");
    const response = await certificateGET(jsonRequest(base, { cookie }));
    expect(response.status).toBe(400);
  });
});
