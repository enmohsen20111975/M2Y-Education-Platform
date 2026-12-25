import { ApiError, apiErrorToResponse } from "@/core/auth/errors";
import { getCurrentUser } from "@/core/auth/service";
import { requireAuth } from "@/core/permissions/guards";
import { listExamsByProduct, listUserExamAttempts } from "@/core/db/exams";
import { getCatalogEntry } from "@/domains/certifications/catalog-registry";
import { buildCertificateSerialCode, generateCertificatePdf } from "@/domains/certifications/certificate-pdf";

export const dynamic = "force-dynamic";

/**
 * GET /api/v1/certifications/certificate?slug=cmrp&attemptId=...
 *
 * Official downloadable completion-certificate endpoint (Wave PRO-CERTIFICATES).
 * Server-gated (Constitution §9):
 *   1. requireAuth — 401 without a valid signed session cookie;
 *   2. the attemptId must belong to the session user (DAL query is scoped by
 *      userId — client-supplied ids can never leak another learner's data);
 *   3. the attempt must be a real DB-persisted PASS for an exam that belongs
 *      to the CERTIFICATIONS product (canonical DAL only — no direct
 *      PrismaClient) — otherwise 403;
 *   4. the exam slug maps to a certification in the canonical catalog
 *      ("cmrp-practice-exam" → "cmrp" convention, validated against the
 *      catalog registry so stray exam rows can never mint certificates).
 *
 * Success returns application/pdf with an attachment Content-Disposition and
 * Cache-Control: private, no-store.
 */

/** Maps a seeded certification exam slug back to its catalog certification slug. */
function certificationSlugFromExamSlug(examSlug: string): string | null {
  const suffix = "-practice-exam";
  if (!examSlug.endsWith(suffix)) return null;
  const candidate = examSlug.slice(0, examSlug.length - suffix.length);
  return getCatalogEntry(candidate) ? candidate : null;
}

function pdfResponse(bytes: Uint8Array, certificationCode: string): Response {
  return new Response(bytes as unknown as BodyInit, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="M2Y-Certificate-${certificationCode}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}

export async function GET(request: Request): Promise<Response> {
  try {
    const guard = requireAuth(request);
    if (!guard.ok) return guard.response;

    const url = new URL(request.url);
    const attemptId = url.searchParams.get("attemptId");
    if (!attemptId) {
      throw new ApiError("INVALID_INPUT", 400, "attemptId query parameter is required.");
    }
    const requestedSlug = url.searchParams.get("slug");

    const attempts = await listUserExamAttempts(guard.session.sub);
    const attempt = attempts.find((row) => row.id === attemptId);
    if (!attempt) {
      throw new ApiError("NOT_FOUND", 404, "Exam attempt not found for this account.");
    }
    if (!attempt.passed) {
      throw new ApiError("FORBIDDEN", 403, "Certificates are issued only for passing attempts.");
    }

    const certificationExams = await listExamsByProduct("CERTIFICATIONS");
    const exam = certificationExams.find((row) => row.id === attempt.examId);
    if (!exam) {
      throw new ApiError("FORBIDDEN", 403, "This attempt does not belong to a certification exam.");
    }

    const certificationSlug = certificationSlugFromExamSlug(exam.slug);
    if (!certificationSlug) {
      throw new ApiError("FORBIDDEN", 403, "No certification is registered for this exam yet.");
    }
    if (requestedSlug && requestedSlug !== certificationSlug) {
      throw new ApiError("NOT_FOUND", 404, "Requested certification does not match this attempt.");
    }
    const entry = getCatalogEntry(certificationSlug);
    if (!entry) {
      throw new ApiError("FORBIDDEN", 403, "Certification catalog entry is missing.");
    }

    const user = await getCurrentUser(guard.session);
    if (!user) {
      throw new ApiError("UNAUTHENTICATED", 401, "Session user no longer exists or is disabled.");
    }

    const completedAt = attempt.submittedAt ?? attempt.startedAt;
    const percentage = attempt.total === 0 ? 0 : Math.round((attempt.score / attempt.total) * 1000) / 10;
    const serialCode = buildCertificateSerialCode({
      code: entry.code,
      userId: user.id,
      attemptId: attempt.id,
      year: completedAt.getUTCFullYear(),
    });

    const pdfBytes = await generateCertificatePdf({
      certificationCode: entry.code,
      certificationTitleEn: entry.titleEn,
      learnerName: user.name ?? user.email,
      learnerEmail: user.email,
      scorePercentage: percentage,
      completedAt,
      serialCode,
    });

    return pdfResponse(pdfBytes, entry.code);
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
