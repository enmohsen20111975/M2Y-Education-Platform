"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, RotateCcw, TriangleAlert, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MathText } from "@/components/shared/lesson/math-text";
import { cn } from "@/lib/utils";
import type { QuestionBankQuestionRecord } from "@/domains/school/question-bank/types";
import { useQuestionBankLocale } from "./question-bank-i18n";

/**
 * Targeted practice mode (Wave S4-CHROME): one question at a time over the
 * filtered bank, instant deterministic feedback (the bank data carries the
 * canonical correct index — the same payload the school API serves), full
 * step-by-step KaTeX explanation, exam-trap warnings, and a direct link back
 * to the exact lesson page of every question.
 */
export function PracticeMode({ questions }: { questions: QuestionBankQuestionRecord[] }) {
  const { t } = useQuestionBankLocale();
  // The parent remounts this component on every filter change (key prop), so
  // state resets are structural — no setState-in-effect cascades.
  const [index, setIndex] = React.useState(0);
  const [answers, setAnswers] = React.useState<Record<string, number>>({});

  const safeIndex = Math.min(index, Math.max(0, questions.length - 1));
  const question = questions[safeIndex];
  const chosen = question ? answers[question.id] : undefined;
  const revealed = typeof chosen === "number";
  const answeredCount = Object.keys(answers).length;

  function choose(optionIndex: number) {
    if (!question) return;
    setAnswers((current) => ({ ...current, [question.id]: optionIndex }));
  }

  function resetCurrent() {
    if (!question) return;
    setAnswers((current) => {
      const next = { ...current };
      delete next[question.id];
      return next;
    });
  }

  if (!question) {
    return (
      <Card>
        <CardContent className="space-y-2 py-12 text-center">
          <p className="text-lg font-bold">{t("emptyResultsTitle")}</p>
          <p className="text-sm text-muted-foreground">{t("emptyResultsHint")}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <span className="font-bold text-foreground">
          {t("questionCounter")} <bdi dir="ltr">{safeIndex + 1}</bdi> {t("questionOf")} <bdi dir="ltr">{questions.length}</bdi>
        </span>
        <Badge variant="secondary">{answeredCount} {t("answeredWord")}</Badge>
      </div>

      <Card aria-label={t("modePractice")}>
        <CardContent className="space-y-5 p-6">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Badge variant="outline" className="gap-1">
              <BookOpen className="h-3 w-3" aria-hidden="true" />
              {t("unitTag")}: {question.unitTitleAr}
            </Badge>
            {question.lessonTitleAr ? (
              <Badge variant="secondary">{t("lessonTag")}: {question.lessonTitleAr}</Badge>
            ) : null}
            {question.trickWarningAr ? (
              <Badge variant="outline" className="border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300">
                <TriangleAlert className="h-3 w-3" aria-hidden="true" />
                {t("trickBadgeLabel")}
              </Badge>
            ) : null}
          </div>

          <p className="text-lg font-bold leading-9">
            <MathText>{question.promptAr}</MathText>
          </p>

          <div className="grid gap-2" role="radiogroup" aria-label={t("modePractice")}>
            {question.optionsAr.map((option, optionIndex) => {
              const isChosen = chosen === optionIndex;
              const isCorrectOption = optionIndex === question.correctIndex;
              const showState = revealed && (isChosen || isCorrectOption);
              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={isChosen}
                  disabled={revealed}
                  onClick={() => choose(optionIndex)}
                  className={cn(
                    "flex items-center gap-3 rounded-lg border border-border px-4 py-3 text-start text-sm leading-7 transition-colors",
                    !revealed && "cursor-pointer hover:bg-accent",
                    showState && isCorrectOption && "border-emerald-600/50 bg-emerald-600/10",
                    showState && isChosen && !isCorrectOption && "border-rose-600/50 bg-rose-600/10",
                    !showState && isChosen && "border-primary bg-primary/5",
                  )}
                >
                  <span className="flex-1"><MathText>{option}</MathText></span>
                  {showState && isCorrectOption ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" /> : null}
                  {showState && isChosen && !isCorrectOption ? <XCircle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" /> : null}
                </button>
              );
            })}
          </div>

          {revealed ? (
            <div className="space-y-3">
              <p className={cn("flex items-center gap-2 text-sm font-bold", chosen === question.correctIndex ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400")}>
                {chosen === question.correctIndex ? (
                  <><CheckCircle2 className="h-4 w-4" aria-hidden="true" />{t("correctLabel")}</>
                ) : (
                  <><XCircle className="h-4 w-4" aria-hidden="true" />{t("wrongLabel")} — {t("correctAnswerIs")} <MathText>{question.optionsAr[question.correctIndex]}</MathText></>
                )}
              </p>
              <div className="rounded-lg border border-border bg-muted/40 p-4">
                <p className="mb-2 text-xs font-bold text-muted-foreground">{t("explanationTitle")}</p>
                <ol className="list-decimal space-y-1.5 ps-5 text-sm leading-7">
                  {question.explanationStepsAr.map((step) => (
                    <li key={step}><MathText>{step}</MathText></li>
                  ))}
                </ol>
              </div>
              {question.trickWarningAr ? (
                <p className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm leading-7 text-amber-800 dark:text-amber-300">
                  <TriangleAlert className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span><MathText>{question.trickWarningAr}</MathText></span>
                </p>
              ) : null}
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={resetCurrent}>
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  {t("tryAgain")}
                </Button>
                {question.lessonSlug ? (
                  <Button asChild variant="ghost" size="sm" className="gap-1.5 text-primary">
                    <Link href={`/school/${question.subject}/${question.unitSlug}`}>
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      {t("openLesson")}: {question.lessonTitleAr}
                    </Link>
                  </Button>
                ) : null}
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between gap-2">
        <Button type="button" variant="outline" size="sm" disabled={safeIndex === 0} onClick={() => setIndex(safeIndex - 1)}>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          {t("prevQuestion")}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={safeIndex >= questions.length - 1}
          onClick={() => setIndex(safeIndex + 1)}
        >
          {t("nextQuestion")}
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
