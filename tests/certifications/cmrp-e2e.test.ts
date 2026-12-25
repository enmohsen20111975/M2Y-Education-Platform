import { beforeAll, describe, expect, it } from "vitest";
import { GET as cmrpOverviewGET } from "@/app/api/v1/certifications/cmrp/route";
import {
  GET as lessonGET,
  POST as lessonPOST,
} from "@/app/api/v1/certifications/cmrp/lessons/[lessonId]/route";
import { GET as examGET, POST as examPOST } from "@/app/api/v1/certifications/cmrp/exam/route";
import {
  GET as subscriptionsGET,
  POST as subscriptionsPOST,
} from "@/app/api/v1/billing/subscriptions/route";
import {
  POST as verifyPOST,
} from "@/app/api/v1/billing/payments/[paymentId]/verify/route";
import { GET as adminPaymentsGET } from "@/app/api/v1/billing/admin/payments/route";
import { GET as dashboardGET } from "@/app/api/v1/dashboard/route";
import { GET as auditGET } from "@/app/api/v1/admin/audit/route";
import { POST as registerPOST } from "@/app/api/v1/auth/register/route";
import { createUser } from "@/core/db/users";
import { ensureSeedProducts } from "@/core/db/products";
import { listAuditLogs } from "@/core/db/audit";
import { hashPassword } from "@/core/auth/password";
import { seedCmrpContent } from "@/domains/certifications/cmrp-seed";
import { getCmrpPricing, listFlatQuestions } from "@/domains/certifications/cmrp-content";
import { ensureTestDb } from "../core/helpers/test-db";
import {
  extractSessionCookie,
  jsonRequest,
  readJson,
  sessionCookieFor,
  uniqueEmail,
} from "../core/helpers/http";

/**
 * Wave-4 commercial acceptance journey (Constitution §11: no feature without
 * passing tests). Proves the full end-to-end flow:
 *   seed idempotency → register → request CMRP subscription (PENDING)
 *   → unpaid access to paid lesson/exam = 401/403 → SUPER_ADMIN verifies
 *   → ProductAccess unlocked → lesson completion → server-side exam grading
 *   → score & per-pillar breakdown persisted and visible in /dashboard.
 */

const base = "http://localhost/api/v1";

// Wave C1 commercial content scale (content/certifications/cmrp/**) plus the
// HARVEST-CERT-DEEP enrichment: the canonical bank now ships 49 lessons and
// 237 questions (45–54 per pillar), so the count expectations below mirror
// the canonical content scale. The seed idempotency journey and every flow
// assertion are unchanged.
const TOTAL_LESSONS = 49;
const TOTAL_QUESTIONS = 237;
const PILLAR_QUESTION_COUNTS: Record<number, number> = { 1: 45, 2: 46, 3: 47, 4: 45, 5: 54 };

let studentCookie = "";
let studentEmail = "";
let adminCookie = "";
let freeLessonId = "";
let paidLessonId = "";
let paymentId = "";
let correctByQuestionId = new Map<string, number>();

beforeAll(() => {
  ensureTestDb();
});

async function errorBody(response: Response): Promise<{ code: string; message: string }> {
  const body = (await readJson(response)) as { error?: { code: string; message: string } };
  return body.error ?? { code: "", message: "" };
}

describe("CMRP seed idempotency", () => {
  it("seeds the canonical content and keeps rows/IDs stable across re-runs", async () => {
    await ensureSeedProducts();
    const first = await seedCmrpContent();
    expect(first.counts.modules).toBe(5);
    expect(first.counts.lessons).toBeGreaterThanOrEqual(10);
    expect(first.counts.questions).toBe(TOTAL_QUESTIONS);
    expect(first.questionSync.created).toBe(TOTAL_QUESTIONS);

    const second = await seedCmrpContent();
    expect(second.questionSync).toEqual({ created: 0, updated: 0, removed: 0, total: TOTAL_QUESTIONS });
    expect(second.course.id).toBe(first.course.id);
    expect(second.exam.id).toBe(first.exam.id);
    expect(second.lessons.map((lesson) => lesson.id)).toEqual(first.lessons.map((lesson) => lesson.id));
    expect(second.modules.map((module) => module.id)).toEqual(first.modules.map((module) => module.id));

    // Global order: pillar 1 lesson 1 = free preview, pillar 2 lesson 1 = paid.
    freeLessonId = first.lessons[0]!.id;
    paidLessonId = first.lessons[2]!.id;
  });
});

describe("registration & public overview", () => {
  it("registers a learner session", async () => {
    studentEmail = uniqueEmail("cmrp-learner");
    const response = await registerPOST(
      jsonRequest(`${base}/auth/register`, {
        body: { email: studentEmail, password: "S3cure-Passw0rd!", name: "CMRP Learner" },
      }),
    );
    expect(response.status).toBe(201);
    studentCookie = extractSessionCookie(response) ?? "";
    expect(studentCookie).toBeTruthy();
  });

  it("serves the public overview with curriculum & pricing (no access for guests)", async () => {
    const response = await cmrpOverviewGET(jsonRequest(`${base}/certifications/cmrp`));
    expect(response.status).toBe(200);
    const body = await readJson(response);

    expect(body.isAuthenticated).toBe(false);
    const access = body.access as { hasAccess: boolean };
    expect(access.hasAccess).toBe(false);

    const pillars = body.pillars as Array<{ index: number; lessons: unknown[] }>;
    expect(pillars).toHaveLength(5);
    expect(pillars.map((pillar) => pillar.index)).toEqual([1, 2, 3, 4, 5]);

    const counts = body.counts as { lessons: number; questions: number };
    expect(counts).toEqual({ lessons: TOTAL_LESSONS, questions: TOTAL_QUESTIONS });

    const pricing = body.pricing as { amountCents: number; freePreviewLessons: number };
    expect(pricing.amountCents).toBe(getCmrpPricing().amountCents);
    expect(pricing.freePreviewLessons).toBe(2);

    const exam = body.exam as { questionCount: number; passScore: number };
    expect(exam.questionCount).toBe(TOTAL_QUESTIONS);
    expect(exam.passScore).toBe(70);

    // Free preview lessons are flagged; paid ones are not.
    const pillar1 = pillars[0]!.lessons as Array<{ isFree: boolean }>;
    expect(pillar1[0]!.isFree).toBe(true);
    expect(pillar1[1]!.isFree).toBe(true);
    const pillar2 = pillars[1]!.lessons as Array<{ isFree: boolean }>;
    expect(pillar2[0]!.isFree).toBe(false);
  });
});

describe("server-side gating before payment verification", () => {
  it("serves the free-preview lesson to anonymous visitors", async () => {
    const response = await lessonGET(jsonRequest("http://localhost/lesson"), {
      params: Promise.resolve({ lessonId: freeLessonId }),
    });
    expect(response.status).toBe(200);
    const body = await readJson(response);
    expect((body.blocks as unknown[]).length).toBeGreaterThan(0);
    const lesson = body.lesson as { isFree: boolean; isCompleted: boolean };
    expect(lesson.isFree).toBe(true);
    expect(lesson.isCompleted).toBe(false);
  });

  it("returns 401 for anonymous access to a paid lesson", async () => {
    const response = await lessonGET(jsonRequest("http://localhost/lesson"), {
      params: Promise.resolve({ lessonId: paidLessonId }),
    });
    expect(response.status).toBe(401);
    expect((await errorBody(response)).code).toBe("UNAUTHENTICATED");
  });

  it("returns 403 for a signed-in learner without verified access (lesson & exam)", async () => {
    const lessonResponse = await lessonGET(
      jsonRequest("http://localhost/lesson", { cookie: studentCookie }),
      { params: Promise.resolve({ lessonId: paidLessonId }) },
    );
    expect(lessonResponse.status).toBe(403);
    expect((await errorBody(lessonResponse)).code).toBe("FORBIDDEN");

    const examResponse = await examGET(jsonRequest("http://localhost/exam", { cookie: studentCookie }));
    expect(examResponse.status).toBe(403);
    expect((await errorBody(examResponse)).code).toBe("FORBIDDEN");
  });

  it("refuses lesson completion for gated lessons (403)", async () => {
    const response = await lessonPOST(
      jsonRequest("http://localhost/lesson", { method: "POST", cookie: studentCookie }),
      { params: Promise.resolve({ lessonId: paidLessonId }) },
    );
    expect(response.status).toBe(403);
  });
});

describe("subscription request (PENDING payment workflow)", () => {
  it("rejects unknown payment methods and unauthenticated requests", async () => {
    const noAuth = await subscriptionsPOST(
      jsonRequest(`${base}/billing/subscriptions`, { body: { method: "INSTAPAY" } }),
    );
    expect(noAuth.status).toBe(401);

    const badMethod = await subscriptionsPOST(
      jsonRequest(`${base}/billing/subscriptions`, {
        cookie: studentCookie,
        body: { method: "CRYPTO" },
      }),
    );
    expect(badMethod.status).toBe(400);
    expect((await errorBody(badMethod)).code).toBe("INVALID_INPUT");
  });

  it("creates a PENDING subscription + payment request (no fake auto-paid)", async () => {
    const response = await subscriptionsPOST(
      jsonRequest(`${base}/billing/subscriptions`, {
        cookie: studentCookie,
        body: { method: "INSTAPAY", reference: "M2Y-TEST-001" },
      }),
    );
    expect(response.status).toBe(201);
    const body = await readJson(response);
    const payment = body.payment as {
      id: string;
      status: string;
      amountCents: number;
      currency: string;
      reference: string | null;
    };
    expect(payment.status).toBe("PENDING");
    expect(payment.amountCents).toBe(getCmrpPricing().amountCents);
    expect(payment.reference).toBe("M2Y-TEST-001");
    paymentId = payment.id;

    const instructions = body.instructions as { instructionsAr: string } | null;
    expect(instructions?.instructionsAr).toBeTruthy();

    const listing = await subscriptionsGET(
      jsonRequest(`${base}/billing/subscriptions`, { cookie: studentCookie }),
    );
    expect(listing.status).toBe(200);
    const listingBody = await readJson(listing);
    expect((listingBody.payments as Array<{ id: string }>).some((row) => row.id === paymentId)).toBe(true);
    expect(listingBody.subscriptions as unknown[]).toHaveLength(1);
  });
});

describe("SUPER_ADMIN verification unlocks access", () => {
  it("forbids non-admin verification attempts (RBAC 403)", async () => {
    const response = await verifyPOST(
      jsonRequest("http://localhost/verify", {
        cookie: studentCookie,
        body: { decision: "VERIFIED" },
      }),
      { params: Promise.resolve({ paymentId }) },
    );
    expect(response.status).toBe(403);
    expect((await errorBody(response)).code).toBe("FORBIDDEN");
  });

  it("lets SUPER_ADMIN find the pending payment and verify it", async () => {
    const adminEmail = uniqueEmail("cmrp-admin");
    const adminUser = await createUser({
      email: adminEmail,
      passwordHash: await hashPassword("S3cure-Passw0rd!"),
      name: "CMRP Admin",
      role: "SUPER_ADMIN",
    });
    adminCookie = sessionCookieFor(adminUser.id, adminEmail, "SUPER_ADMIN");

    const list = await adminPaymentsGET(
      jsonRequest(`${base}/billing/admin/payments?status=PENDING`, { cookie: adminCookie }),
    );
    expect(list.status).toBe(200);
    const listBody = await readJson(list);
    const pending = listBody.payments as Array<{ id: string; userEmail: string | null }>;
    expect(pending.some((row) => row.id === paymentId && row.userEmail === studentEmail)).toBe(true);

    // Non-admins cannot even list the review feed.
    const forbiddenList = await adminPaymentsGET(
      jsonRequest(`${base}/billing/admin/payments`, { cookie: studentCookie }),
    );
    expect(forbiddenList.status).toBe(403);

    const verify = await verifyPOST(
      jsonRequest("http://localhost/verify", {
        cookie: adminCookie,
        body: { decision: "VERIFIED" },
      }),
      { params: Promise.resolve({ paymentId }) },
    );
    expect(verify.status).toBe(200);
    const verifyBody = await readJson(verify);
    expect((verifyBody.payment as { status: string }).status).toBe("VERIFIED");
  });

  it("refuses to re-verify an already resolved payment (409)", async () => {
    const response = await verifyPOST(
      jsonRequest("http://localhost/verify", {
        cookie: adminCookie,
        body: { decision: "VERIFIED" },
      }),
      { params: Promise.resolve({ paymentId }) },
    );
    expect(response.status).toBe(409);
  });

  it("rejects a second learner's payment only with a reason, keeping access denied", async () => {
    const secondEmail = uniqueEmail("cmrp-rejected");
    const secondRegister = await registerPOST(
      jsonRequest(`${base}/auth/register`, {
        body: { email: secondEmail, password: "S3cure-Passw0rd!" },
      }),
    );
    const secondCookie = extractSessionCookie(secondRegister) ?? "";
    const request = await subscriptionsPOST(
      jsonRequest(`${base}/billing/subscriptions`, {
        cookie: secondCookie,
        body: { method: "WALLET" },
      }),
    );
    expect(request.status).toBe(201);
    const rejectedPaymentId = ((await readJson(request)) as { payment: { id: string } }).payment.id;

    const missingReason = await verifyPOST(
      jsonRequest("http://localhost/verify", {
        cookie: adminCookie,
        body: { decision: "REJECTED" },
      }),
      { params: Promise.resolve({ paymentId: rejectedPaymentId }) },
    );
    expect(missingReason.status).toBe(400);

    const rejected = await verifyPOST(
      jsonRequest("http://localhost/verify", {
        cookie: adminCookie,
        body: { decision: "REJECTED", rejectionReason: "لا يوجد تحويل مطابق" },
      }),
      { params: Promise.resolve({ paymentId: rejectedPaymentId }) },
    );
    expect(rejected.status).toBe(200);

    const stillLocked = await examGET(jsonRequest("http://localhost/exam", { cookie: secondCookie }));
    expect(stillLocked.status).toBe(403);
  });
});

describe("unlocked learning journey", () => {
  it("opens the paid lesson after verification and persists completion", async () => {
    const unlocked = await lessonGET(
      jsonRequest("http://localhost/lesson", { cookie: studentCookie }),
      { params: Promise.resolve({ lessonId: paidLessonId }) },
    );
    expect(unlocked.status).toBe(200);

    const anonymous = await lessonPOST(
      jsonRequest("http://localhost/lesson", { method: "POST" }),
      { params: Promise.resolve({ lessonId: paidLessonId }) },
    );
    expect(anonymous.status).toBe(401);

    const complete = await lessonPOST(
      jsonRequest("http://localhost/lesson", { method: "POST", cookie: studentCookie }),
      { params: Promise.resolve({ lessonId: paidLessonId }) },
    );
    expect(complete.status).toBe(200);
    const body = await readJson(complete);
    expect(body.completed).toBe(true);
    expect(body.completedLessons).toBe(1);
    expect(body.totalLessons).toBe(TOTAL_LESSONS);
  });

  it("serves exam questions without leaking correct answers or explanations", async () => {
    const response = await examGET(jsonRequest("http://localhost/exam", { cookie: studentCookie }));
    expect(response.status).toBe(200);
    const body = await readJson(response);
    const questions = body.questions as Array<Record<string, unknown>>;
    expect(questions).toHaveLength(TOTAL_QUESTIONS);
    for (const question of questions) {
      expect(question).not.toHaveProperty("correctIndex");
      expect(question).not.toHaveProperty("explanationAr");
      expect(typeof question.textAr).toBe("string");
      expect(question.pillarIndex).toBeGreaterThanOrEqual(1);
    }

    // Build the canonical answer key from the vetted content files.
    correctByQuestionId = new Map(
      listFlatQuestions().flatMap((ref) =>
        questions
          .filter((question) => question.textAr === ref.content.textAr)
          .map((question) => [question.id as string, ref.content.correctIndex]),
      ),
    );
    expect(correctByQuestionId.size).toBe(TOTAL_QUESTIONS);
  });

  it("grades server-side: perfect run scores 237/237 with 5 pillars at 100%", async () => {
    const answers: Record<string, number> = {};
    for (const [questionId, correctIndex] of correctByQuestionId) {
      answers[questionId] = correctIndex;
    }
    const response = await examPOST(
      jsonRequest("http://localhost/exam", { cookie: studentCookie, body: { answers } }),
    );
    expect(response.status).toBe(201);
    const body = await readJson(response);

    const attempt = body.attempt as { score: number; total: number; passed: boolean; percentage: number };
    expect(attempt.score).toBe(TOTAL_QUESTIONS);
    expect(attempt.total).toBe(TOTAL_QUESTIONS);
    expect(attempt.percentage).toBe(100);
    expect(attempt.passed).toBe(true);

    const breakdown = body.breakdown as Array<{ pillarIndex: number; total: number; correct: number; percentage: number }>;
    expect(breakdown).toHaveLength(5);
    for (const pillar of breakdown) {
      expect(pillar.total, `pillar ${pillar.pillarIndex}`).toBe(PILLAR_QUESTION_COUNTS[pillar.pillarIndex]);
      expect(pillar.correct, `pillar ${pillar.pillarIndex}`).toBe(PILLAR_QUESTION_COUNTS[pillar.pillarIndex]);
      expect(pillar.percentage).toBe(100);
    }

    const review = body.review as Array<{ isCorrect: boolean; correctIndex: number; explanationAr: string; reference: string }>;
    expect(review).toHaveLength(TOTAL_QUESTIONS);
    expect(review.every((row) => row.isCorrect)).toBe(true);
    expect(review.every((row) => row.explanationAr.length > 0)).toBe(true);
    expect(review.every((row) => row.reference.includes("SMRP"))).toBe(true);
  });

  it("records a failing attempt honestly and rejects malformed payloads", async () => {
    const wrongAnswers: Record<string, number> = {};
    for (const [questionId, correctIndex] of correctByQuestionId) {
      wrongAnswers[questionId] = (correctIndex + 1) % 4;
    }
    const failed = await examPOST(
      jsonRequest("http://localhost/exam", { cookie: studentCookie, body: { answers: wrongAnswers } }),
    );
    expect(failed.status).toBe(201);
    const failedBody = await readJson(failed);
    expect((failedBody.attempt as { score: number; passed: boolean })).toMatchObject({ score: 0, passed: false });

    const malformed = await examPOST(
      jsonRequest("http://localhost/exam", {
        cookie: studentCookie,
        body: { answers: { "unknown-question": 1 } },
      }),
    );
    expect(malformed.status).toBe(400);
    expect((await errorBody(malformed)).code).toBe("INVALID_INPUT");

    // Attempt history now exposes both persisted attempts with breakdowns.
    const history = await examGET(jsonRequest("http://localhost/exam", { cookie: studentCookie }));
    const historyBody = await readJson(history);
    const attempts = historyBody.attempts as Array<{ score: number; breakdown: unknown[] }>;
    expect(attempts.length).toBeGreaterThanOrEqual(2);
    expect(attempts[0]?.breakdown).toHaveLength(5);
  });
});

describe("dashboard & audit trail reflect the real journey", () => {
  it("shows granted access, enrollment progress and attempts in /dashboard", async () => {
    const response = await dashboardGET(jsonRequest(`${base}/dashboard`, { cookie: studentCookie }));
    expect(response.status).toBe(200);
    const body = await readJson(response);

    const products = body.products as Array<{ slug: string; access: { hasAccess: boolean } }>;
    expect(products.find((product) => product.slug === "CERTIFICATIONS")?.access.hasAccess).toBe(true);

    const courses = body.courses as Array<{
      slug: string;
      progress: { completedLessons: number; totalLessons: number };
    }>;
    const cmrp = courses.find((course) => course.slug === "cmrp");
    expect(cmrp?.progress).toMatchObject({ completedLessons: 1, totalLessons: TOTAL_LESSONS });

    const attempts = body.attempts as Array<{ score: number; total: number }>;
    expect(attempts.length).toBeGreaterThanOrEqual(2);
    expect(attempts.some((attempt) => attempt.score === TOTAL_QUESTIONS && attempt.total === TOTAL_QUESTIONS)).toBe(true);
  });

  it("audits the payment lifecycle end-to-end", async () => {
    const response = await auditGET(jsonRequest(`${base}/admin/audit?limit=100`, { cookie: adminCookie }));
    expect(response.status).toBe(200);
    const body = await readJson(response);
    const actions = (body.logs as Array<{ action: string }>).map((log) => log.action);
    expect(actions).toContain("PAYMENT_REQUESTED");
    expect(actions).toContain("PAYMENT_VERIFIED");
    expect(actions).toContain("PAYMENT_REJECTED");
    expect(actions).toContain("PRODUCT_ACCESS_GRANTED");
  });

  it("persists audit rows through the DAL regardless of UI", async () => {
    const { logs } = await listAuditLogs({ limit: 200 });
    expect(logs.some((log) => log.action === "PRODUCT_ACCESS_GRANTED")).toBe(true);
  });
});
