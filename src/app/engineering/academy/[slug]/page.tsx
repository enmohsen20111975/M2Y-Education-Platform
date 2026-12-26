import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getArabicGuide } from "@/domains/engineering/academy/arabic-guides";
import { getCourseCrossLinks } from "@/domains/engineering/academy/course-crosslinks";
import { getAcademyCourse, listAcademyCourses } from "@/domains/engineering/academy/academy-service";
import { CourseView } from "./course-view";

const VALID_SLUGS = new Set(listAcademyCourses().map((course) => course.slug));

export function generateStaticParams() {
  return [...VALID_SLUGS].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const course = getAcademyCourse(slug);
  if (!course) return { title: "مقرر غير موجود | M2Y Education" };
  return {
    title: `${course.course.titleAr} | أكاديمية الأسس الهندسية`,
    description: course.course.descriptionAr,
  };
}

/**
 * One engineering academy course (ENG-PIPELINES-AND-ACADEMY + S1-OPERA):
 * validated pack rendered lesson-by-lesson through the canonical LessonViewer,
 * plus the deep Arabic study-guide layer and the live-tool cross-links card.
 */
export default async function EngineeringAcademyCoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!VALID_SLUGS.has(slug)) notFound();
  const pack = getAcademyCourse(slug);
  if (!pack) notFound();
  const guide = getArabicGuide(slug);
  const crossLinks = getCourseCrossLinks(slug);
  return <CourseView pack={pack} guide={guide} crossLinks={crossLinks} />;
}
