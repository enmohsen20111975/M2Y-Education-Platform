/**
 * Engineering academy pack contract (ENG-PIPELINES-AND-ACADEMY). The Zod
 * schemas below are the ONLY validation path for the harvested packs under
 * content/engineering/academy/*.json. Types are inferred — never duplicated.
 */

import { z } from "zod";
import { lessonBlockSchema } from "@/domains/certifications/content-schema";

export const AcademyQuestionSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["MultipleChoice", "TrueFalse"]),
  difficulty: z.enum(["Easy", "Medium", "Hard"]),
  bloomLevel: z.string().min(1),
  scenario: z.string().min(1).optional(),
  stem: z.string().min(1),
  options: z.array(z.string().min(1)).min(2),
  correctIndex: z.number().int().min(0),
  explanation: z.string().min(1),
  whyOthersWrong: z.array(z.string().min(1)),
});
export type AcademyQuestion = z.infer<typeof AcademyQuestionSchema>;

export const AcademyLessonSchema = z.object({
  slug: z.string().min(1),
  order: z.number().int().min(1),
  titleAr: z.string().min(1),
  titleEn: z.string().min(1),
  estimatedMinutes: z.number().int().min(5).max(240),
  references: z.array(z.string().min(1)),
  /** Canonical UX-1 blocks — rendered through the shared LessonViewer. */
  blocks: z.array(lessonBlockSchema).min(3),
  quiz: z.array(AcademyQuestionSchema).min(1),
});
export type AcademyLesson = z.infer<typeof AcademyLessonSchema>;

export const AcademySourceSchema = z.object({
  title: z.string().min(1),
  level: z.string().min(1),
  levelLabel: z.string().min(1),
  type: z.string().min(1),
  url: z.string().min(1).optional(),
  citation: z.string().min(1),
});
export type AcademySource = z.infer<typeof AcademySourceSchema>;

/** Engineering discipline tags used by the academy explorer filter pills. */
export const ACADEMY_DISCIPLINES = ["electrical", "mechanical", "civil", "chemical", "general"] as const;
export type AcademyDiscipline = (typeof ACADEMY_DISCIPLINES)[number];

export const AcademyPackSchema = z.object({
  course: z.object({
    slug: z.string().min(1),
    titleAr: z.string().min(1),
    titleEn: z.string().min(1),
    descriptionAr: z.string().min(1),
    levelLabel: z.string().min(1),
    discipline: z.enum(ACADEMY_DISCIPLINES).default("general"),
    estimatedMinutes: z.number().int().min(15),
    lessonCount: z.number().int().min(1),
    questionCount: z.number().int().min(1),
    sources: z.array(AcademySourceSchema).min(1),
  }),
  lessons: z.array(AcademyLessonSchema).min(1),
});
export type AcademyPack = z.infer<typeof AcademyPackSchema>;
