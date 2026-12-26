/**
 * School media service (P2-SCHOOL-VIDEOS-AND-GRADES): Zod-validated loaders
 * over the harvested packs with the shared LRU ContentCache — videos library,
 * Grade 10 & 11 curriculum outlines, and quick practice quizzes.
 */

import { ContentCache } from "@/core/cache/content-cache";
import { z } from "zod";
import gradeOutlinesJson from "../../../../content/school/media/grade-outlines.json";
import extraQuizzesJson from "../../../../content/school/media/extra-quizzes.json";
import videosJson from "../../../../content/school/media/videos.json";

export const VIDEO_SUBJECTS = ["math", "physics", "science", "general"] as const;
export type VideoSubject = (typeof VIDEO_SUBJECTS)[number];
export type SchoolGrade = "grade-10" | "grade-11";

const YoutubeIdSchema = z.string().regex(/^[A-Za-z0-9_-]{8,15}$/, "invalid YouTube video id");

export const SchoolVideoSchema = z.object({
  id: YoutubeIdSchema,
  title: z.string().min(6),
  description: z.string(),
  grade: z.enum(["grade-10", "grade-11"]),
  subject: z.enum(VIDEO_SUBJECTS),
  trainerName: z.string().min(2),
  channelTitle: z.string().min(2),
});
export type SchoolVideo = z.infer<typeof SchoolVideoSchema>;

export const VideosPackSchema = z.object({
  count: z.number().int().min(1),
  grades: z.array(z.enum(["grade-10", "grade-11"])),
  subjects: z.array(z.enum(VIDEO_SUBJECTS)),
  videos: z.array(SchoolVideoSchema).min(1),
});

export const OutlineLessonSchema = z.object({
  lessonId: z.number().int(),
  code: z.string(),
  title: z.string().min(1),
});
export const OutlineUnitSchema = z.object({
  unitId: z.number().int(),
  unitNumber: z.number().int(),
  title: z.string().min(1),
  lessons: z.array(OutlineLessonSchema),
});
export const OutlineBookSchema = z.object({
  bookId: z.number().int(),
  title: z.string().min(1),
  totalPages: z.number().int().min(0),
  units: z.array(OutlineUnitSchema),
});
export const OutlineSubjectSchema = z.object({
  subject: z.string().min(1),
  labelAr: z.string().min(1),
  books: z.array(OutlineBookSchema).min(1),
});
export const OutlineGradeSchema = z.object({
  grade: z.enum(["grade-10", "grade-11"]),
  labelAr: z.string().min(1),
  subjects: z.array(OutlineSubjectSchema),
});
export const GradeOutlinesPackSchema = z.object({
  grades: z.array(OutlineGradeSchema).length(2),
  totalBooks: z.number().int().min(1),
  totalUnits: z.number().int().min(1),
  totalLessons: z.number().int().min(1),
});

export const QuizQuestionSchema = z
  .object({
    questionId: z.number().int(),
    text: z.string().min(1),
    questionType: z.enum(["multiple_choice", "true_false"]),
    explanation: z.string(),
    options: z.array(z.string().min(1)).min(2).max(4),
    correctIndex: z.number().int().min(0),
  })
  .refine((question) => question.correctIndex < question.options.length, {
    message: "correctIndex out of bounds",
  });
export const ExtraQuizSchema = z.object({
  quizId: z.number().int(),
  title: z.string().min(1),
  grade: z.enum(["grade-10", "grade-11"]),
  subject: z.string().min(1),
  difficulty: z.enum(["easy", "medium", "hard"]),
  questionCount: z.number().int().min(1),
  questions: z.array(QuizQuestionSchema).min(1),
});
export const ExtraQuizzesPackSchema = z.object({
  count: z.number().int().min(1),
  questionCount: z.number().int().min(1),
  quizzes: z.array(ExtraQuizSchema).min(1),
});

export type OutlineGrade = z.infer<typeof OutlineGradeSchema>;
export type OutlineSubject = z.infer<typeof OutlineSubjectSchema>;
export type OutlineBook = z.infer<typeof OutlineBookSchema>;
export type ExtraQuiz = z.infer<typeof ExtraQuizSchema>;
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;

const videosCache = new ContentCache<VideosPack>({ name: "school-videos-pack", maxEntries: 4 });
const outlinesCache = new ContentCache<OutlinesPack>({ name: "school-outlines-pack", maxEntries: 4 });
const quizzesCache = new ContentCache<ExtraQuizzesPack>({ name: "school-quizzes-pack", maxEntries: 4 });

function parsePack<Schema extends z.ZodTypeAny>(schema: Schema, file: string, json: unknown): z.infer<Schema> {
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    throw new Error(
      `Invalid school media pack "${file}": ${parsed.error.issues
        .map((issue) => `${issue.path.join(".")} — ${issue.message}`)
        .join("; ")}`,
    );
  }
  return parsed.data;
}

type VideosPack = z.infer<typeof VideosPackSchema>;
type OutlinesPack = z.infer<typeof GradeOutlinesPackSchema>;
type ExtraQuizzesPack = z.infer<typeof ExtraQuizzesPackSchema>;

const VIDEOS_PACK = parsePack(VideosPackSchema, "videos.json", videosJson);
const OUTLINES_PACK = parsePack(GradeOutlinesPackSchema, "grade-outlines.json", gradeOutlinesJson);
const QUIZZES_PACK = parsePack(ExtraQuizzesPackSchema, "extra-quizzes.json", extraQuizzesJson);

if (new Set(VIDEOS_PACK.videos.map((video) => video.id)).size !== VIDEOS_PACK.videos.length) {
  throw new Error("videos.json: duplicate YouTube ids");
}
if (VIDEOS_PACK.count !== VIDEOS_PACK.videos.length) throw new Error("videos.json: count mismatch");
if (QUIZZES_PACK.count !== QUIZZES_PACK.quizzes.length) throw new Error("extra-quizzes.json: count mismatch");

const getVideosPack = (): VideosPack => videosCache.getOrLoad("all", () => VIDEOS_PACK);
const getOutlinesPack = (): OutlinesPack => outlinesCache.getOrLoad("all", () => OUTLINES_PACK);
const getQuizzesPack = (): ExtraQuizzesPack => quizzesCache.getOrLoad("all", () => QUIZZES_PACK);

export interface SchoolVideoQuery {
  grade?: SchoolGrade;
  subject?: VideoSubject;
  query?: string;
}

/** Filtered video listing over the whole 400-lesson library. */
export function listSchoolVideos(options: SchoolVideoQuery = {}): SchoolVideo[] {
  const { grade, subject, query } = options;
  const needle = query?.trim().toLowerCase() ?? "";
  return getVideosPack().videos.filter((video) => {
    if (grade && video.grade !== grade) return false;
    if (subject && video.subject !== subject) return false;
    if (!needle) return true;
    return (
      video.title.toLowerCase().includes(needle) ||
      video.trainerName.toLowerCase().includes(needle) ||
      video.channelTitle.toLowerCase().includes(needle) ||
      video.description.toLowerCase().includes(needle)
    );
  });
}

export function getSchoolVideoStats(): { total: number; byGrade: Record<SchoolGrade, number>; bySubject: Record<VideoSubject, number> } {
  const videos = getVideosPack().videos;
  const byGrade = { "grade-10": 0, "grade-11": 0 } as Record<SchoolGrade, number>;
  const bySubject = { math: 0, physics: 0, science: 0, general: 0 } as Record<VideoSubject, number>;
  for (const video of videos) {
    byGrade[video.grade] += 1;
    bySubject[video.subject] += 1;
  }
  return { total: videos.length, byGrade, bySubject };
}

export function getVideoById(id: string): SchoolVideo | undefined {
  return getVideosPack().videos.find((video) => video.id === id);
}

/** Privacy-enhanced embed URL (youtube-nocookie) — never a raw watch URL. */
export function buildVideoEmbedUrl(videoId: string): string {
  if (!YoutubeIdSchema.safeParse(videoId).success) {
    throw new Error(`رفض بناء رابط التضمين — معرّف يوتيوب غير صالح «${videoId}»`);
  }
  return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`;
}

export function listGradeOutlines(grade?: SchoolGrade): OutlineGrade[] {
  const grades = getOutlinesPack().grades;
  return grade ? grades.filter((entry) => entry.grade === grade) : grades;
}

export function getOutlinesTotals(): { books: number; units: number; lessons: number } {
  return { books: getOutlinesPack().totalBooks, units: getOutlinesPack().totalUnits, lessons: getOutlinesPack().totalLessons };
}

export function listExtraQuizzes(grade?: SchoolGrade, subject?: string): ExtraQuiz[] {
  return getQuizzesPack().quizzes.filter((quiz) => {
    if (grade && quiz.grade !== grade) return false;
    if (subject && quiz.subject !== subject) return false;
    return true;
  });
}

export function getQuizById(quizId: number): ExtraQuiz | undefined {
  return getQuizzesPack().quizzes.find((quiz) => quiz.quizId === quizId);
}

export function getSchoolMediaCacheStats(): Array<{ name: string; hits: number; misses: number; size: number }> {
  return [videosCache.stats(), outlinesCache.stats(), quizzesCache.stats()];
}
