"use client";

import * as React from "react";
import { GitCommitVertical } from "lucide-react";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { CurriculumVersionBadge } from "@/components/shared/trust/curriculum-version-badge";
import { EditorialTrustBadge } from "@/components/shared/trust/editorial-trust-badge";
import {
  EGYPTIAN_CURRICULUM_REGISTRY,
  curriculumStatusCounts,
} from "@/lib/curriculum-version";
import { aboutCopyFor } from "./copy";

/**
 * /about curriculum-versioning panel (Wave S2-BRAVE): renders the live
 * Egyptian curriculum registry — academic year, authority, last verified
 * date, change log, and the documented per-unit statuses — straight from
 * src/lib/curriculum-version.ts (zero duplicated facts).
 */
export function AboutCurriculumPanel() {
  const { locale } = useLocale();
  const copy = aboutCopyFor(locale);
  const registry = EGYPTIAN_CURRICULUM_REGISTRY;
  const counts = curriculumStatusCounts();

  return (
    <section
      aria-labelledby="about-versioning"
      className="space-y-4 rounded-2xl border border-border bg-muted/40 p-6 sm:p-8"
    >
      <h2 id="about-versioning" className="text-xl font-bold sm:text-2xl">
        {copy.versioning.title}
      </h2>
      <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
        {copy.versioning.subtitle}
      </p>

      <div className="flex flex-wrap gap-3">
        <CurriculumVersionBadge subject="math" unitSlug="statics-applied" variant="panel" />
        <EditorialTrustBadge variant="panel" />
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="text-sm font-bold text-foreground">{copy.versioning.changelogTitle}</h3>
        <ul className="mt-3 space-y-3">
          {registry.changelog.map((entry) => (
            <li key={entry.date} className="flex gap-3">
              <GitCommitVertical
                className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-foreground">
                  <bdi dir="ltr">{entry.date}</bdi> — {entry.title[locale]}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {entry.detail[locale]}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="text-sm font-bold text-foreground">
          {copy.versioning.overridesTitle}{" "}
          <span className="font-medium text-muted-foreground">
            (<bdi dir="ltr">{counts.updated}</bdi>)
          </span>
        </h3>
        <ul className="mt-3 space-y-3">
          {registry.statusOverrides.map((override) => (
            <li key={`${override.subject}-${override.unitSlug}`} className="text-sm leading-relaxed">
              <p className="font-semibold text-foreground">
                <bdi dir="ltr">{override.unitSlug}</bdi>
                <span className="text-muted-foreground"> — {override.reason[locale]}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground/80">
        {copy.versioning.maintenanceNote}
      </p>
      <p className="text-xs leading-relaxed text-muted-foreground/80">
        {registry.maintenanceNote[locale]}
      </p>
    </section>
  );
}
