"use client";

import * as React from "react";
import { AlertTriangle, GitBranch, Lightbulb, Sigma, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MathText } from "@/components/shared/lesson/math-text";
import { CHEATSHEET_SUBJECT_LABELS, type Cheatsheet } from "@/domains/school/cheatsheets/types";
import { cheatsheetsLabels } from "./cheatsheets-labels";

/**
 * Full cheat-sheet card preview (S2-OPERA): the exam-night summary, the KaTeX
 * formula table with SI units, the "which law to use?" decision ladder, the
 * 5 exam traps and the MCQ shortcuts — all formulas flow through the shared
 * KaTeX pipeline, all Latin tokens stay BiDi-isolated. Arabic study content
 * stays Arabic in both locales by design (it is the study layer).
 */

export function CheatsheetPanel({ sheet, locale }: { sheet: Cheatsheet; locale: string }) {
  const labels = cheatsheetsLabels(locale);
  const subjectLabel = CHEATSHEET_SUBJECT_LABELS[sheet.subject];

  return (
    <Card className="overflow-hidden">
      <CardHeader className="space-y-2 border-b border-primary/10 bg-primary/5">
        <CardTitle className="flex flex-wrap items-center gap-2 text-lg">
          <Lightbulb className="h-5 w-5 text-primary" aria-hidden="true" />
          <span dir="auto">{sheet.titleAr}</span>
          <bdi dir="ltr" className="text-sm font-medium text-muted-foreground">{sheet.titleEn}</bdi>
          <Badge variant="secondary">{subjectLabel.ar} / {subjectLabel.en}</Badge>
          <Badge variant="outline">{labels.reviewedBadge}</Badge>
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          <span className="tabular-nums">{sheet.formulas.length}</span> {labels.formulasBadge} •{" "}
          <span className="tabular-nums">{sheet.traps.length}</span> {labels.trapsBadge} •{" "}
          <span className="tabular-nums">{sheet.shortcuts.length}</span> {labels.shortcutsBadge}
        </p>
      </CardHeader>
      <CardContent className="space-y-6 pt-5">
        <section className="rounded-xl border border-amber-500/40 bg-amber-500/5 p-4">
          <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-amber-700">
            <Zap className="h-4 w-4" aria-hidden="true" />
            {labels.summaryTitle}
          </h3>
          <p className="text-sm leading-8 text-foreground">
            <MathText>{sheet.summaryAr}</MathText>
          </p>
        </section>

        <section aria-label={labels.formulasTitle}>
          <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-primary">
            <Sigma className="h-4 w-4" aria-hidden="true" />
            {labels.formulasTitle}
          </h3>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[520px] text-sm">
              <thead className="bg-muted/60 text-xs text-muted-foreground">
                <tr>
                  <th scope="col" className="px-3 py-2 text-start font-semibold">{labels.colFormula}</th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold">{labels.colMeaning}</th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold">{labels.colUnit}</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {sheet.formulas.map((formula) => (
                  <tr key={formula.id} className="bg-card">
                    <td className="px-3 py-2 font-semibold" dir="ltr">
                      <MathText>{`$${formula.latex}$`}</MathText>
                    </td>
                    <td className="px-3 py-2 text-xs leading-5 text-muted-foreground">{formula.meaningAr}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-xs font-semibold text-primary" dir="auto">{formula.unitSi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-label={labels.decisionTitle}>
          <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-primary">
            <GitBranch className="h-4 w-4" aria-hidden="true" />
            {labels.decisionTitle}
          </h3>
          <ol className="space-y-2">
            {sheet.decisionFlow.map((step, index) => (
              <li key={index} className="rounded-lg border bg-muted/30 p-3 text-sm">
                <p className="font-bold leading-6">
                  <span className="me-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-xs tabular-nums">
                    {index + 1}
                  </span>
                  {step.conditionAr}
                  <span className="mx-1.5 text-primary">→</span>
                  <span className="text-primary">{step.useAr}</span>
                </p>
                <p className="mt-1 ps-7 text-xs leading-5 text-muted-foreground">{step.noteAr}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-label={labels.trapsTitle}>
          <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-orange-700">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            {labels.trapsTitle}
          </h3>
          <ul className="space-y-1.5">
            {sheet.traps.map((trap, index) => (
              <li key={index} className="rounded-lg border border-orange-500/30 bg-orange-500/5 p-3 text-sm leading-7">
                {trap.textAr}
              </li>
            ))}
          </ul>
        </section>

        <section aria-label={labels.shortcutsTitle}>
          <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-emerald-700">
            <Zap className="h-4 w-4" aria-hidden="true" />
            {labels.shortcutsTitle}
          </h3>
          <ul className="space-y-1.5">
            {sheet.shortcuts.map((shortcut, index) => (
              <li key={index} className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 text-sm leading-7">
                {shortcut.textAr}
              </li>
            ))}
          </ul>
        </section>
      </CardContent>
    </Card>
  );
}
