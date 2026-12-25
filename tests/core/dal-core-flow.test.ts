import { beforeAll, describe, expect, it } from "vitest";
import {
  createContentAsset,
  createCourse,
  createLesson,
  createModule,
  getCourseWithCurriculum,
  listCoursesByProduct,
} from "@/core/db/courses";
import { addQuestion, createExam, getExamWithQuestions, recordExamAttempt } from "@/core/db/exams";
import { completeLesson, enrollUserInCourse, getUserCourseProgress, isUserEnrolled } from "@/core/db/enrollments";
import { createTool, finishToolRun, startToolRun } from "@/core/db/tools";
import {
  createPayment,
  createSubscription,
  markPaymentExpired,
  verifyPayment,
} from "@/core/db/billing";
import { evaluateProductAccess, listUserAccess } from "@/core/db/access";
import { createUser } from "@/core/db/users";
import { ensureSeedProducts } from "@/core/db/products";
import { ApiError } from "@/core/auth/errors";
import { ensureTestDb } from "./helpers/test-db";
import { uniqueEmail } from "./helpers/http";

beforeAll(() => {
  ensureTestDb();
});

describe("learning content DAL (course → module → lesson → asset)", () => {
  it("creates a product-bound course tree and reads the full curriculum", async () => {
    await ensureSeedProducts();
    const course = await createCourse({
      productSlug: "ENGINEERING",
      slug: `w2-course-${Date.now()}`,
      titleAr: "مقدمة في الأدوات الهندسية",
      titleEn: "Intro to Engineering Tools",
    });
    expect(course.productId).toBeTruthy();

    const moduleRow = await createModule({ courseId: course.id, titleAr: "الوحدة الأولى" });
    const lesson = await createLesson({ moduleId: moduleRow.id, titleAr: "الدرس الأول" });
    const asset = await createContentAsset({
      lessonId: lesson.id,
      kind: "VIDEO",
      url: "https://example.com/lesson-1",
      titleAr: "شرح الدرس",
    });

    const curriculum = await getCourseWithCurriculum(course.id);
    expect(curriculum?.course.id).toBe(course.id);
    expect(curriculum?.modules).toHaveLength(1);
    expect(curriculum?.modules[0].lessons).toHaveLength(1);
    expect(curriculum?.modules[0].lessons[0].assets[0].kind).toBe("VIDEO");

    const listed = await listCoursesByProduct("ENGINEERING", { publishedOnly: false });
    expect(listed.some((item) => item.id === course.id)).toBe(true);
    expect(asset.url).toBe("https://example.com/lesson-1");
  });

  it("rejects invalid asset kinds with 400", async () => {
    const course = await createCourse({
      productSlug: "SCHOOL",
      slug: `w2-school-${Date.now()}`,
      titleAr: "الرياضيات",
    });
    const moduleRow = await createModule({ courseId: course.id, titleAr: "فصل" });
    const lesson = await createLesson({ moduleId: moduleRow.id, titleAr: "درس" });
    await expect(
      createContentAsset({ lessonId: lesson.id, kind: "EXECUTABLE" as "VIDEO", url: "x" }),
    ).rejects.toMatchObject({ status: 400 });
  });
});

describe("exam DAL — server-side grading", () => {
  it("grades attempts from DB questions only (client answers never trusted)", async () => {
    const exam = await createExam({
      productSlug: "CERTIFICATIONS",
      slug: `w2-exam-${Date.now()}`,
      titleAr: "امتحان CMRP التجريبي",
      passScore: 60,
    });
    const q1 = await addQuestion({
      examId: exam.id,
      textAr: "سؤال 1",
      options: ["أ", "ب", "ج", "د"],
      correctIndex: 2,
    });
    const q2 = await addQuestion({
      examId: exam.id,
      textAr: "سؤال 2",
      options: ["صح", "خطأ"],
      correctIndex: 0,
    });
    const q3 = await addQuestion({
      examId: exam.id,
      textAr: "سؤال 3",
      options: ["1", "2", "3"],
      correctIndex: 1,
    });

    const stored = await getExamWithQuestions(exam.id);
    expect(stored?.questions).toHaveLength(3);

    const attempt = await recordExamAttempt({
      examId: exam.id,
      userId: (await createUser({ email: uniqueEmail("exam-user"), passwordHash: "x" })).id,
      answers: { [q1.id]: 2, [q2.id]: 1, [q3.id]: 1 }, // 2 correct out of 3
    });
    expect(attempt.score).toBe(2);
    expect(attempt.total).toBe(3);
    expect(attempt.passed).toBe(true); // 66.7% >= 60%

    const failedAttempt = await recordExamAttempt({
      examId: exam.id,
      userId: attempt.userId,
      answers: { [q1.id]: 0, [q2.id]: 1, [q3.id]: 0 }, // 0 correct
    });
    expect(failedAttempt.score).toBe(0);
    expect(failedAttempt.passed).toBe(false);
  });

  it("rejects invalid questions (fewer than 2 options, out-of-range index)", async () => {
    const exam = await createExam({
      productSlug: "CERTIFICATIONS",
      slug: `w2-bad-exam-${Date.now()}`,
      titleAr: "امتحان غير صالح",
    });
    await expect(
      addQuestion({ examId: exam.id, textAr: "س", options: ["أ"], correctIndex: 0 }),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      addQuestion({ examId: exam.id, textAr: "س", options: ["أ", "ب"], correctIndex: 5 }),
    ).rejects.toMatchObject({ status: 400 });
  });
});

describe("enrollment & progress DAL", () => {
  it("tracks enrollment and lesson completion", async () => {
    const user = await createUser({ email: uniqueEmail("enroll"), passwordHash: "x" });
    const course = await createCourse({
      productSlug: "SCHOOL",
      slug: `w2-progress-${Date.now()}`,
      titleAr: "الفيزياء",
    });
    const moduleRow = await createModule({ courseId: course.id, titleAr: "وحدة" });
    const lesson1 = await createLesson({ moduleId: moduleRow.id, titleAr: "درس 1" });
    await createLesson({ moduleId: moduleRow.id, titleAr: "درس 2" });

    await enrollUserInCourse(user.id, course.id);
    expect(await isUserEnrolled(user.id, course.id)).toBe(true);

    await completeLesson(user.id, lesson1.id);
    const progress = await getUserCourseProgress(user.id, course.id);
    expect(progress.totalLessons).toBe(2);
    expect(progress.completedLessons).toBe(1);
    expect(progress.completedLessonIds).toContain(lesson1.id);
  });
});

describe("tool DAL — run status transitions", () => {
  it("runs a tool lifecycle and forbids double-finishing", async () => {
    const user = await createUser({ email: uniqueEmail("tool-user"), passwordHash: "x" });
    const tool = await createTool({
      productSlug: "ENGINEERING",
      slug: `w2-tool-${Date.now()}`,
      nameAr: "حاسبة مقاومة الموصل",
    });
    const run = await startToolRun({
      toolId: tool.id,
      userId: user.id,
      inputs: { voltage: 220, current: 2 },
    });
    expect(run.status).toBe("RUNNING");

    const finished = await finishToolRun(run.id, "SUCCEEDED", { resistance: 110 });
    expect(finished.status).toBe("SUCCEEDED");

    await expect(finishToolRun(run.id, "FAILED", null)).rejects.toBeInstanceOf(ApiError);
    await expect(finishToolRun(run.id, "FAILED", null)).rejects.toMatchObject({ status: 409 });
  });
});

describe("billing DAL — honest payment verification workflow", () => {
  it("creates payments as PENDING and only grants access after explicit verification", async () => {
    const admin = await createUser({
      email: uniqueEmail("pay-admin"),
      passwordHash: "x",
      role: "SUPER_ADMIN",
    });
    const user = await createUser({ email: uniqueEmail("pay-user"), passwordHash: "x" });
    const subscription = await createSubscription({ userId: user.id, productSlug: "CERTIFICATIONS" });
    const payment = await createPayment({
      userId: user.id,
      subscriptionId: subscription.id,
      amountCents: 50000,
      method: "INSTAPAY",
      reference: "TRX-W2-001",
    });
    expect(payment.status).toBe("PENDING");

    const beforeVerify = await evaluateProductAccess(user.id, user.role, "CERTIFICATIONS");
    expect(beforeVerify.hasAccess).toBe(false);

    const verified = await verifyPayment(payment.id, "VERIFIED", { id: admin.id, email: admin.email });
    expect(verified.status).toBe("VERIFIED");
    expect(verified.verifiedById).toBe(admin.id);

    const afterVerify = await evaluateProductAccess(user.id, user.role, "CERTIFICATIONS");
    expect(afterVerify.hasAccess).toBe(true);
    expect(afterVerify.reason).toBe("GRANTED");

    const accessRows = await listUserAccess(user.id);
    expect(accessRows[0].source).toBe("PAYMENT_VERIFIED");
    expect(accessRows[0].expiresAt).toBeNull();
  });

  it("forbids re-verifying an already resolved payment (409)", async () => {
    const admin = await createUser({
      email: uniqueEmail("pay-admin2"),
      passwordHash: "x",
      role: "SUPER_ADMIN",
    });
    const user = await createUser({ email: uniqueEmail("pay-user2"), passwordHash: "x" });
    const payment = await createPayment({ userId: user.id, amountCents: 10000 });
    await verifyPayment(payment.id, "VERIFIED", { id: admin.id, email: admin.email });
    await expect(
      verifyPayment(payment.id, "REJECTED", { id: admin.id, email: admin.email }),
    ).rejects.toMatchObject({ status: 409 });
  });

  it("stores a rejection reason and never grants access on REJECTED", async () => {
    const admin = await createUser({
      email: uniqueEmail("pay-admin3"),
      passwordHash: "x",
      role: "SUPER_ADMIN",
    });
    const user = await createUser({ email: uniqueEmail("pay-user3"), passwordHash: "x" });
    const payment = await createPayment({ userId: user.id, amountCents: 20000 });
    const rejected = await verifyPayment(payment.id, "REJECTED", { id: admin.id, email: admin.email }, {
      rejectionReason: "PROOF_NOT_READABLE",
    });
    expect(rejected.status).toBe("REJECTED");
    expect(rejected.rejectionReason).toBe("PROOF_NOT_READABLE");
    const decision = await evaluateProductAccess(user.id, user.role, "CERTIFICATIONS");
    expect(decision.hasAccess).toBe(false);
  });

  it("expires only PENDING payments", async () => {
    const user = await createUser({ email: uniqueEmail("pay-user4"), passwordHash: "x" });
    const payment = await createPayment({ userId: user.id, amountCents: 30000 });
    const expired = await markPaymentExpired(payment.id);
    expect(expired.status).toBe("EXPIRED");
    await expect(markPaymentExpired(payment.id)).rejects.toMatchObject({ status: 409 });
  });
});
