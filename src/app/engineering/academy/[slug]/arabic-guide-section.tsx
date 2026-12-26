"use client";

import * as React from "react";
import { AlertTriangle, BookOpenCheck, Lightbulb, Sigma, Target, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MathFormula, MathText } from "@/components/shared/lesson/math-text";
import { ARABIC_GUIDE_BADGE, type ArabicGuide } from "@/domains/engineering/academy/arabic-guides";
import { academyLabels } from "../academy-labels";

/**
 * The deep Arabic pedagogical layer of one academy course (S1-OPERA wave):
 * overview, learning objectives, core concepts with <bdi>-isolated English
 * terms, governing KaTeX equations with Arabic variable definitions, and
 * industrial-application/exam-pitfall notes. All math flows through the
 * canonical KaTeX pipeline (MathFormula/MathText) — raw LaTeX never shows.
 * Locale only switches the section chrome; the guide itself is the Arabic
 * study layer and stays Arabic in both locales by design.
 */

export function ArabicGuideSection({ guide, locale }: { guide: ArabicGuide; locale: string }) {
  const labels = academyLabels(locale);

  return (
    <Card className="border-primary/25">
      <CardHeader className="space-y-2 border-b border-primary/10 bg-primary/5">
        <CardTitle className="flex flex-wrap items-center gap-2 text-lg">
          <BookOpenCheck className="h-5 w-5 text-primary" aria-hidden="true" />
          {labels.guideSectionTitle}
          <Badge variant="secondary">{ARABIC_GUIDE_BADGE.ar}</Badge>
        </CardTitle>
        <p className="text-xs text-muted-foreground" dir="ltr">
          {ARABIC_GUIDE_BADGE.en}
        </p>
      </CardHeader>
      <CardContent className="space-y-6 pt-5">
        <section className="space-y-2" aria-label={labels.guideOverviewTitle}>
          <h3 className="flex items-center gap-2 text-sm font-bold text-primary">
            <Lightbulb className="h-4 w-4" aria-hidden="true" />
            {labels.guideOverviewTitle}
          </h3>
          <p className="text-sm leading-8 text-foreground">
            <MathText>{guide.overviewAr}</MathText>
          </p>
        </section>

        <section className="space-y-2" aria-label={labels.guideObjectivesTitle}>
          <h3 className="flex items-center gap-2 text-sm font-bold text-primary">
            <Target className="h-4 w-4" aria-hidden="true" />
            {labels.guideObjectivesTitle}
          </h3>
          <ol className="space-y-2 ps-1">
            {guide.objectivesAr.map((objective, index) => (
              <li key={index} className="flex gap-2 text-sm leading-7 text-foreground">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold tabular-nums">
                  {index + 1}
                </span>
                <span>
                  <MathText>{objective}</MathText>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="space-y-3" aria-label={labels.guideConceptsTitle}>
          <h3 className="flex items-center gap-2 text-sm font-bold text-primary">
            <Lightbulb className="h-4 w-4" aria-hidden="true" />
            {labels.guideConceptsTitle}
          </h3>
          <ul className="grid gap-3 md:grid-cols-2">
            {guide.keyConceptsAr.map((concept, index) => (
              <li key={index} className="space-y-1.5 rounded-lg border bg-muted/30 p-3.5">
                <p className="text-sm font-bold leading-6">
                  {concept.conceptAr}
                  <bdi dir="ltr" className="ms-2 rounded bg-primary/10 px-1.5 py-0.5 font-mono text-xs text-primary">
                    {concept.termEn}
                  </bdi>
                </p>
                <p className="text-xs leading-6 text-muted-foreground">
                  <MathText>{concept.intuitionAr}</MathText>
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-3" aria-label={labels.guideEquationsTitle}>
          <h3 className="flex items-center gap-2 text-sm font-bold text-primary">
            <Sigma className="h-4 w-4" aria-hidden="true" />
            {labels.guideEquationsTitle}
          </h3>
          {guide.equations.map((equation, index) => (
            <div key={index} className="space-y-2 rounded-lg border p-3.5">
              <p className="text-sm font-bold">
                <MathText>{equation.titleAr}</MathText>
              </p>
              <MathFormula latex={equation.latex} className="rounded-lg bg-muted/60 px-3 py-3" />
              <p className="text-xs leading-6 text-muted-foreground">
                <MathText>{equation.definitionAr}</MathText>
              </p>
              <div className="overflow-hidden rounded-lg border">
                <table className="w-full text-xs">
                  <thead className="bg-muted/60">
                    <tr>
                      <th scope="col" className="px-3 py-1.5 text-start font-semibold">{labels.guideVariablesSymbol}</th>
                      <th scope="col" className="px-3 py-1.5 text-start font-semibold">{labels.guideVariablesMeaning}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {equation.variables.map((variable, variableIndex) => (
                      <tr key={variableIndex}>
                        <td className="px-3 py-1.5 font-mono text-primary" dir="ltr">
                          <MathText>{variable.symbol}</MathText>
                        </td>
                        <td className="px-3 py-1.5 leading-5">{variable.defAr}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </section>

        <section className="space-y-2" aria-label={labels.guideNotesTitle}>
          <h3 className="flex items-center gap-2 text-sm font-bold text-primary">
            <Wrench className="h-4 w-4" aria-hidden="true" />
            {labels.guideNotesTitle}
          </h3>
          <ul className="space-y-2">
            {guide.practicalNotesAr.map((note, index) => (
              <li
                key={index}
                className={`flex gap-2.5 rounded-lg border p-3 text-sm leading-7 ${
                  note.kind === "application" ? "border-emerald-500/40 bg-emerald-500/5" : "border-amber-500/40 bg-amber-500/5"
                }`}
              >
                {note.kind === "application" ? (
                  <Wrench className="mt-1 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="mt-1 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                )}
                <span>
                  <span className="me-1.5 font-bold">
                    {note.kind === "application" ? labels.noteApplication : labels.notePitfall}:
                  </span>
                  <MathText>{note.textAr}</MathText>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </CardContent>
    </Card>
  );
}
