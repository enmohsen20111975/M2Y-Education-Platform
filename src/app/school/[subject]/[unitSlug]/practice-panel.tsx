"use client";

import * as React from "react";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBanner } from "@/components/shared/status-banner";
import { cn } from "@/lib/utils";
import { postJson } from "@/lib/http-client";
import type {
  PracticeGradingResult,
  SchoolSubject,
  SchoolUnit,
} from "@/domains/school/core/types";
import { countAnswered, formatScorePct, initialPracticeAnswers, type PracticeAnswers } from "../../school-ui-helpers";
import { useSchoolLocale } from "@/lib/school-i18n";

/**
 * Server-graded practice (Wave W6 UI): answers are submitted to
 * POST /api/v1/school/subjects/[subject] and the deterministic server-side
 * grading (scores + per-question explanations) is the only truth displayed.
 */
export function PracticePanel({ subject, unit }: { subject: SchoolSubject; unit: SchoolUnit }) {
  const { t } = useSchoolLocale();
  const [answers, setAnswers] = React.useState<PracticeAnswers>(() => initialPracticeAnswers());
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [grading, setGrading] = React.useState<PracticeGradingResult | null>(null);

  const answered = countAnswered(answers);

  function choose(questionId: string, optionIndex: number) {
    if (grading) return;
    setAnswers((current) => ({ ...current, [questionId]: optionIndex }));
  }

  async function handleSubmit() {
    if (answered === 0) {
      setError(t("needOneAnswer"));
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const result = await postJson<PracticeGradingResult>(`/api/v1/school/subjects/${subject}`, {
        unitSlug: unit.slug,
        answers,
      });
      setGrading(result);
    } catch (caught) {
      setGrading(null);
      setError(caught instanceof Error ? caught.message : t("submitFailed"));
    } finally {
      setSubmitting(false);
    }
  }

  function handleRetake() {
    setGrading(null);
    setAnswers(initialPracticeAnswers());
    setError(null);
  }

  if (grading) {
    return (
      <Card className="border-primary/40">
        <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
          <div className="space-y-1.5">
            <CardTitle className="text-base">
              {t("resultTitle")} — {unit.titleAr}
            </CardTitle>
            <CardDescription>
              {t("resultSummary")} {grading.answered} {t("practiceOf")} {grading.total} — {t("resultCorrect")} {grading.correct}.
            </CardDescription>
          </div>
          <Badge
            variant={grading.passed ? "default" : "secondary"}
            className={cn("shrink-0 text-sm", !grading.passed && "border-destructive/40 text-destructive")}
          >
            <bdi dir="ltr">{formatScorePct(grading.scorePct)}</bdi> — {grading.passed ? t("passed") : t("notPassed")}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="space-y-3">
            {grading.perQuestion.map((question, index) => {
              const original = unit.practice.find((entry) => entry.id === question.id);
              return (
                <li key={question.id} className="rounded-lg border border-border p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium leading-7">
                      {index + 1}. {original?.promptAr ?? question.id}
                    </p>
                    {question.isCorrect ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" aria-label={t("correctAria")} />
                    ) : (
                      <XCircle className="h-4 w-4 shrink-0 text-destructive" aria-label={t("wrongAria")} />
                    )}
                  </div>
                  <div className="mt-1 flex flex-wrap gap-3 text-xs text-muted-foreground">
                    <span>
                      {t("chose")} {question.chosenIndex === null ? t("noAnswerGiven") : original?.optionsAr[question.chosenIndex]}
                    </span>
                    <span>
                      {t("correctIs")} {original?.optionsAr[question.correctIndex]}
                    </span>
                  </div>
                  <ol className="mt-2 list-decimal space-y-1 ps-5 text-xs leading-6 text-muted-foreground">
                    {question.explanationStepsAr.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </li>
              );
            })}
          </ul>
          <Button type="button" variant="outline" onClick={handleRetake}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {t("retake")}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{t("practiceTitle")}</CardTitle>
        <CardDescription>
          {t("practiceIntro")} {answered} {t("practiceOf")} {unit.practice.length} — {t("practiceGradedNote")}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {error ? <StatusBanner state="error" message={error} /> : null}
        <ul className="space-y-4">
          {unit.practice.map((question, questionIndex) => (
            <li key={question.id} className="rounded-lg border border-border p-3">
              <p className="text-sm font-medium leading-7">
                {questionIndex + 1}. {question.promptAr}
              </p>
              <div
                className="mt-2 grid gap-2"
                role="radiogroup"
                aria-label={`${t("optionsGroupAria")} ${questionIndex + 1}`}
              >
                {question.optionsAr.map((option, optionIndex) => {
                  const optionId = `${question.id}-${optionIndex}`;
                  const checked = answers[question.id] === optionIndex;
                  return (
                    <label
                      key={option}
                      htmlFor={optionId}
                      className={cn(
                        "flex cursor-pointer items-center gap-2 rounded-md border border-border px-3 py-2 text-sm transition-colors hover:bg-accent",
                        checked && "border-primary bg-primary/5",
                      )}
                    >
                      <input
                        type="radio"
                        id={optionId}
                        name={question.id}
                        value={optionIndex}
                        checked={checked}
                        onChange={() => choose(question.id, optionIndex)}
                        className="h-4 w-4 accent-primary"
                      />
                      <span className="leading-6">{option}</span>
                    </label>
                  );
                })}
              </div>
            </li>
          ))}
        </ul>
        <Button type="button" onClick={() => void handleSubmit()} disabled={submitting || answered === 0}>
          {submitting ? t("submitting") : t("submitGrading")}
        </Button>
        {answered === 0 ? <p className="text-xs text-muted-foreground">{t("chooseOneHint")}</p> : null}
      </CardContent>
    </Card>
  );
}
