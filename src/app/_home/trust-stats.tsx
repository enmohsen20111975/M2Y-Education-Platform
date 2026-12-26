"use client";

import { cn } from "@/lib/utils";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { homeCopyFor } from "./copy";
import type { PlatformStats } from "./platform-stats";

/**
 * Trust stats (Wave UX-2 + S1-Brave IA): honest, verifiable platform metrics
 * only — no fabricated testimonials or invented user counts. Numeric values
 * are computed on the server (page.tsx) from canonical registries via
 * `computePlatformStats()` and passed in; labels are bilingual.
 */
export function TrustStats({ stats }: { stats: PlatformStats }) {
  const { locale } = useLocale();
  const copy = homeCopyFor(locale);
  const items = [
    { value: stats.certifications, label: copy.stats.certificationsLabel, accent: "text-sector-eng-strong", dot: "bg-sector-eng" },
    { value: stats.calculators, label: copy.stats.calculatorsLabel, accent: "text-sector-eng-strong", dot: "bg-sector-cert" },
    { value: stats.equations, label: copy.stats.equationsLabel, accent: "text-sector-eng-strong", dot: "bg-sector-eng" },
    { value: stats.academyCourses, label: copy.stats.academyCoursesLabel, accent: "text-sector-eng-strong", dot: "bg-sector-cert" },
    { value: stats.simulators, label: copy.stats.simulatorsLabel, accent: "text-sector-school-strong", dot: "bg-sector-school" },
    { value: stats.schoolVideos, label: copy.stats.schoolVideosLabel, accent: "text-sector-school-strong", dot: "bg-sector-school" },
    { value: stats.freeTools, label: copy.stats.freeToolsLabel, accent: "text-sector-free-strong", dot: "bg-sector-free" },
  ];
  return (
    <section aria-label={copy.badge} className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="rounded-xl border border-border bg-card p-5 text-center shadow-xs">
          <p className={cn("text-3xl font-bold", item.accent)}>
            <span className="bidi-ltr">{item.value}</span>
          </p>
          <p className="mt-1.5 flex items-center justify-center gap-1.5 text-xs text-muted-foreground sm:text-sm">
            <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", item.dot)} aria-hidden="true" />
            {item.label}
          </p>
        </div>
      ))}
    </section>
  );
}
