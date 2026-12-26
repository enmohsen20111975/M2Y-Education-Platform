"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MathFormula, MathText } from "@/components/shared/lesson/math-text";
import type { Locale } from "@/lib/i18n";
import { isCasRunFailure, type CasOperationMeta, type CasRunOutcome } from "@/domains/school/cas/cas-types";
import type { CasChromeLabels } from "@/domains/school/cas/cas-labels";

/**
 * Result panel of the CAS workbench (Wave S3-EDGE): renders the engine
 * outcome — input as understood, KaTeX result, plain form and the human
 * "what was applied" explanation — or the graceful failure alert.
 */
export function CasResultPanel({
  outcome,
  meta,
  t,
  locale,
}: {
  outcome: CasRunOutcome;
  meta: CasOperationMeta;
  t: CasChromeLabels;
  locale: Locale;
}) {
  if (isCasRunFailure(outcome)) {
    return (
      <Alert variant="destructive" aria-live="assertive">
        <AlertTitle>{t.errorTitle}</AlertTitle>
        <AlertDescription>{locale === "ar" ? outcome.messageAr : outcome.messageEn}</AlertDescription>
      </Alert>
    );
  }

  return (
    <Card aria-live="polite">
      <CardHeader>
        <CardTitle className="text-lg">{t.resultTitle}</CardTitle>
        <Badge variant="outline" className="w-fit">
          {locale === "ar" ? meta.labelAr : meta.labelEn}
          {outcome.variable ? (
            <span>
              {" · "}
              {t.solvedFor} <bdi dir="ltr">{outcome.variable}</bdi>
            </span>
          ) : null}
          {outcome.order === 2 ? ` · ${t.solvedOrder2}` : outcome.order === 1 ? ` · ${t.solvedOrder1}` : ""}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <section className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">{t.resultInput}</p>
          <MathFormula latex={outcome.inputLatex} />
        </section>
        <section className="space-y-1 rounded-lg bg-primary/5 p-3">
          <p className="text-xs font-medium text-muted-foreground">{t.resultOutput}</p>
          <MathFormula latex={outcome.resultLatex} className="text-lg" />
        </section>
        <section className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">{t.resultPlain}</p>
          <p className="break-all rounded-md border bg-muted/30 px-3 py-2 font-mono text-sm" dir="ltr">
            {outcome.resultText}
          </p>
        </section>
        <section className="space-y-1 border-t pt-3">
          <p className="text-sm font-semibold">{t.whatHappened}</p>
          <p className="text-sm leading-7 text-muted-foreground">
            <MathText>{locale === "ar" ? outcome.explanationAr : outcome.explanationEn}</MathText>
          </p>
        </section>
        <p className="text-xs text-muted-foreground">{t.copyHint}</p>
      </CardContent>
    </Card>
  );
}
