import { LessonPageClient } from "./lesson-detail-view";

/** CMRP lesson page — dynamic lessonId resolved for the client detail view. */
export default async function CmrpLessonPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  return <LessonPageClient lessonId={lessonId} />;
}
