"use client";

import * as React from "react";
import { Bookmark, ChevronLeft, ChevronRight, Timer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RichQuestionCard } from "@/components/shared/lesson/rich-question-card";
import { useLocale } from "@/components/shared/shell/locale-provider";
import type { ExamPaper } from "@/domains/school/exams/exams-engine";
import { EXAMS_LABELS } from "@/domains/school/exams/exams-labels";
import { cn } from "@/lib/utils";

export type ExamAnswers = Record<string, number>;

export interface ExamRunnerProps {
  paper: ExamPaper;
  /** Remaining seconds (owned by the parent so results stay consistent). */
  remainingSeconds: number;
  answers: ExamAnswers;
  flags: ReadonlySet<string>;
  onAnswer: (questionId: string, optionIndex: number) => void;
  onToggleFlag: (questionId: string) => void;
  onSubmit: () => void;
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/**
 * Live exam runner: countdown, navigator palette (answered / flagged /
 * unanswered), MathText question card and submission controls. Grading is
 * owned by the engine — this component never computes scores.
 */
export function ExamRunner({
  paper,
  remainingSeconds,
  answers,
  flags,
  onAnswer,
  onToggleFlag,
  onSubmit,
}: ExamRunnerProps) {
  const { locale } = useLocale();
  const t = EXAMS_LABELS[locale];
  const [current, setCurrent] = React.useState(0);
  const total = paper.questions.length;
  const question = paper.questions[Math.min(current, total - 1)];

  const answeredCount = Object.keys(answers).length;
  const flaggedCount = flags.size;
  const isFlagged = question ? flags.has(question.id) : false;
  const isLast = current >= total - 1;

  if (!question) return null;

  const paletteStatus = (index: number) => {
    const candidate = paper.questions[index];
    if (!candidate) return "unanswered";
    if (flags.has(candidate.id)) return "flagged";
    if (Object.prototype.hasOwnProperty.call(answers, candidate.id)) return "answered";
    return "unanswered";
  };

  return (
    <div className="space-y-4" aria-label={t.badge}>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="gap-1">
            <Timer className="h-3.5 w-3.5" aria-hidden="true" />
            <span dir="ltr" className="font-mono" aria-label={t.timerAria}>
              {formatClock(remainingSeconds)}
            </span>
          </Badge>
          <Badge variant="outline">
            {t.answered}: {answeredCount}/{total}
          </Badge>
          <Badge variant="outline">
            {t.flagged}: {flaggedCount}
          </Badge>
        </div>
        <Button variant="destructive" size="sm" onClick={onSubmit}>
          {t.submitExam}
        </Button>
      </div>

      <nav aria-label={t.navigatorAria} className="flex flex-wrap gap-1.5 rounded-xl border bg-muted/40 p-3">
        {paper.questions.map((candidate, index) => {
          const status = paletteStatus(index);
          return (
            <button
              key={candidate.id}
              type="button"
              onClick={() => setCurrent(index)}
              aria-label={`${t.questionOf} ${index + 1} — ${t[status]}`}
              aria-current={index === current}
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-md border text-sm font-semibold transition-colors",
                index === current && "ring-2 ring-primary ring-offset-1",
                status === "answered" && "border-emerald-300 bg-emerald-100 text-emerald-900",
                status === "flagged" && "border-amber-300 bg-amber-100 text-amber-900",
                status === "unanswered" && "bg-background text-muted-foreground",
              )}
            >
              {index + 1}
            </button>
          );
        })}
      </nav>

      {isFlagged ? (
        <Badge variant="outline" className="gap-1 border-amber-300 text-amber-800">
          <Bookmark className="h-3 w-3" aria-hidden="true" />
          {t.flagBadge}
        </Badge>
      ) : null}

      <RichQuestionCard
        index={current}
        total={total}
        inputName={`exam-question-${question.id}`}
        text={question.promptAr}
        options={question.optionsAr}
        questionLabel={`${t.questionOf} ${current + 1} ${t.examOf} ${total}`}
        pillarNode={
          <Badge variant="outline">{locale === "ar" ? question.unitTitleAr : question.unitTitleEn}</Badge>
        }
        selected={answers[question.id]}
        onSelect={(optionIndex) => onAnswer(question.id, optionIndex)}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="outline"
          size="sm"
          disabled={current === 0}
          onClick={() => setCurrent((value) => Math.max(0, value - 1))}
        >
          <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          {t.prevQuestion}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          aria-pressed={isFlagged}
          onClick={() => onToggleFlag(question.id)}
          className="gap-1.5"
        >
          <Bookmark className={cn("h-4 w-4", isFlagged && "fill-amber-400 text-amber-500")} aria-hidden="true" />
          {t.flagToggle}
        </Button>
        {isLast ? (
          <Button size="sm" onClick={onSubmit}>
            {t.submitExam}
          </Button>
        ) : (
          <Button size="sm" onClick={() => setCurrent((value) => Math.min(total - 1, value + 1))}>
            {t.nextQuestion}
            <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          </Button>
        )}
      </div>
    </div>
  );
}
