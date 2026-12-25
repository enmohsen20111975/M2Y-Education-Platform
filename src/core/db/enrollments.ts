import { db } from "./client";
import { ApiError } from "@/core/auth/errors";

/**
 * Canonical enrollment & progress DAL (shared learning core).
 */

export interface EnrollmentDto {
  id: string;
  userId: string;
  courseId: string;
  status: "ACTIVE" | "COMPLETED" | "CANCELLED";
  createdAt: Date;
}

export async function enrollUserInCourse(userId: string, courseId: string): Promise<EnrollmentDto> {
  const course = await db.course.findUnique({ where: { id: courseId } });
  if (!course) {
    throw new ApiError("NOT_FOUND", 404, `Unknown course id: ${courseId}`);
  }
  const row = await db.enrollment.upsert({
    where: { userId_courseId: { userId, courseId } },
    update: {},
    create: { userId, courseId },
  });
  return row;
}

export async function isUserEnrolled(userId: string, courseId: string): Promise<boolean> {
  const row = await db.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });
  return row !== null && row.status !== "CANCELLED";
}

export async function listUserEnrollments(userId: string): Promise<EnrollmentDto[]> {
  return db.enrollment.findMany({ where: { userId }, orderBy: { createdAt: "desc" } });
}

export interface CourseProgressSummary {
  courseId: string;
  totalLessons: number;
  completedLessons: number;
  completedLessonIds: string[];
}

export async function completeLesson(userId: string, lessonId: string): Promise<void> {
  const lesson = await db.lesson.findUnique({ where: { id: lessonId } });
  if (!lesson) {
    throw new ApiError("NOT_FOUND", 404, `Unknown lesson id: ${lessonId}`);
  }
  await db.progress.upsert({
    where: { userId_lessonId: { userId, lessonId } },
    update: {},
    create: { userId, lessonId },
  });
}

export async function getUserCourseProgress(
  userId: string,
  courseId: string,
): Promise<CourseProgressSummary> {
  const lessons = await db.lesson.findMany({
    where: { module: { courseId } },
    select: { id: true },
  });
  const completed = await db.progress.findMany({
    where: { userId, lessonId: { in: lessons.map((lesson) => lesson.id) } },
    select: { lessonId: true },
  });
  return {
    courseId,
    totalLessons: lessons.length,
    completedLessons: completed.length,
    completedLessonIds: completed.map((row) => row.lessonId),
  };
}
