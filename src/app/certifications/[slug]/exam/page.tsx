import type { Metadata } from "next";
import { MultiCertExamView } from "./exam-view";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  return { title: `امتحان التدريب (${slug.toUpperCase()}) — M2Y Education` };
}

/** Multi-certification practice exam page — canonical QuizRunner engine. */
export default async function MultiCertExamPage({ params }: PageProps) {
  const { slug } = await params;
  return <MultiCertExamView slug={slug} />;
}
