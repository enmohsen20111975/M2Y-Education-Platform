import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSubjectCurriculum, getUnit } from "@/domains/school/core/curriculum-service";
import { isSchoolSubject } from "@/domains/school/core/types";
import { UnitView } from "./unit-view";

interface UnitPageProps {
  params: Promise<{ subject: string; unitSlug: string }>;
}

export async function generateMetadata({ params }: UnitPageProps): Promise<Metadata> {
  const { subject, unitSlug } = await params;
  if (!isSchoolSubject(subject)) {
    return { title: "وحدة غير معروفة | M2Y Education" };
  }
  const unit = getUnit(subject, unitSlug);
  return { title: unit ? `${unit.titleAr} | M2Y Education` : "وحدة غير معروفة | M2Y Education" };
}

/**
 * School unit page (Wave W6 UI). The unit is resolved through the canonical
 * curriculum service (the same source /api/v1/school/subjects/[subject]
 * serves) — unknown subjects or units 404 immediately, no fake fallback.
 */
export default async function SchoolUnitPage({ params }: UnitPageProps) {
  const { subject, unitSlug } = await params;
  if (!isSchoolSubject(subject)) notFound();
  const unit = getUnit(subject, unitSlug);
  if (!unit) notFound();
  const gradeLabelAr = getSubjectCurriculum(subject).gradeLabelAr;
  return <UnitView subject={subject} unit={unit} gradeLabelAr={gradeLabelAr} />;
}
