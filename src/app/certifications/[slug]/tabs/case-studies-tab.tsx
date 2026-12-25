"use client";

import { Briefcase, KeyRound, ListOrdered, ScrollText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { MultiCertStudyAidsPayload } from "@/app/api/v1/certifications/[slug]/payload-types";
import { PreviewNote } from "./preview-note";

/**
 * Case-study walkthroughs: real-shape scenario → challenge → numbered expert
 * solution steps → the key exam takeaway.
 */
export function CaseStudiesTab({ aids }: { aids: MultiCertStudyAidsPayload }) {
  const studies = aids.caseStudies;
  if (studies.length === 0) {
    return (
      <p className="rounded-xl border border-border bg-muted/40 p-6 text-center text-sm text-muted-foreground">
        لا توجد دراسات حالة في هذه الحزمة بعد.
      </p>
    );
  }
  return (
    <div className="space-y-5">
      <PreviewNote usedCount={studies.length} totalCount={aids.counts.full.caseStudies} nounAr="دراسة حالة" />
      {studies.map((study) => (
        <Card key={study.id}>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Briefcase className="h-4 w-4 text-primary" aria-hidden="true" /> {study.titleAr}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm leading-7">
            <p className="text-muted-foreground">
              <span className="font-bold text-foreground">الموقف: </span>
              {study.scenarioAr}
            </p>
            <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-amber-800">
              <span className="font-bold">التحدي: </span>
              {study.challengeAr}
            </div>
            <div>
              <p className="mb-2 flex items-center gap-1.5 font-bold">
                <ListOrdered className="h-4 w-4 text-primary" aria-hidden="true" /> خطوات الحل الاحترافية
              </p>
              <ol className="list-decimal space-y-2 pr-5 text-muted-foreground">
                {study.solutionStepsAr.map((step, stepIndex) => (
                  <li key={stepIndex}>{step}</li>
                ))}
              </ol>
            </div>
            <div className="flex items-start gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-emerald-800">
              <KeyRound className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                <span className="font-bold">الخلاصة الامتحانية: </span>
                {study.keyTakeawayAr}
              </span>
            </div>
          </CardContent>
        </Card>
      ))}
      <Badge variant="secondary" className="text-xs">
        <ScrollText className="ml-1 h-3 w-3" aria-hidden="true" /> صيغت الدروس والدراسات بأسلوب المدرس
        المحترف — شرح كامل بلا اختصار.
      </Badge>
    </div>
  );
}
