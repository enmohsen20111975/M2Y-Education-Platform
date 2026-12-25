import type { UserRole } from "@prisma/client";
import { ApiError } from "@/core/auth/errors";
import {
  getMultiCertPack,
  isFreePreviewPackLesson,
  listFlatPackLessons,
  sliceStudyAids,
  EXAM_PREVIEW_QUESTIONS,
} from "@/domains/certifications/multi-cert-content";
import type {
  MultiCertLessonDetailPayload,
  MultiCertModuleOutline,
  MultiCertOverviewPayload,
  MultiCertStudyAidsPayload,
} from "./payload-types";
import {
  certificationView,
  requireCatalogEntry,
  requirePack,
  requireEntitlement,
  resolveAccess,
} from "./pack-context";

/**
 * Payload builders for the multi-certification overview, lesson-detail and
 * study-aids endpoints. Free-preview rule (mirrors CMRP): the first N lessons
 * in global order are public; everything else is entitlement-gated here on
 * the server. Study aids are sliced for guests via the documented slices.
 */

// ─────────────────────────── Overview ───────────────────────────

export async function buildMultiCertOverview(
  userId: string | null,
  role: UserRole | null,
  slug: string,
): Promise<MultiCertOverviewPayload> {
  const entry = requireCatalogEntry(slug);
  const access = await resolveAccess(userId, role);
  const view = certificationView(entry);

  if (slug === "cmrp") {
    return {
      certification: view,
      status: "legacy",
      isAuthenticated: userId !== null,
      access,
      manifest: null,
      modules: null,
      counts: null,
    };
  }

  const result = getMultiCertPack(slug);
  if (result.status === "coming-soon") {
    return {
      certification: view,
      status: "coming-soon",
      isAuthenticated: userId !== null,
      access,
      manifest: null,
      modules: null,
      counts: null,
    };
  }

  const pack = result.pack;
  const flat = listFlatPackLessons(pack);
  const globalIndexByLesson = new Map(flat.map((ref) => [ref.lesson.slug, ref.globalIndex]));
  const modules: MultiCertModuleOutline[] = [...pack.modules]
    .sort((a, b) => a.index - b.index)
    .map((module) => ({
      index: module.index,
      slug: module.slug,
      titleAr: module.titleAr,
      titleEn: module.titleEn,
      weightPercent: module.weightPercent ?? null,
      summaryAr: module.summaryAr,
      lessons: module.lessons.map((lesson) => {
        const globalIndex = globalIndexByLesson.get(lesson.slug) ?? Number.MAX_SAFE_INTEGER;
        return {
          slug: lesson.slug,
          titleAr: lesson.titleAr,
          titleEn: lesson.titleEn,
          estimatedMinutes: lesson.estimatedMinutes,
          summaryAr: lesson.summaryAr,
          isFree: isFreePreviewPackLesson(
            { module, lessonIndex: 1, globalIndex, lesson },
            pack.manifest.freePreviewLessons,
          ),
        };
      }),
    }));

  return {
    certification: view,
    status: "ready",
    isAuthenticated: userId !== null,
    access,
    manifest: pack.manifest,
    modules,
    counts: {
      lessons: flat.length,
      questions: pack.examBank.questions.length,
      totalMinutes: flat.reduce((sum, ref) => sum + ref.lesson.estimatedMinutes, 0),
      examPreviewQuestions: EXAM_PREVIEW_QUESTIONS,
      flashcards: pack.studyAids.flashcards.length,
      formulas: pack.studyAids.formulas.length,
      caseStudies: pack.studyAids.caseStudies.length,
      cheatsheets: pack.studyAids.cheatsheets.length,
    },
  };
}

// ─────────────────────────── Lesson detail ───────────────────────────

export async function buildMultiCertLesson(
  userId: string | null,
  role: UserRole | null,
  slug: string,
  lessonSlug: string,
): Promise<MultiCertLessonDetailPayload> {
  const entry = requireCatalogEntry(slug);
  const pack = requirePack(slug);
  const flat = listFlatPackLessons(pack);
  const position = flat.findIndex((ref) => ref.lesson.slug === lessonSlug);
  if (position < 0) {
    throw new ApiError("NOT_FOUND", 404, "Lesson not found in this certification pack.");
  }
  const ref = flat[position];
  const isFree = isFreePreviewPackLesson(ref, pack.manifest.freePreviewLessons);
  const access = await resolveAccess(userId, role);
  if (!isFree) {
    requireEntitlement(userId, access.hasAccess, "هذا الدرس");
  }
  const prev = position > 0 ? flat[position - 1] : null;
  const next = position < flat.length - 1 ? flat[position + 1] : null;
  return {
    certification: { slug: entry.slug, code: entry.code, titleAr: entry.titleAr, badgeColor: entry.badgeColor },
    lesson: {
      slug: ref.lesson.slug,
      titleAr: ref.lesson.titleAr,
      titleEn: ref.lesson.titleEn,
      estimatedMinutes: ref.lesson.estimatedMinutes,
      summaryAr: ref.lesson.summaryAr,
      isFree,
      moduleSlug: ref.module.slug,
      moduleTitleAr: ref.module.titleAr,
      moduleTitleEn: ref.module.titleEn,
    },
    blocks: ref.lesson.blocks,
    navigation: {
      prev: prev ? { slug: prev.lesson.slug, titleAr: prev.lesson.titleAr } : null,
      next: next ? { slug: next.lesson.slug, titleAr: next.lesson.titleAr } : null,
    },
    access,
  };
}

// ─────────────────────────── Study aids ───────────────────────────

export async function buildMultiCertStudyAids(
  userId: string | null,
  role: UserRole | null,
  slug: string,
): Promise<MultiCertStudyAidsPayload> {
  const entry = requireCatalogEntry(slug);
  const pack = requirePack(slug);
  const access = await resolveAccess(userId, role);
  const slice = sliceStudyAids(pack, access.hasAccess);
  return {
    certification: { slug: entry.slug, code: entry.code, titleAr: entry.titleAr, badgeColor: entry.badgeColor },
    mode: access.hasAccess ? "full" : "preview",
    access,
    flashcards: slice.flashcards,
    formulas: slice.formulas,
    caseStudies: slice.caseStudies,
    cheatsheets: slice.cheatsheets,
    counts: { full: slice.full, preview: slice.preview },
  };
}
