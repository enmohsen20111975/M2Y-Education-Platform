"use client";

import * as React from "react";
import Link from "next/link";
import { BookCheck } from "lucide-react";
import { useLocale } from "@/components/shared/shell/locale-provider";
import {
  EGYPTIAN_CURRICULUM_REGISTRY,
  curriculumLessonStatus,
  curriculumStatusLabel,
  curriculumUnitStatus,
  type CurriculumEntryStatus,
  type SchoolSubjectKey,
} from "@/lib/curriculum-version";
import { cn } from "@/lib/utils";
import { trustCopyFor } from "./trust-copy";

/**
 * Reusable E-E-A-T curriculum-version badge (Wave S2-BRAVE). Shows WHICH
 * Egyptian ministry syllabus year a unit/lesson belongs to, its versioning
 * status, and the last editorial verification date — so students and Google
 * both see the human editorial layer behind every school page. Fully
 * AR/EN via useLocale; dates render ISO-inside-bdi (zero hydration drift).
 */

const STATUS_CHIP: Record<CurriculumEntryStatus, string> = {
  active: "border-border bg-muted text-muted-foreground",
  updated: "border-sector-eng-border bg-sector-eng-soft text-sector-eng-strong",
  streamlined: "border-amber-300 bg-amber-50 text-amber-800",
};

export interface CurriculumVersionBadgeProps {
  subject: SchoolSubjectKey;
  unitSlug: string;
  lessonSlug?: string;
  variant?: "chip" | "panel";
  className?: string;
}

export function CurriculumVersionBadge({
  subject,
  unitSlug,
  lessonSlug,
  variant = "chip",
  className,
}: CurriculumVersionBadgeProps) {
  const { locale } = useLocale();
  const copy = trustCopyFor(locale);
  const status = lessonSlug
    ? curriculumLessonStatus(subject, unitSlug, lessonSlug)
    : curriculumUnitStatus(subject, unitSlug);
  const statusLabel = curriculumStatusLabel(status, locale);

  return (
    <aside
      aria-label={copy.curriculumAriaLabel}
      className={cn(
        "inline-flex flex-wrap items-center gap-x-2.5 gap-y-1.5 rounded-xl border border-border bg-card/80 text-xs leading-relaxed",
        variant === "panel" ? "p-3.5" : "px-3 py-1.5",
        className,
      )}
    >
      <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
        <BookCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        {copy.curriculumAuthorityLabel}
      </span>
      <span className="text-muted-foreground">
        {copy.academicYearLabel}: <bdi dir="ltr">{EGYPTIAN_CURRICULUM_REGISTRY.academicYear}</bdi>
      </span>
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium",
          STATUS_CHIP[status],
        )}
      >
        <span className="sr-only">{copy.statusLabel}: </span>
        {statusLabel}
      </span>
      <span className="text-muted-foreground">
        {copy.verifiedLabel}: <bdi dir="ltr">{EGYPTIAN_CURRICULUM_REGISTRY.lastVerifiedAt}</bdi>
      </span>
      <Link
        href="/about"
        className="font-medium text-primary underline-offset-4 hover:underline"
      >
        {copy.methodologyLink}
      </Link>
    </aside>
  );
}
