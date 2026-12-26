"use client";

import * as React from "react";
import Link from "next/link";
import { BadgeCheck, ShieldCheck } from "lucide-react";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { EGYPTIAN_CURRICULUM_REGISTRY } from "@/lib/curriculum-version";
import { cn } from "@/lib/utils";
import { trustCopyFor } from "./trust-copy";

/**
 * Reusable E-E-A-T editorial trust badge (Wave S2-BRAVE). Shows the human
 * engineering/teaching editorial authorship, the review date, and the two
 * honesty commitments (deterministic results + zero unbacked AI promises).
 * Used across lessons/tools/pages wherever a human accountability layer must
 * be visible. Fully AR/EN via useLocale; dates render ISO-inside-bdi.
 */

export interface EditorialTrustBadgeProps {
  /** ISO review date; defaults to the curriculum registry verification date. */
  reviewedAt?: string;
  /** Rich panel (wrapped chips + description) vs single-line compact chip. */
  variant?: "chip" | "panel";
  className?: string;
}

export function EditorialTrustBadge({
  reviewedAt,
  variant = "chip",
  className,
}: EditorialTrustBadgeProps) {
  const { locale } = useLocale();
  const copy = trustCopyFor(locale);
  const reviewDate = reviewedAt ?? EGYPTIAN_CURRICULUM_REGISTRY.lastVerifiedAt;

  return (
    <aside
      aria-label={copy.editorialAriaLabel}
      className={cn(
        "inline-flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-xl border border-primary/25 bg-primary/5 text-xs leading-relaxed",
        variant === "panel" ? "p-3.5" : "px-3 py-1.5",
        className,
      )}
    >
      <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
        <BadgeCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        {copy.editorialBoard}
      </span>
      <span className="text-muted-foreground">
        {copy.reviewedLabel}: <bdi dir="ltr">{reviewDate}</bdi>
      </span>
      {variant === "panel" ? (
        <>
          <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2 py-0.5 font-medium text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-sector-eng" aria-hidden="true" />
            {copy.deterministicChip}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2 py-0.5 font-medium text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-sector-eng" aria-hidden="true" />
            {copy.honestAiChip}
          </span>
        </>
      ) : null}
      <Link
        href="/about"
        className="font-medium text-primary underline-offset-4 hover:underline"
      >
        {copy.methodologyLink}
      </Link>
    </aside>
  );
}
