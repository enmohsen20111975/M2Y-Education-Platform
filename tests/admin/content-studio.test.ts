import { beforeAll, describe, expect, it } from "vitest";
import { GET as coursesGET, POST as coursesPOST } from "@/app/api/v1/admin/courses/route";
import { GET as courseGET, PATCH as coursePATCH } from "@/app/api/v1/admin/courses/[courseId]/route";
import { POST as modulesPOST } from "@/app/api/v1/admin/courses/[courseId]/modules/route";
import { POST as lessonsPOST } from "@/app/api/v1/admin/courses/[courseId]/lessons/route";
import { PATCH as lessonPATCH } from "@/app/api/v1/admin/courses/[courseId]/lessons/[lessonId]/route";
import { GET as examsGET } from "@/app/api/v1/admin/exams/route";
import { GET as questionsGET, POST as questionsPOST } from "@/app/api/v1/admin/exams/[examId]/questions/route";
import {
  DELETE as questionDELETE,
  PATCH as questionPATCH,
} from "@/app/api/v1/admin/exams/[examId]/questions/[questionId]/route";
import { createExam } from "@/core/db/exams";
import { listAuditLogs } from "@/core/db/audit";
import { ensureSeedProducts } from "@/core/db/products";
import { createUser } from "@/core/db/users";
import { ensureTestDb } from "../core/helpers/test-db";
import { jsonRequest, readJson, sessionCookieFor, uniqueEmail } from "../core/helpers/http";

const base = "http://localhost/api/v1/admin";

beforeAll(() => {
  ensureTestDb();
});

async function auditActions(): Promise<string[]> {
  const { logs } = await listAuditLogs({ limit: 200 });
  return logs.map((log) => log.action);
}

async function auditEntriesFor(action: string): Promise<Array<Record<string, unknown>>> {
  const { logs } = await listAuditLogs({ limit: 200 });
  return logs.filter((log) => log.action === action).map((log) => log as unknown as Record<string, unknown>);
}

let adminCookie: string;
let studentCookie: string;

beforeAll(async () => {
  ensureTestDb();
  await ensureSeedProducts();
  const admin = await createUser({
    email: uniqueEmail("studio-admin"),
    passwordHash: "test-hash",
    role: "SUPER_ADMIN",
  });
  const student = await createUser({
    email: uniqueEmail("studio-student"),
    passwordHash: "test-hash",
    role: "STUDENT",
  });
  adminCookie = sessionCookieFor(admin.id, admin.email, "SUPER_ADMIN");
  studentCookie = sessionCookieFor(student.id, student.email, "STUDENT");
});

describe("Content Studio RBAC — 401 unauthenticated", () => {
  it("rejects course listing without a session", async () => {
    const response = await coursesGET(jsonRequest(`${base}/courses`));
    expect(response.status).toBe(401);
    const body = await readJson(response);
    expect((body.error as { code: string }).code).toBe("UNAUTHENTICATED");
  });

  it("rejects question creation without a session", async () => {
    const response = await questionsPOST(
      jsonRequest(`${base}/exams/exam-x/questions`, { body: { textAr: "س", options: ["أ", "ب"], correctIndex: 0 } }),
      { params: Promise.resolve({ examId: "exam-x" }) },
    );
    expect(response.status).toBe(401);
  });
});

describe("Content Studio RBAC — 403 non-admin learner", () => {
  it("rejects STUDENT role for course listing", async () => {
    const response = await coursesGET(jsonRequest(`${base}/courses`, { cookie: studentCookie }));
    expect(response.status).toBe(403);
    const body = await readJson(response);
    expect((body.error as { code: string }).code).toBe("FORBIDDEN");
  });

  it("rejects STUDENT role for course creation", async () => {
    const response = await coursesPOST(
      jsonRequest(`${base}/courses`, {
        cookie: studentCookie,
        body: { productSlug: "SCHOOL", slug: "nope", titleAr: "لا" },
      }),
    );
    expect(response.status).toBe(403);
  });

  it("rejects STUDENT role for question deletion", async () => {
    const response = await questionDELETE(
      jsonRequest(`${base}/exams/exam-x/questions/q-x`, { method: "DELETE", cookie: studentCookie }),
      { params: Promise.resolve({ examId: "exam-x", questionId: "q-x" }) },
    );
    expect(response.status).toBe(403);
  });
});

describe("Content Studio course CRUD + audit", () => {
  it("creates a course with COURSE_CREATED audit and lists it", async () => {
    const response = await coursesPOST(
      jsonRequest(`${base}/courses`, {
        cookie: adminCookie,
        body: {
          productSlug: "ENGINEERING",
          slug: `studio-course-${Date.now()}`,
          titleAr: "دورة استوديو المحتوى",
          titleEn: "Content Studio Course",
          description: "وصف الدورة",
        },
      }),
    );
    expect(response.status).toBe(201);
    const body = await readJson(response);
    const course = body.course as Record<string, unknown>;
    expect(course.isPublished).toBe(false);

    expect(await auditActions()).toContain("COURSE_CREATED");

    const list = await coursesGET(jsonRequest(`${base}/courses`, { cookie: adminCookie }));
    expect(list.status).toBe(200);
    const listBody = await readJson(list);
    const courses = listBody.courses as Array<Record<string, unknown>>;
    expect(courses.some((item) => item.id === course.id)).toBe(true);
  });

  it("rejects invalid course payloads with 400 (zod)", async () => {
    const bad = await coursesPOST(
      jsonRequest(`${base}/courses`, {
        cookie: adminCookie,
        body: { productSlug: "NOT_A_PRODUCT", slug: "Bad Slug!", titleAr: "" },
      }),
    );
    expect(bad.status).toBe(400);
    const body = await readJson(bad);
    expect((body.error as { code: string }).code).toBe("INVALID_INPUT");
  });

  it("publish toggles audit COURSE_PUBLISHED and title edits audit COURSE_UPDATED", async () => {
    const created = await coursesPOST(
      jsonRequest(`${base}/courses`, {
        cookie: adminCookie,
        body: { productSlug: "SCHOOL", slug: `studio-pub-${Date.now()}`, titleAr: "قبل النشر" },
      }),
    );
    const course = (await readJson(created)).course as Record<string, unknown>;

    const publish = await coursePATCH(
      jsonRequest(`${base}/courses/${course.id}`, {
        method: "PATCH",
        cookie: adminCookie,
        body: { isPublished: true },
      }),
      { params: Promise.resolve({ courseId: String(course.id) }) },
    );
    expect(publish.status).toBe(200);
    expect(((await readJson(publish)).course as Record<string, unknown>).isPublished).toBe(true);
    expect(await auditActions()).toContain("COURSE_PUBLISHED");

    const rename = await coursePATCH(
      jsonRequest(`${base}/courses/${course.id}`, {
        method: "PATCH",
        cookie: adminCookie,
        body: { titleAr: "بعد التعديل", titleEn: "After Edit" },
      }),
      { params: Promise.resolve({ courseId: String(course.id) }) },
    );
    expect(rename.status).toBe(200);
    expect(((await readJson(rename)).course as Record<string, unknown>).titleAr).toBe("بعد التعديل");
    expect(await auditActions()).toContain("COURSE_UPDATED");

    const missing = await coursePATCH(
      jsonRequest(`${base}/courses/unknown-id`, { method: "PATCH", cookie: adminCookie, body: { isPublished: true } }),
      { params: Promise.resolve({ courseId: "unknown-id" }) },
    );
    expect(missing.status).toBe(404);
  });

  it("GET curriculum returns the course with modules and lessons", async () => {
    const created = await coursesPOST(
      jsonRequest(`${base}/courses`, {
        cookie: adminCookie,
        body: { productSlug: "CERTIFICATIONS", slug: `studio-cur-${Date.now()}`, titleAr: "منهج" },
      }),
    );
    const course = (await readJson(created)).course as Record<string, unknown>;
    const curriculum = await courseGET(
      jsonRequest(`${base}/courses/${course.id}`, { cookie: adminCookie }),
      { params: Promise.resolve({ courseId: String(course.id) }) },
    );
    expect(curriculum.status).toBe(200);
    const body = await readJson(curriculum);
    expect((body.course as Record<string, unknown>).id).toBe(course.id);
    expect(Array.isArray(body.modules)).toBe(true);

    const missing = await courseGET(
      jsonRequest(`${base}/courses/unknown-id`, { cookie: adminCookie }),
      { params: Promise.resolve({ courseId: "unknown-id" }) },
    );
    expect(missing.status).toBe(404);
  });
});

describe("Content Studio module + lesson CRUD + audit", () => {
  it("creates a module (audited) then a lesson inside it (audited)", async () => {
    const created = await coursesPOST(
      jsonRequest(`${base}/courses`, {
        cookie: adminCookie,
        body: { productSlug: "ENGINEERING", slug: `studio-les-${Date.now()}`, titleAr: "دورة الدروس" },
      }),
    );
    const course = (await readJson(created)).course as Record<string, unknown>;

    const moduleResponse = await modulesPOST(
      jsonRequest(`${base}/courses/${course.id}/modules`, {
        cookie: adminCookie,
        body: { titleAr: "الوحدة الأولى" },
      }),
      { params: Promise.resolve({ courseId: String(course.id) }) },
    );
    expect(moduleResponse.status).toBe(201);
    expect(await auditActions()).toContain("MODULE_CREATED");
    const moduleRow = (await readJson(moduleResponse)).module as Record<string, unknown>;

    const lessonResponse = await lessonsPOST(
      jsonRequest(`${base}/courses/${course.id}/lessons`, {
        cookie: adminCookie,
        body: { moduleId: moduleRow.id, titleAr: "الدرس الأول", titleEn: "Lesson One" },
      }),
      { params: Promise.resolve({ courseId: String(course.id) }) },
    );
    expect(lessonResponse.status).toBe(201);
    expect(await auditActions()).toContain("LESSON_CREATED");
    const lesson = (await readJson(lessonResponse)).lesson as Record<string, unknown>;
    expect(lesson.position).toBe(1);

    const patch = await lessonPATCH(
      jsonRequest(`${base}/courses/${course.id}/lessons/${lesson.id}`, {
        method: "PATCH",
        cookie: adminCookie,
        body: { isPublished: true, titleAr: "الدرس المعدل" },
      }),
      { params: Promise.resolve({ courseId: String(course.id), lessonId: String(lesson.id) }) },
    );
    expect(patch.status).toBe(200);
    expect(((await readJson(patch)).lesson as Record<string, unknown>).isPublished).toBe(true);
    expect(await auditActions()).toContain("LESSON_UPDATED");
  });

  it("refuses lessons for modules outside the course with 404", async () => {
    const first = await coursesPOST(
      jsonRequest(`${base}/courses`, {
        cookie: adminCookie,
        body: { productSlug: "SCHOOL", slug: `studio-a-${Date.now()}`, titleAr: "دورة أ" },
      }),
    );
    const second = await coursesPOST(
      jsonRequest(`${base}/courses`, {
        cookie: adminCookie,
        body: { productSlug: "SCHOOL", slug: `studio-b-${Date.now()}`, titleAr: "دورة ب" },
      }),
    );
    const courseA = (await readJson(first)).course as Record<string, unknown>;
    const courseB = (await readJson(second)).course as Record<string, unknown>;
    const moduleRow = (await readJson(
      await modulesPOST(
        jsonRequest(`${base}/courses/${courseA.id}/modules`, { cookie: adminCookie, body: { titleAr: "وحدة أ" } }),
        { params: Promise.resolve({ courseId: String(courseA.id) }) },
      ),
    )).module as Record<string, unknown>;

    const cross = await lessonsPOST(
      jsonRequest(`${base}/courses/${courseB.id}/lessons`, {
        cookie: adminCookie,
        body: { moduleId: moduleRow.id, titleAr: "درس متسلل" },
      }),
      { params: Promise.resolve({ courseId: String(courseB.id) }) },
    );
    expect(cross.status).toBe(404);
  });
});

describe("Content Studio exam question CRUD + audit", () => {
  it("lists, creates, updates and deletes a 4-choice question with audits", async () => {
    const exam = await createExam({
      productSlug: "CERTIFICATIONS",
      slug: `studio-exam-${Date.now()}`,
      titleAr: "امتحان الاستوديو",
    });

    const empty = await questionsGET(
      jsonRequest(`${base}/exams/${exam.id}/questions`, { cookie: adminCookie }),
      { params: Promise.resolve({ examId: exam.id }) },
    );
    expect(empty.status).toBe(200);
    expect(((await readJson(empty)).questions as unknown[]).length).toBe(0);

    const created = await questionsPOST(
      jsonRequest(`${base}/exams/${exam.id}/questions`, {
        cookie: adminCookie,
        body: {
          textAr: "ما هو الحمل الواضح؟",
          options: ["أ", "ب", "ج", "د"],
          correctIndex: 2,
          explanationAr: "الشرح الكامل للإجابة",
        },
      }),
      { params: Promise.resolve({ examId: exam.id }) },
    );
    expect(created.status).toBe(201);
    expect(await auditActions()).toContain("EXAM_QUESTION_CREATED");
    const question = (await readJson(created)).question as Record<string, unknown>;
    expect((question.options as string[]).length).toBe(4);
    expect(question.correctIndex).toBe(2);

    const patched = await questionPATCH(
      jsonRequest(`${base}/exams/${exam.id}/questions/${question.id}`, {
        method: "PATCH",
        cookie: adminCookie,
        body: { correctIndex: 3, explanationAr: "شرح معدل" },
      }),
      { params: Promise.resolve({ examId: exam.id, questionId: String(question.id) }) },
    );
    expect(patched.status).toBe(200);
    expect(((await readJson(patched)).question as Record<string, unknown>).correctIndex).toBe(3);
    expect(await auditActions()).toContain("EXAM_QUESTION_UPDATED");

    const listing = await questionsGET(
      jsonRequest(`${base}/exams/${exam.id}/questions`, { cookie: adminCookie }),
      { params: Promise.resolve({ examId: exam.id }) },
    );
    expect(((await readJson(listing)).questions as Array<Record<string, unknown>>).length).toBe(1);

    const removed = await questionDELETE(
      jsonRequest(`${base}/exams/${exam.id}/questions/${question.id}`, {
        method: "DELETE",
        cookie: adminCookie,
      }),
      { params: Promise.resolve({ examId: exam.id, questionId: String(question.id) }) },
    );
    expect(removed.status).toBe(200);
    expect(await auditActions()).toContain("EXAM_QUESTION_DELETED");
  });

  it("rejects out-of-range correctIndex with 400 and cross-exam access with 404", async () => {
    const exam = await createExam({
      productSlug: "ENGINEERING",
      slug: `studio-exam-2-${Date.now()}`,
      titleAr: "امتحان الاستوديو الثاني",
    });
    const invalid = await questionsPOST(
      jsonRequest(`${base}/exams/${exam.id}/questions`, {
        cookie: adminCookie,
        body: { textAr: "سؤال", options: ["أ", "ب"], correctIndex: 5 },
      }),
      { params: Promise.resolve({ examId: exam.id }) },
    );
    expect(invalid.status).toBe(400);

    const created = await questionsPOST(
      jsonRequest(`${base}/exams/${exam.id}/questions`, {
        cookie: adminCookie,
        body: { textAr: "سؤال ثابت", options: ["أ", "ب"], correctIndex: 0 },
      }),
      { params: Promise.resolve({ examId: exam.id }) },
    );
    const question = (await readJson(created)).question as Record<string, unknown>;

    const crossPatch = await questionPATCH(
      jsonRequest(`${base}/exams/other-exam/questions/${question.id}`, {
        method: "PATCH",
        cookie: adminCookie,
        body: { textAr: "اختراق" },
      }),
      { params: Promise.resolve({ examId: "other-exam", questionId: String(question.id) }) },
    );
    expect(crossPatch.status).toBe(404);

    const crossDelete = await questionDELETE(
      jsonRequest(`${base}/exams/other-exam/questions/${question.id}`, {
        method: "DELETE",
        cookie: adminCookie,
      }),
      { params: Promise.resolve({ examId: "other-exam", questionId: String(question.id) }) },
    );
    expect(crossDelete.status).toBe(404);
  });

  it("exposes the exam listing picker for the studio", async () => {
    const response = await examsGET(jsonRequest(`${base}/exams`, { cookie: adminCookie }));
    expect(response.status).toBe(200);
    const body = await readJson(response);
    expect(Array.isArray(body.exams)).toBe(true);
    expect((body.exams as unknown[]).length).toBeGreaterThan(0);
  });
});

describe("audit trail integrity", () => {
  it("records actor identity on studio mutations", async () => {
    const entries = await auditEntriesFor("COURSE_CREATED");
    expect(entries.length).toBeGreaterThan(0);
    const admin = await listAuditLogs({ limit: 200 });
    const withActor = admin.logs.find((log) => log.action === "COURSE_CREATED" && log.actorEmail !== null);
    expect(withActor).toBeTruthy();
    expect(withActor?.entityType).toBe("Course");
  });
});
