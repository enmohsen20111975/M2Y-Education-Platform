"use client";

import { ScrollText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { MultiCertStudyAidsPayload } from "@/app/api/v1/certifications/[slug]/payload-types";
import { PreviewNote } from "./preview-note";

/** Quick-revision cheatsheets: dense bullet cards for last-day review. */
export function CheatsheetsTab({ aids }: { aids: MultiCertStudyAidsPayload }) {
  const sheets = aids.cheatsheets;
  if (sheets.length === 0) {
    return (
      <p className="rounded-xl border border-border bg-muted/40 p-6 text-center text-sm text-muted-foreground">
        لا توجد ملخصات سريعة في هذه الحزمة بعد.
      </p>
    );
  }
  return (
    <div className="space-y-5">
      <PreviewNote usedCount={sheets.length} totalCount={aids.counts.full.cheatsheets} nounAr="ملخص" />
      <div className="grid gap-4 lg:grid-cols-2">
        {sheets.map((sheet) => (
          <Card key={sheet.id} className="h-full">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <ScrollText className="h-4 w-4 text-primary" aria-hidden="true" /> {sheet.titleAr}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc space-y-2 pr-5 text-sm leading-7 text-muted-foreground">
                {sheet.pointsAr.map((point, pointIndex) => (
                  <li key={pointIndex}>{point}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
