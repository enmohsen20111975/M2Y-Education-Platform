import { ensureSeedProducts } from "@/core/db/products";
import { upsertCourseBySlug, upsertModuleByPosition, upsertLessonByPosition } from "@/core/db/courses";
import { syncExamQuestions, upsertExamBySlug } from "@/core/db/exams";
import { loadCmrpContent, listFlatQuestions } from "./cmrp-content";

/**
 * Canonical idempotent CMRP content seeding (used by prisma/seed-cmrp.ts and
 * by the certifications test suite). Every run validates the canonical content
 * files, then upserts the CMRP course, 5 pillar modules, lessons, the full
 * practice exam and its 30-question bank via the canonical DAL only.
 * Re-running never duplicates rows and never churns IDs (safe for attempts).
 */

export interface CmrpSeedResult {
  course: { id: string; slug: string };
  modules: Array<{ id: string; position: number; titleAr: string }>;
  lessons: Array<{ id: string; moduleId: string; position: number }>;
  exam: { id: string; slug: string; questionTotal: number };
  questionSync: { created: number; updated: number; removed: number; total: number };
  counts: { modules: number; lessons: number; questions: number };
}

export async function seedCmrpContent(): Promise<CmrpSeedResult> {
  const content = loadCmrpContent();
  const { manifest, pillars } = content;

  // 1) Canonical products (CERTIFICATIONS) — shared with the W2 seed.
  await ensureSeedProducts();

  // 2) CMRP course under CERTIFICATIONS.
  const course = await upsertCourseBySlug({
    productSlug: manifest.pricing.productSlug,
    slug: manifest.course.slug,
    titleAr: manifest.course.titleAr,
    titleEn: manifest.course.titleEn,
    description: manifest.course.descriptionAr,
    isPublished: true,
  });

  // 3) One module per SMRP pillar, keyed by canonical (courseId, position).
  const modules: CmrpSeedResult["modules"] = [];
  for (const pillar of pillars) {
    const moduleRow = await upsertModuleByPosition({
      courseId: course.id,
      position: pillar.pillar.index,
      titleAr: pillar.pillar.titleAr,
      titleEn: pillar.pillar.titleEn,
      isPublished: true,
    });
    modules.push({ id: moduleRow.id, position: moduleRow.position, titleAr: pillar.pillar.titleAr });
  }

  // 4) Lessons per module, keyed by canonical (moduleId, position); the
  //    module/lesson count must match content exactly (seed keeps them in sync).
  const lessons: CmrpSeedResult["lessons"] = [];
  for (const pillar of pillars) {
    const moduleRow = modules.find((module) => module.position === pillar.pillar.index);
    if (!moduleRow) {
      throw new Error(`[cmrp-seed] module for pillar ${pillar.pillar.index} vanished during seeding.`);
    }
    for (const [index, lesson] of pillar.lessons.entries()) {
      const lessonRow = await upsertLessonByPosition({
        moduleId: moduleRow.id,
        position: index + 1,
        titleAr: lesson.titleAr,
        titleEn: lesson.titleEn,
        isPublished: true,
      });
      lessons.push({ id: lessonRow.id, moduleId: moduleRow.id, position: lessonRow.position });
    }
  }

  // 5) Full CMRP practice exam.
  const exam = await upsertExamBySlug({
    productSlug: manifest.pricing.productSlug,
    slug: manifest.exam.slug,
    titleAr: manifest.exam.titleAr,
    titleEn: manifest.exam.titleEn,
    durationMin: manifest.exam.durationMin,
    passScore: manifest.exam.passScore,
    isPublished: true,
  });

  // 6) Idempotent question bank sync (matched by unique question text).
  const questions = listFlatQuestions(content);
  const questionSync = await syncExamQuestions({
    examId: exam.id,
    questions: questions.map((question) => ({
      textAr: question.content.textAr,
      options: question.content.options,
      correctIndex: question.content.correctIndex,
      explanationAr: question.content.explanationAr,
    })),
  });

  return {
    course: { id: course.id, slug: course.slug },
    modules,
    lessons,
    exam: { id: exam.id, slug: exam.slug, questionTotal: questionSync.total },
    questionSync,
    counts: { modules: modules.length, lessons: lessons.length, questions: questionSync.total },
  };
}
