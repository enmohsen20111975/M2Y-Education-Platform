import { db } from "./client";
import { ApiError } from "@/core/auth/errors";
import type { CanonicalProductSlug } from "./products";
import { recordAudit } from "./audit";

/**
 * Canonical learning content DAL: courses → modules → lessons → assets.
 * Every course is bound to a product via productId (Constitution §8).
 * W8-A: studio mutations carry a ContentActor and write AuditLog entries (§9).
 */

export interface ContentActor {
  id: string | null;
  email: string | null;
}

async function auditContent(action: string, actor: ContentActor, entityType: string, entityId: string, metadata: Record<string, unknown>): Promise<void> {
  await recordAudit({ actorId: actor.id, actorEmail: actor.email, action, entityType, entityId, metadata });
}

export const CONTENT_ASSET_KINDS = ["VIDEO", "PDF", "TEXT", "LINK", "IMAGE"] as const;
export type ContentAssetKind = (typeof CONTENT_ASSET_KINDS)[number];

export interface CourseDto {
  id: string;
  productId: string;
  slug: string;
  titleAr: string;
  titleEn: string | null;
  description: string | null;
  isPublished: boolean;
}

export async function createCourse(input: {
  productSlug: CanonicalProductSlug;
  slug: string;
  titleAr: string;
  titleEn?: string | null;
  description?: string | null;
  isPublished?: boolean;
  /** Set by SUPER_ADMIN studio mutations → audits COURSE_CREATED. */
  actor?: ContentActor;
}): Promise<CourseDto> {
  const product = await db.product.findUnique({ where: { slug: input.productSlug } });
  if (!product) {
    throw new ApiError("NOT_FOUND", 404, `Unknown product slug: ${input.productSlug}`);
  }
  const row = await db.course.create({
    data: {
      productId: product.id,
      slug: input.slug,
      titleAr: input.titleAr,
      titleEn: input.titleEn ?? null,
      description: input.description ?? null,
      isPublished: input.isPublished ?? false,
    },
  });
  if (input.actor) {
    await auditContent("COURSE_CREATED", input.actor, "Course", row.id, {
      slug: row.slug, productSlug: input.productSlug, isPublished: row.isPublished,
    });
  }
  return row;
}

export async function listCoursesByProduct(
  productSlug: CanonicalProductSlug,
  options?: { publishedOnly?: boolean },
): Promise<CourseDto[]> {
  return db.course.findMany({
    where: {
      product: { slug: productSlug },
      ...(options?.publishedOnly ? { isPublished: true } : {}),
    },
    orderBy: { createdAt: "asc" },
  });
}

export interface CourseCurriculum {
  course: CourseDto;
  modules: Array<{
    id: string;
    titleAr: string;
    titleEn: string | null;
    position: number;
    isPublished: boolean;
    lessons: Array<{
      id: string;
      titleAr: string;
      titleEn: string | null;
      position: number;
      isPublished: boolean;
      assets: Array<{ id: string; kind: string; url: string; titleAr: string | null }>;
    }>;
  }>;
}

export async function getCourseWithCurriculum(courseId: string): Promise<CourseCurriculum | null> {
  const course = await db.course.findUnique({ where: { id: courseId } });
  if (!course) return null;
  const modules = await db.module.findMany({
    where: { courseId },
    orderBy: { position: "asc" },
    include: {
      lessons: {
        orderBy: { position: "asc" },
        include: { assets: { orderBy: { id: "asc" } } },
      },
    },
  });
  return {
    course,
    modules: modules.map((module) => ({
      id: module.id,
      titleAr: module.titleAr,
      titleEn: module.titleEn,
      position: module.position,
      isPublished: module.isPublished,
      lessons: module.lessons.map((lesson) => ({
        id: lesson.id,
        titleAr: lesson.titleAr,
        titleEn: lesson.titleEn,
        position: lesson.position,
        isPublished: lesson.isPublished,
        assets: lesson.assets.map((asset) => ({
          id: asset.id,
          kind: asset.kind,
          url: asset.url,
          titleAr: asset.titleAr,
        })),
      })),
    })),
  };
}

/** Admin studio listing: every course regardless of publish state. */
export async function listAllCoursesAdmin(): Promise<CourseDto[]> {
  return db.course.findMany({ orderBy: { createdAt: "desc" } });
}

/** Studio update (title/description/publish); Prisma skips undefined fields. Publish toggles get a dedicated action. */
export async function updateCourse(input: {
  courseId: string;
  titleAr?: string;
  titleEn?: string | null;
  description?: string | null;
  isPublished?: boolean;
  actor: ContentActor;
}): Promise<CourseDto> {
  const existing = await db.course.findUnique({ where: { id: input.courseId } });
  if (!existing) {
    throw new ApiError("NOT_FOUND", 404, `Unknown course id: ${input.courseId}`);
  }
  const row = await db.course.update({
    where: { id: input.courseId },
    data: {
      titleAr: input.titleAr,
      titleEn: input.titleEn,
      description: input.description,
      isPublished: input.isPublished,
    },
  });
  const action = input.isPublished === undefined ? "COURSE_UPDATED" : input.isPublished ? "COURSE_PUBLISHED" : "COURSE_UNPUBLISHED";
  await auditContent(action, input.actor, "Course", row.id, { slug: row.slug, isPublished: row.isPublished });
  return row;
}

export async function createModule(input: {
  courseId: string;
  titleAr: string;
  titleEn?: string | null;
  isPublished?: boolean;
  position?: number;
}): Promise<{ id: string; position: number }> {
  const course = await db.course.findUnique({ where: { id: input.courseId } });
  if (!course) {
    throw new ApiError("NOT_FOUND", 404, `Unknown course id: ${input.courseId}`);
  }
  const position =
    input.position ??
    ((await db.module.findFirst({
      where: { courseId: input.courseId },
      orderBy: { position: "desc" },
    }))?.position ?? 0) + 1;
  const row = await db.module.create({
    data: {
      courseId: input.courseId,
      titleAr: input.titleAr,
      titleEn: input.titleEn ?? null,
      isPublished: input.isPublished ?? false,
      position,
    },
  });
  return { id: row.id, position: row.position };
}

export async function createLesson(input: {
  moduleId: string;
  titleAr: string;
  titleEn?: string | null;
  isPublished?: boolean;
  position?: number;
}): Promise<{ id: string; position: number }> {
  const moduleRow = await db.module.findUnique({ where: { id: input.moduleId } });
  if (!moduleRow) {
    throw new ApiError("NOT_FOUND", 404, `Unknown module id: ${input.moduleId}`);
  }
  const position =
    input.position ??
    ((await db.lesson.findFirst({
      where: { moduleId: input.moduleId },
      orderBy: { position: "desc" },
    }))?.position ?? 0) + 1;
  const row = await db.lesson.create({
    data: {
      moduleId: input.moduleId,
      titleAr: input.titleAr,
      titleEn: input.titleEn ?? null,
      isPublished: input.isPublished ?? false,
      position,
    },
  });
  return { id: row.id, position: row.position };
}

/** Studio lesson creation scoped to a course: verifies the module belongs to courseId, audits LESSON_CREATED. */
export async function createLessonInCourse(input: {
  courseId: string;
  moduleId: string;
  titleAr: string;
  titleEn?: string | null;
  isPublished?: boolean;
  actor: ContentActor;
}): Promise<{ id: string; position: number }> {
  const moduleRow = await db.module.findUnique({ where: { id: input.moduleId } });
  if (!moduleRow || moduleRow.courseId !== input.courseId) {
    throw new ApiError("NOT_FOUND", 404, "Module not found inside the given course.");
  }
  const lesson = await createLesson({
    moduleId: input.moduleId,
    titleAr: input.titleAr,
    titleEn: input.titleEn,
    isPublished: input.isPublished,
  });
  await auditContent("LESSON_CREATED", input.actor, "Lesson", lesson.id, {
    courseId: input.courseId, moduleId: input.moduleId, position: lesson.position,
  });
  return lesson;
}

/** Studio lesson update scoped to a course: verifies ownership via the parent module, audits LESSON_UPDATED. */
export async function updateLessonInCourse(input: {
  courseId: string;
  lessonId: string;
  titleAr?: string;
  titleEn?: string | null;
  isPublished?: boolean;
  actor: ContentActor;
}) {
  const lessonRow = await db.lesson.findUnique({ where: { id: input.lessonId }, include: { module: { select: { courseId: true } } } });
  if (!lessonRow || lessonRow.module.courseId !== input.courseId) {
    throw new ApiError("NOT_FOUND", 404, "Lesson not found inside the given course.");
  }
  const row = await db.lesson.update({
    where: { id: input.lessonId },
    data: {
      titleAr: input.titleAr,
      titleEn: input.titleEn,
      isPublished: input.isPublished,
    },
  });
  await auditContent("LESSON_UPDATED", input.actor, "Lesson", row.id, {
    courseId: input.courseId, isPublished: row.isPublished,
  });
  return row;
}

export async function createContentAsset(input: {
  lessonId: string;
  kind: ContentAssetKind;
  url: string;
  titleAr?: string | null;
}): Promise<{ id: string; kind: string; url: string }> {
  if (!CONTENT_ASSET_KINDS.includes(input.kind)) {
    throw new ApiError("INVALID_INPUT", 400, `Invalid asset kind: ${input.kind}`);
  }
  const lesson = await db.lesson.findUnique({ where: { id: input.lessonId } });
  if (!lesson) {
    throw new ApiError("NOT_FOUND", 404, `Unknown lesson id: ${input.lessonId}`);
  }
  const row = await db.contentAsset.create({
    data: {
      lessonId: input.lessonId,
      kind: input.kind,
      url: input.url,
      titleAr: input.titleAr ?? null,
    },
  });
  return { id: row.id, kind: row.kind, url: row.url };
}

// ─────────────────────────── W4 additive helpers ───────────────────────────
// Idempotent upserts keyed by the canonical unique constraints so content
// seeding can run any number of times without duplicating rows. Existing W2
// create* contracts above are untouched.

/** Upserts a course by its canonical (productSlug, slug) unique pair. */
export async function upsertCourseBySlug(input: {
  productSlug: CanonicalProductSlug;
  slug: string;
  titleAr: string;
  titleEn?: string | null;
  description?: string | null;
  isPublished?: boolean;
}): Promise<CourseDto> {
  const product = await db.product.findUnique({ where: { slug: input.productSlug } });
  if (!product) {
    throw new ApiError("NOT_FOUND", 404, `Unknown product slug: ${input.productSlug}`);
  }
  const row = await db.course.upsert({
    where: { productId_slug: { productId: product.id, slug: input.slug } },
    update: {
      titleAr: input.titleAr,
      titleEn: input.titleEn ?? null,
      description: input.description ?? null,
      isPublished: input.isPublished ?? false,
    },
    create: {
      productId: product.id,
      slug: input.slug,
      titleAr: input.titleAr,
      titleEn: input.titleEn ?? null,
      description: input.description ?? null,
      isPublished: input.isPublished ?? false,
    },
  });
  return row;
}

/** Upserts a module by its canonical (courseId, position) unique pair. */
export async function upsertModuleByPosition(input: {
  courseId: string;
  position: number;
  titleAr: string;
  titleEn?: string | null;
  isPublished?: boolean;
}): Promise<{ id: string; position: number }> {
  const course = await db.course.findUnique({ where: { id: input.courseId } });
  if (!course) {
    throw new ApiError("NOT_FOUND", 404, `Unknown course id: ${input.courseId}`);
  }
  const row = await db.module.upsert({
    where: { courseId_position: { courseId: input.courseId, position: input.position } },
    update: {
      titleAr: input.titleAr,
      titleEn: input.titleEn ?? null,
      isPublished: input.isPublished ?? false,
    },
    create: {
      courseId: input.courseId,
      position: input.position,
      titleAr: input.titleAr,
      titleEn: input.titleEn ?? null,
      isPublished: input.isPublished ?? false,
    },
  });
  return { id: row.id, position: row.position };
}

/** Upserts a lesson by its canonical (moduleId, position) unique pair. */
export async function upsertLessonByPosition(input: {
  moduleId: string;
  position: number;
  titleAr: string;
  titleEn?: string | null;
  isPublished?: boolean;
}): Promise<{ id: string; position: number }> {
  const moduleRow = await db.module.findUnique({ where: { id: input.moduleId } });
  if (!moduleRow) {
    throw new ApiError("NOT_FOUND", 404, `Unknown module id: ${input.moduleId}`);
  }
  const row = await db.lesson.upsert({
    where: { moduleId_position: { moduleId: input.moduleId, position: input.position } },
    update: {
      titleAr: input.titleAr,
      titleEn: input.titleEn ?? null,
      isPublished: input.isPublished ?? false,
    },
    create: {
      moduleId: input.moduleId,
      position: input.position,
      titleAr: input.titleAr,
      titleEn: input.titleEn ?? null,
      isPublished: input.isPublished ?? false,
    },
  });
  return { id: row.id, position: row.position };
}
