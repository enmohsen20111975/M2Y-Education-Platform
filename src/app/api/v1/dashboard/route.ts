import { NextResponse } from "next/server";
import { apiErrorToResponse } from "@/core/auth/errors";
import { requireAuth } from "@/core/permissions/guards";
import { getCurrentUser } from "@/core/auth/service";
import { ApiError } from "@/core/auth/errors";
import { listUserEnrollments, getUserCourseProgress } from "@/core/db/enrollments";
import { getCourseWithCurriculum, type CourseDto } from "@/core/db/courses";
import { listActiveProducts, listProductsWithUserAccess } from "@/core/db/products";
import { getExamsByIds, listUserExamAttempts } from "@/core/db/exams";
import { listUserPayments } from "@/core/db/billing";

export const dynamic = "force-dynamic";

/**
 * GET /api/v1/dashboard — the unified learner dashboard payload, assembled
 * exclusively from canonical DAL contracts (Constitution §8): product access
 * state, enrolled courses + progress, recent exam attempts, and payments.
 */
export async function GET(request: Request) {
  try {
    const guard = requireAuth(request);
    if (!guard.ok) return guard.response;
    const user = await getCurrentUser(guard.session);
    if (!user) {
      throw new ApiError("UNAUTHENTICATED", 401, "Session user no longer exists or is disabled.");
    }
    const userId = user.id;

    const [products, enrollments, attempts, payments] = await Promise.all([
      listProductsWithUserAccess(userId),
      listUserEnrollments(userId),
      listUserExamAttempts(userId),
      listUserPayments(userId),
    ]);

    const allProducts = await listActiveProducts();
    const productSlugById = new Map(allProducts.map((product) => [product.id, product.slug as string]));

    const courses = await Promise.all(
      enrollments.map(async (enrollment) => {
        const curriculum = await getCourseWithCurriculum(enrollment.courseId);
        if (!curriculum) return null;
        const progress = await getUserCourseProgress(userId, enrollment.courseId);
        const course: CourseDto = curriculum.course;
        return {
          id: course.id,
          slug: course.slug,
          titleAr: course.titleAr,
          titleEn: course.titleEn,
          isPublished: course.isPublished,
          productSlug: productSlugById.get(course.productId) ?? null,
          enrollmentStatus: enrollment.status,
          enrolledAt: enrollment.createdAt,
          progress: {
            totalLessons: progress.totalLessons,
            completedLessons: progress.completedLessons,
            percent:
              progress.totalLessons === 0
                ? 0
                : Math.round((progress.completedLessons / progress.totalLessons) * 100),
          },
        };
      }),
    );

    const examMetas = await getExamsByIds(attempts.map((attempt) => attempt.examId));
    const examTitleById = new Map(examMetas.map((exam) => [exam.id, exam]));

    return NextResponse.json(
      {
        user,
        products,
        courses: courses.filter((course) => course !== null),
        attempts: attempts.slice(0, 10).map((attempt) => {
          const exam = examTitleById.get(attempt.examId);
          return {
            id: attempt.id,
            examId: attempt.examId,
            examTitleAr: exam?.titleAr ?? "امتحان",
            examTitleEn: exam?.titleEn ?? null,
            score: attempt.score,
            total: attempt.total,
            percentage: attempt.total === 0 ? 0 : Math.round((attempt.score / attempt.total) * 10) / 10,
            passed: attempt.passed,
            submittedAt: attempt.submittedAt,
          };
        }),
        payments: payments.slice(0, 5),
      },
      { status: 200 },
    );
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
