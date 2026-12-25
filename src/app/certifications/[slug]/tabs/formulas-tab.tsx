"use client";

import { Sigma } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { MultiCertStudyAidsPayload } from "@/app/api/v1/certifications/[slug]/payload-types";
import { PreviewNote } from "./preview-note";

/**
 * Formula reference cards. LaTeX rendering via KaTeX lands with wave UX-1;
 * until then each formula renders verbatim inside an isolated LTR block so
 * Arabic layout never breaks (no fake rendered math, no silent claims).
 */
export function FormulasTab({ aids }: { aids: MultiCertStudyAidsPayload }) {
  const formulas = aids.formulas;
  if (formulas.length === 0) {
    return (
      <p className="rounded-xl border border-border bg-muted/40 p-6 text-center text-sm text-muted-foreground">
        لا توجد معادلات مسجلة في هذه الحزمة بعد.
      </p>
    );
  }
  return (
    <div className="space-y-5">
      <PreviewNote usedCount={formulas.length} totalCount={aids.counts.full.formulas} nounAr="معادلة" />
      <div className="grid gap-4 lg:grid-cols-2">
        {formulas.map((formula) => (
          <Card key={formula.id}>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Sigma className="h-4 w-4 text-primary" aria-hidden="true" /> {formula.titleAr}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <pre
                dir="ltr"
                className="overflow-x-auto rounded-lg border border-border bg-muted/60 px-4 py-3 text-left font-mono text-sm leading-7"
              >
                {formula.latex}
              </pre>
              <ul className="space-y-1.5 text-xs leading-6 text-muted-foreground">
                {formula.variables.map((variable) => (
                  <li key={variable.symbol} className="flex flex-wrap items-baseline gap-1.5">
                    <Badge variant="secondary" className="font-mono" dir="ltr">
                      {variable.symbol}
                    </Badge>
                    <span>{variable.meaning}</span>
                    {variable.unit ? (
                      <span className="text-foreground/70" dir="ltr">
                        [{variable.unit}]
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
              <p className="rounded-lg bg-primary/5 px-3 py-2 text-xs leading-6 text-foreground">
                <span className="font-bold text-primary">متى تُستخدم؟ </span>
                {formula.applicationAr}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
