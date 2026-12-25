import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSchoolSubject } from "@/domains/school/core/types";
import { SubjectView } from "./subject-view";
import { SUBJECT_META } from "../school-ui-helpers";

interface SubjectPageProps {
  params: Promise<{ subject: string }>;
}

export async function generateMetadata({ params }: SubjectPageProps): Promise<Metadata> {
  const { subject } = await params;
  if (!isSchoolSubject(subject)) {
    return { title: "مقرر غير معروف | M2Y Education" };
  }
  return { title: `${SUBJECT_META[subject].labelAr} — الثانوية العامة | M2Y Education` };
}

/** Subject page — server-validated subject param (invalid → 404, not fake UI). */
export default async function SubjectPage({ params }: SubjectPageProps) {
  const { subject } = await params;
  if (!isSchoolSubject(subject)) notFound();
  return <SubjectView subject={subject} />;
}
