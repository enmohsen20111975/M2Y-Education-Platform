import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAcademyCourse } from "@/domains/engineering/academy/academy-service";
import { CourseView } from "./course-view";

const VALID_SLUGS = new Set(["thermodynamics", "hydraulics-and-hydrology", "electrical-circuits", "digital-logic-design", "engineering-chemistry"]);

export function generateStaticParams() {
  return [...VALID_SLUGS].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const course = getAcademyCourse(slug);
  if (!course) return { title: "دورة غير موجودة | M2Y Education" };
  return {
    title: `${course.course.titleAr} | أكاديمية الأسس الهندسية`,
    description: course.course.descriptionAr,
  };
}

/**
 * One engineering academy course (ENG-PIPELINES-AND-ACADEMY): validated pack
 * rendered lesson-by-lesson through the canonical LessonViewer.
 */
export default async function EngineeringAcademyCoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!VALID_SLUGS.has(slug)) notFound();
  const pack = getAcademyCourse(slug);
  if (!pack) notFound();
  return <CourseView pack={pack} />;
}
