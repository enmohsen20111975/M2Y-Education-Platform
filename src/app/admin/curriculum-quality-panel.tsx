"use client";

import { Badge } from "@/components/ui/badge";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { CONTENT_STUDIO_COPY } from "./content-studio-copy";
import type { CurriculumQualitySnapshot } from "./curriculum-quality-data";

/**
 * S3-DRAGON "المنهج المصري والجودة / Curriculum & Quality" panel for /admin.
 * Strictly read-only: displays the active Egyptian curriculum version
 * (2025/2026 from src/lib/curriculum-version.ts), its changelog, status
 * counts and the live certification pack quality counts. The data snapshot
 * is computed server-side (see curriculum-quality-data.ts) and injected via
 * props — this component performs zero writes and has zero DB access.
 */
export interface CurriculumQualityPanelProps {
  snapshot: CurriculumQualitySnapshot;
}

export function CurriculumQualityPanel({ snapshot }: CurriculumQualityPanelProps) {
  const { locale } = useLocale();
  const copy = CONTENT_STUDIO_COPY[locale];
  const ar = locale === "ar";

  return (
    <div className="space-y-5">
      <section className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="default" className="text-sm">
            {copy.curriculumYearLabel}: {snapshot.academicYear}
          </Badge>
          <Badge variant="outline">
            {copy.curriculumLastVerified}: {snapshot.lastVerifiedAt}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          {copy.curriculumAuthority}: {ar ? snapshot.authority.ar : snapshot.authority.en}
        </p>
        <p className="text-sm text-muted-foreground">
          {copy.curriculumVerifiedBy}: {ar ? snapshot.verifiedBy.ar : snapshot.verifiedBy.en}
        </p>
        <p className="text-xs leading-5 text-muted-foreground">
          {copy.curriculumMaintenance}: {ar ? snapshot.maintenanceNote.ar : snapshot.maintenanceNote.en}
        </p>
      </section>

      <div className="border-t border-border" role="separator" />

      <section className="space-y-2">
        <h3 className="text-sm font-semibold">{copy.curriculumStatusCounts}</h3>
        <div className="flex flex-wrap gap-2 text-xs">
          <Badge variant="outline">
            {copy.curriculumUpdated}: {snapshot.statusCounts.updated}
          </Badge>
          <Badge variant="outline">
            {copy.curriculumStreamlined}: {snapshot.statusCounts.streamlined}
          </Badge>
          <Badge variant="outline">
            {copy.curriculumTotalOverrides}: {snapshot.statusCounts.totalOverrides}
          </Badge>
        </div>
      </section>

      <section className="space-y-2">
        <h3 className="text-sm font-semibold">{copy.curriculumChangelog}</h3>
        <ul className="space-y-2">
          {snapshot.changelog.map((entry) => (
            <li key={entry.date} className="rounded-md border border-border p-3 text-sm">
              <p className="font-medium">
                <span dir="ltr" className="text-xs text-muted-foreground">
                  {entry.date}
                </span>{" "}
                — {ar ? entry.title.ar : entry.title.en}
              </p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {ar ? entry.detail.ar : entry.detail.en}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-2">
        <h3 className="text-sm font-semibold">{copy.curriculumPacksTitle}</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th className="px-2 py-1.5 text-start">#</th>
                <th className="px-2 py-1.5 text-start">{copy.curriculumPackColumn}</th>
                <th className="px-2 py-1.5 text-start">{copy.curriculumModules}</th>
                <th className="px-2 py-1.5 text-start">{copy.curriculumLessons}</th>
                <th className="px-2 py-1.5 text-start">{copy.curriculumWorked}</th>
                <th className="px-2 py-1.5 text-start">{copy.curriculumExamTips}</th>
                <th className="px-2 py-1.5 text-start">{copy.curriculumGlossary}</th>
              </tr>
            </thead>
            <tbody>
              {snapshot.packs.map((pack, index) => (
                <tr key={pack.slug} className="border-b border-border/60">
                  <td className="px-2 py-1.5 text-muted-foreground">{index + 1}</td>
                  <td className="px-2 py-1.5 font-medium">{ar ? pack.titleAr : pack.titleEn}</td>
                  <td className="px-2 py-1.5 tabular-nums">{pack.modules}</td>
                  <td className="px-2 py-1.5 tabular-nums">{pack.lessons}</td>
                  <td className="px-2 py-1.5 tabular-nums">{pack.workedExamples}</td>
                  <td className="px-2 py-1.5 tabular-nums">{pack.examTips}</td>
                  <td className="px-2 py-1.5 tabular-nums">{pack.glossaryTerms}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs leading-5 text-muted-foreground">{copy.curriculumReadonlyNote}</p>
      </section>
    </div>
  );
}
