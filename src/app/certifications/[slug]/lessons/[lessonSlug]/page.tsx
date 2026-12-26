import { MultiCertLessonPageClient } from "./lesson-detail-view";

type PageProps = { params: Promise<{ slug: string; lessonSlug: string }> };

/**
 * Multi-certification lesson page (/certifications/[slug]/lessons/[lessonSlug]).
 * Wave S1-Chrome: closes the study-flow gap where the lessons tab linked to a
 * missing route (404). The lesson body is fetched through the canonical
 * server-gated API — free-preview lessons are public, paid lessons require the
 * verified CERTIFICATIONS entitlement enforced server-side.
 */
export default async function MultiCertLessonPage({ params }: PageProps) {
  const { slug, lessonSlug } = await params;
  return <MultiCertLessonPageClient slug={slug} lessonSlug={lessonSlug} />;
}
