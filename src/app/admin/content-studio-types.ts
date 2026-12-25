/**
 * W8-A Content Studio client-side DTOs mirroring the canonical DAL shapes
 * returned by the SUPER_ADMIN APIs (/api/v1/admin/**).
 */

/** Client-safe mirror of CANONICAL_PRODUCT_SLUGS (core/db/products.ts imports Prisma). */
export const STUDIO_PRODUCT_SLUGS = ["CERTIFICATIONS", "ENGINEERING", "SCHOOL"] as const;
export type StudioProductSlug = (typeof STUDIO_PRODUCT_SLUGS)[number];

export interface StudioCourse {
  id: string;
  productId: string;
  slug: string;
  titleAr: string;
  titleEn: string | null;
  description: string | null;
  isPublished: boolean;
}

export interface StudioLesson {
  id: string;
  titleAr: string;
  titleEn: string | null;
  position: number;
  isPublished: boolean;
}

export interface StudioModule {
  id: string;
  titleAr: string;
  position: number;
  isPublished: boolean;
  lessons: StudioLesson[];
}

export interface StudioCurriculum {
  course: StudioCourse;
  modules: StudioModule[];
}

export interface StudioExam {
  id: string;
  slug: string;
  titleAr: string;
  titleEn: string | null;
  isPublished: boolean;
}

export interface StudioQuestion {
  id: string;
  examId: string;
  textAr: string;
  options: string[];
  correctIndex: number;
  explanationAr: string | null;
}
