import { ApiError } from "@/core/auth/errors";
import type { UserRole } from "@prisma/client";
import { evaluateProductAccess, type ProductAccessDecision } from "@/core/db/access";
import { getCourseWithCurriculum, listCoursesByProduct, type CourseCurriculum } from "@/core/db/courses";
import { enrollUserInCourse, completeLesson, getUserCourseProgress } from "@/core/db/enrollments";
import { loadCmrpContent, listFlatLessons, listFlatQuestions } from "./cmrp-content";
import type { LessonBlock } from "./content-schema";

/**
 * Canonical CMRP domain service (Constitution §8: every DB access goes through
 * the DAL; Constitution §9: paid-content gating is enforced here on the
 * server — the UI only reflects decisions made by this service).
 */

export const CMRP_PRODUCT_SLUG = "CERTIFICATIONS" as const;
export const CMRP_COURSE_SLUG = "cmrp" as const;

// ─────────────────────────── Payload types (API contract) ───────────────────────────

export interface CmrpLessonSummary {
  id: string;
  titleAr: string;
  titleEn: string | null;
  position: number;
  pillarIndex: number;
  estimatedMinutes: number;
  isFree: boolean;
  isCompleted: boolean;
}

export interface CmrpPillarSummary {
  index: number;
  slug: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  lessons: CmrpLessonSummary[];
}

export interface CmrpOverviewPayload {
  course: {
    id: string;
    slug: string;
    titleAr: string;
    titleEn: string;
    descriptionAr: string;
    descriptionEn: string;
    isPublished: boolean;
  };
  pricing: {
    productSlug: string;
    amountCents: number;
    currency: string;
    subscriptionDays: number;
    displayPriceAr: string;
    displayPriceEn: string;
    paymentMethods: Array<{
      id: string;
      labelAr: string;
      labelEn: string;
      instructionsAr: string;
      instructionsEn: string;
    }>;
    freePreviewLessons: number;
  };
  exam: {
    slug: string;
    titleAr: string;
    titleEn: string;
    durationMin: number;
    passScore: number;
    questionCount: number;
  };
  access: { hasAccess: boolean; reason: string; expiresAt: string | null };
  isAuthenticated: boolean;
  progress: { totalLessons: number; completedLessons: number; percent: number };
  pillars: CmrpPillarSummary[];
  counts: { lessons: number; questions: number };
}

export interface CmrpLessonDetailPayload {
  lesson: {
    id: string;
    titleAr: string;
    titleEn: string | null;
    estimatedMinutes: number;
    summaryAr: string;
    pillarIndex: number;
    pillarTitleAr: string;
    pillarTitleEn: string;
    isFree: boolean;
    isCompleted: boolean;
  };
  blocks: LessonBlock[];
  navigation: {
    prev: { id: string; titleAr: string } | null;
    next: { id: string; titleAr: string } | null;
  };
  course: { id: string; slug: string; titleAr: string };
}

// ─────────────────────────── Internal resolution helpers ───────────────────────────

interface LessonLocation {
  modulePosition: number;
  lessonPosition: number;
  globalIndex: number; // 0-based across the whole course
  lessonId: string;
  lessonTitleAr: string;
}

async function getCmrpCurriculum(): Promise<CourseCurriculum> {
  const courses = await listCoursesByProduct(CMRP_PRODUCT_SLUG);
  const course = courses.find((row) => row.slug === CMRP_COURSE_SLUG);
  if (!course) {
    throw new ApiError("NOT_FOUND", 404, "CMRP course is not seeded yet. Run: npm run db:seed:cmrp");
  }
  const curriculum = await getCourseWithCurriculum(course.id);
  if (!curriculum) {
    throw new ApiError("NOT_FOUND", 404, "CMRP course curriculum is missing.");
  }
  return curriculum;
}

function locateLesson(curriculum: CourseCurriculum, lessonId: string): LessonLocation {
  let globalIndex = 0;
  for (const moduleRow of curriculum.modules) {
    for (const lesson of moduleRow.lessons) {
      if (lesson.id === lessonId) {
        return {
          modulePosition: moduleRow.position,
          lessonPosition: lesson.position,
          globalIndex,
          lessonId: lesson.id,
          lessonTitleAr: lesson.titleAr,
        };
      }
      globalIndex += 1;
    }
  }
  throw new ApiError("NOT_FOUND", 404, "Lesson not found in the CMRP course.");
}

async function requireCmrpAccess(
  userId: string | null,
  role: UserRole | null,
): Promise<ProductAccessDecision> {
  const decision = await evaluateProductAccess(userId, role, CMRP_PRODUCT_SLUG);
  if (!decision.hasAccess) {
    if (!userId) {
      throw new ApiError("UNAUTHENTICATED", 401, "Authentication required to open paid CMRP lessons.");
    }
    throw new ApiError(
      "FORBIDDEN",
      403,
      decision.reason === "ACCESS_EXPIRED"
        ? "Your CMRP access has expired. Please renew your subscription."
        : "CMRP access requires a verified subscription (PENDING payments do not unlock content).",
    );
  }
  return decision;
}

/**
 * Canonical free-preview rule (single source of truth for both the overview
 * listing and lesson gating): the first N lessons of the COURSE in global
 * order — pillar 1 comes first, so this is pillar 1's first N lessons.
 */
function isFreePreviewLesson(location: LessonLocation, freePreviewLessons: number): boolean {
  return location.modulePosition === 1 && location.lessonPosition <= freePreviewLessons;
}

// ─────────────────────────── Overview ───────────────────────────

export async function getCmrpOverview(
  userId: string | null,
  role: UserRole | null,
): Promise<CmrpOverviewPayload> {
  const content = loadCmrpContent();
  const curriculum = await getCmrpCurriculum();
  const flatLessons = listFlatLessons(content);

  const contentLessonByPosition = new Map(
    flatLessons.map((ref) => [`${ref.pillarIndex}:${ref.lessonIndex}`, ref.content]),
  );

  const decision = await evaluateProductAccess(userId, role, CMRP_PRODUCT_SLUG);

  let completedLessonIds = new Set<string>();
  if (userId) {
    const progress = await getUserCourseProgress(userId, curriculum.course.id);
    completedLessonIds = new Set(progress.completedLessonIds);
  }

  const pillars: CmrpPillarSummary[] = content.pillars.map((pillar) => {
    const moduleRow = curriculum.modules.find((entry) => entry.position === pillar.pillar.index);
    if (!moduleRow || moduleRow.lessons.length !== pillar.lessons.length) {
      throw new ApiError(
        "CONFLICT",
        409,
        `CMRP content/DB mismatch on pillar ${pillar.pillar.index}: run npm run db:seed:cmrp to resync.`,
      );
    }
    return {
      index: pillar.pillar.index,
      slug: pillar.pillar.slug,
      titleAr: pillar.pillar.titleAr,
      titleEn: pillar.pillar.titleEn,
      summaryAr: pillar.pillar.summaryAr,
      summaryEn: pillar.pillar.summaryEn,
      lessons: moduleRow.lessons.map((lesson) => {
        const lessonContent = contentLessonByPosition.get(`${pillar.pillar.index}:${lesson.position}`);
        if (!lessonContent) {
          throw new ApiError("CONFLICT", 409, `Missing content for pillar ${pillar.pillar.index} lesson ${lesson.position}.`);
        }
        return {
          id: lesson.id,
          titleAr: lesson.titleAr,
          titleEn: lesson.titleEn,
          position: lesson.position,
          pillarIndex: pillar.pillar.index,
          estimatedMinutes: lessonContent.estimatedMinutes,
          isFree: pillar.pillar.index === 1 && lesson.position <= content.manifest.freePreviewLessons,
          isCompleted: completedLessonIds.has(lesson.id),
        };
      }),
    };
  });

  const totalLessons = pillars.reduce((sum, pillar) => sum + pillar.lessons.length, 0);
  const completedLessons = pillars.reduce(
    (sum, pillar) => sum + pillar.lessons.filter((lesson) => lesson.isCompleted).length,
    0,
  );

  const questionCount = listFlatQuestions(content).length;

  return {
    course: {
      id: curriculum.course.id,
      slug: curriculum.course.slug,
      titleAr: content.manifest.course.titleAr,
      titleEn: content.manifest.course.titleEn,
      descriptionAr: content.manifest.course.descriptionAr,
      descriptionEn: content.manifest.course.descriptionEn,
      isPublished: curriculum.course.isPublished,
    },
    pricing: { ...content.manifest.pricing, freePreviewLessons: content.manifest.freePreviewLessons },
    exam: {
      slug: content.manifest.exam.slug,
      titleAr: content.manifest.exam.titleAr,
      titleEn: content.manifest.exam.titleEn,
      durationMin: content.manifest.exam.durationMin,
      passScore: content.manifest.exam.passScore,
      questionCount,
    },
    access: {
      hasAccess: decision.hasAccess,
      reason: decision.reason,
      expiresAt: decision.expiresAt ? decision.expiresAt.toISOString() : null,
    },
    isAuthenticated: userId !== null,
    progress: {
      totalLessons,
      completedLessons,
      percent: totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100),
    },
    pillars,
    counts: { lessons: totalLessons, questions: questionCount },
  };
}

// ─────────────────────────── Lesson detail ───────────────────────────

export async function getCmrpLesson(
  userId: string | null,
  role: UserRole | null,
  lessonId: string,
): Promise<CmrpLessonDetailPayload> {
  const content = loadCmrpContent();
  const curriculum = await getCmrpCurriculum();
  const location = locateLesson(curriculum, lessonId);

  const flatLessons = listFlatLessons(content);
  const lessonContent = flatLessons[location.globalIndex]?.content;
  const ref = flatLessons[location.globalIndex];
  if (
    !lessonContent ||
    !ref ||
    ref.pillarIndex !== location.modulePosition ||
    ref.lessonIndex !== location.lessonPosition
  ) {
    throw new ApiError("CONFLICT", 409, "CMRP content/DB mismatch: run npm run db:seed:cmrp to resync.");
  }

  const pillar = content.pillars[location.modulePosition - 1];
  if (!pillar || pillar.pillar.index !== location.modulePosition) {
    throw new ApiError("CONFLICT", 409, "CMRP pillar mapping mismatch: run npm run db:seed:cmrp.");
  }

  const isFree = isFreePreviewLesson(location, content.manifest.freePreviewLessons);
  if (!isFree) {
    await requireCmrpAccess(userId, role);
  }

  const flat = curriculum.modules.flatMap((moduleRow) => moduleRow.lessons);
  const currentIndex = flat.findIndex((lesson) => lesson.id === lessonId);
  const prev = currentIndex > 0 ? flat[currentIndex - 1] : undefined;
  const next = currentIndex >= 0 && currentIndex < flat.length - 1 ? flat[currentIndex + 1] : undefined;

  const isCompleted = userId
    ? (await getUserCourseProgress(userId, curriculum.course.id)).completedLessonIds.includes(lessonId)
    : false;

  return {
    lesson: {
      id: location.lessonId,
      titleAr: lessonContent.titleAr,
      titleEn: lessonContent.titleEn,
      estimatedMinutes: lessonContent.estimatedMinutes,
      summaryAr: lessonContent.summaryAr,
      pillarIndex: pillar.pillar.index,
      pillarTitleAr: pillar.pillar.titleAr,
      pillarTitleEn: pillar.pillar.titleEn,
      isFree,
      isCompleted,
    },
    blocks: lessonContent.blocks,
    navigation: {
      prev: prev ? { id: prev.id, titleAr: prev.titleAr } : null,
      next: next ? { id: next.id, titleAr: next.titleAr } : null,
    },
    course: {
      id: curriculum.course.id,
      slug: curriculum.course.slug,
      titleAr: content.manifest.course.titleAr,
    },
  };
}

// ─────────────────────────── Lesson completion ───────────────────────────

export interface CmrpLessonProgressPayload {
  lessonId: string;
  completed: boolean;
  completedLessons: number;
  totalLessons: number;
}

export async function markCmrpLessonComplete(
  userId: string,
  role: UserRole | null,
  lessonId: string,
): Promise<CmrpLessonProgressPayload> {
  const content = loadCmrpContent();
  const curriculum = await getCmrpCurriculum();
  const location = locateLesson(curriculum, lessonId);

  const isFree = isFreePreviewLesson(location, content.manifest.freePreviewLessons);
  if (!isFree) {
    await requireCmrpAccess(userId, role);
  }

  // First completion also creates the canonical enrollment (shared learning core).
  await enrollUserInCourse(userId, curriculum.course.id);
  await completeLesson(userId, lessonId);

  const progress = await getUserCourseProgress(userId, curriculum.course.id);
  return {
    lessonId,
    completed: true,
    completedLessons: progress.completedLessons,
    totalLessons: progress.totalLessons,
  };
}
