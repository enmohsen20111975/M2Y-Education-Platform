"use client";

import * as React from "react";
import { AlertTriangle, CheckCircle2, Printer, RotateCcw, Settings2, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { MathText } from "@/components/shared/lesson/math-text";
import { useLocale } from "@/components/shared/shell/locale-provider";
import type { ExamGrading, ExamPaper } from "@/domains/school/exams/exams-engine";
import { EXAMS_LABELS } from "@/domains/school/exams/exams-labels";
import { cn } from "@/lib/utils";

export interface ExamResultsProps {
  paper: ExamPaper;
  grading: ExamGrading;
  onRetry: () => void;
  onNewConfig: () => void;
}

/**
 * Exam report (Wave S3-EDGE): score header, per-unit weak-topic analytics
 * (weakest first), step-by-step KaTeX solution review and a print action —
 * everything computed by the deterministic engine, nothing re-derived here.
 */
export function ExamResults({ paper, grading, onRetry, onNewConfig }: ExamResultsProps) {
  const { locale } = useLocale();
  const t = EXAMS_LABELS[locale];

  const resultById = new Map(grading.perQuestion.map((r) => [r.id, r]));

  return (
    <div className="space-y-6 print:space-y-4" aria-label={t.resultsTitle}>
      <Card className="border-primary/30">
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 space-y-0">
          <CardTitle className="text-xl">{t.resultsTitle}</CardTitle>
          <Badge
            variant={grading.passed ? "default" : "outline"}
            className={grading.passed ? "gap-1" : "gap-1 border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300"}
          >
            {grading.passed ? (
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {grading.passed ? t.passedBadge : t.failedBadge}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-end gap-3">
            <span className="text-5xl font-extrabold tracking-tight" dir="ltr">
              {Math.round(grading.scorePct)}%
            </span>
            <span className="pb-1.5 text-sm text-muted-foreground">
              {t.correctLabel}: {grading.correct}/{grading.total} · {t.answeredLabel}: {grading.answered}/{grading.total}
            </span>
          </div>
          <Progress value={grading.scorePct} aria-label={t.scoreLabel} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="space-y-1">
          <CardTitle className="text-lg">{t.weakTopicsTitle}</CardTitle>
          <p className="text-xs text-muted-foreground">{t.weakTopicsHint}</p>
        </CardHeader>
        <CardContent className="space-y-3">
          {grading.unitBreakdown.map((unit) => (
            <div key={unit.unitSlug} className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="font-medium">{locale === "ar" ? unit.unitTitleAr : unit.unitTitleEn}</span>
                <span className="text-muted-foreground" dir="ltr">
                  {unit.correct}/{unit.total} — {t.unitAccuracy} {Math.round(unit.accuracyPct)}%
                </span>
              </div>
              <Progress
                value={unit.accuracyPct}
                aria-label={`${locale === "ar" ? unit.unitTitleAr : unit.unitTitleEn} — ${t.unitAccuracy}`}
                className={cn(
                  unit.accuracyPct < 50 && "[&>div]:bg-destructive",
                  unit.accuracyPct >= 50 && unit.accuracyPct < 80 && "[&>div]:bg-amber-500",
                  unit.accuracyPct >= 80 && "[&>div]:bg-emerald-500",
                )}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t.solutionsTitle}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {paper.questions.map((question, index) => {
            const result = resultById.get(question.id);
            if (!result) return null;
            const chosen = result.chosenIndex;
            return (
              <div key={question.id} className="space-y-3 rounded-xl border p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">
                    {t.questionOf} {index + 1}
                  </Badge>
                  <Badge variant="outline">{locale === "ar" ? question.unitTitleAr : question.unitTitleEn}</Badge>
                  {result.isCorrect ? (
                    <Badge className="gap-1 bg-emerald-600">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      {t.correctAnswer}
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="gap-1 border-rose-300 text-rose-800 dark:border-rose-800 dark:text-rose-300">
                      <XCircle className="h-3 w-3" aria-hidden="true" />
                      {t.yourAnswer}: {chosen === null ? t.unansweredAnswer : <MathText>{question.optionsAr[chosen] ?? ""}</MathText>}
                    </Badge>
                  )}
                </div>
                <p className="text-sm font-medium leading-7">
                  <MathText>{question.promptAr}</MathText>
                </p>
                <p className="text-sm leading-6">
                  <span className="font-semibold">{t.correctAnswer}: </span>
                  <MathText>{question.optionsAr[question.correctIndex] ?? ""}</MathText>
                </p>
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-muted-foreground">{t.stepsLabel}</p>
                  <ol className="list-decimal space-y-1.5 ps-5 text-sm leading-7">
                    {question.explanationStepsAr.map((step, stepIndex) => (
                      <li key={stepIndex}>
                        <MathText>{step}</MathText>
                      </li>
                    ))}
                  </ol>
                </div>
                {question.trickWarningAr ? (
                  <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm leading-6 dark:border-amber-800 dark:bg-amber-950/40">
                    <span className="font-semibold">{t.trapLabel}: </span>
                    <MathText>{question.trickWarningAr}</MathText>
                  </div>
                ) : null}
              </div>
            );
          })}
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-3 print:hidden">
        <Button variant="outline" className="gap-2" onClick={() => window.print()}>
          <Printer className="h-4 w-4" aria-hidden="true" />
          {t.printReport}
        </Button>
        <Button className="gap-2" onClick={onRetry}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          {t.retryExam}
        </Button>
        <Button variant="secondary" className="gap-2" onClick={onNewConfig}>
          <Settings2 className="h-4 w-4" aria-hidden="true" />
          {t.backToConfig}
        </Button>
      </div>
    </div>
  );
}
