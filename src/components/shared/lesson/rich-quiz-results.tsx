import { BookOpen, CheckCircle2, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { MathText } from "@/components/shared/lesson/math-text";
import { cn } from "@/lib/utils";
import type { QuizResultsLabels, QuizRunnerResult } from "@/components/shared/quiz-runner";

/**
 * MathText-aware quiz results (UX-1): score card, per-pillar breakdown and
 * post-answer review rows whose stems, chosen/correct options and
 * explanations all render through the KaTeX + BiDi engine.
 * Types come from quiz-runner via type-only imports (no runtime cycle).
 */
export function RichQuizResults({ result, labels }: { result: QuizRunnerResult; labels: QuizResultsLabels }) {
  return (
    <div className="space-y-6" aria-live="polite">
      <Card>
        <CardHeader>
          <CardTitle>{labels.yourScore}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <span className="text-4xl font-bold tabular-nums">{result.percentage}%</span>
          <span className="text-sm text-muted-foreground tabular-nums">
            {result.score} / {result.total}
          </span>
          {result.passed ? (
            <Badge className="gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {labels.passed}
            </Badge>
          ) : (
            <Badge variant="outline" className="gap-1 border-destructive/50 bg-destructive/10 text-destructive">
              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
              {labels.failed}
            </Badge>
          )}
        </CardContent>
      </Card>

      {result.breakdown && result.breakdown.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>{labels.pillarPerformance}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {result.breakdown.map((entry) => {
              const pillarLabel = result.pillarLabels?.[entry.pillarIndex] ?? `#${entry.pillarIndex}`;
              return (
                <div key={entry.pillarIndex} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="font-medium">{pillarLabel}</span>
                    <span className="text-muted-foreground tabular-nums">
                      {entry.correct} / {entry.total} — {entry.percentage}%
                    </span>
                  </div>
                  <Progress value={entry.percentage} aria-label={pillarLabel} />
                </div>
              );
            })}
          </CardContent>
        </Card>
      ) : null}

      {result.review && result.review.length > 0 ? (
        <section className="space-y-3" aria-label={labels.reviewTitle}>
          <h2 className="text-xl font-bold">{labels.reviewTitle}</h2>
          {result.review.map((row, rowIndex) => (
            <ReviewCard key={row.questionId ?? `row-${rowIndex}`} row={row} labels={labels} rowIndex={rowIndex} />
          ))}
        </section>
      ) : null}
    </div>
  );
}

type ReviewRow = NonNullable<QuizRunnerResult["review"]>[number];

function ReviewCard({ row, labels, rowIndex }: { row: ReviewRow; labels: QuizResultsLabels; rowIndex: number }) {
  const chosenText =
    row.chosenIndex !== null && row.options && row.options[row.chosenIndex] !== undefined
      ? row.options[row.chosenIndex]
      : null;
  const correctText =
    row.options && row.options[row.correctIndex] !== undefined ? row.options[row.correctIndex] : null;

  return (
    <Card>
      <CardHeader className="flex-row flex-wrap items-start justify-between gap-2 space-y-0">
        <div className="flex items-start gap-2">
          {row.isCorrect ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          ) : (
            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
          )}
          <p className="text-sm font-medium leading-8">
            <MathText>{row.text ?? `سؤال ${rowIndex + 1}`}</MathText>
          </p>
        </div>
        {row.pillarLabel ? <Badge variant="outline">{row.pillarLabel}</Badge> : null}
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-lg border border-border p-3">
            <p className="text-xs text-muted-foreground">{labels.yourAnswer}</p>
            <p className={cn("mt-1 font-medium leading-6", row.isCorrect ? "text-primary" : "text-destructive")}>
              {chosenText !== null ? <MathText>{chosenText}</MathText> : labels.noAnswer}
            </p>
          </div>
          <div className="rounded-lg border border-border p-3">
            <p className="text-xs text-muted-foreground">{labels.correctAnswer}</p>
            <p className="mt-1 font-medium leading-6">
              {correctText !== null ? <MathText>{correctText}</MathText> : "—"}
            </p>
          </div>
        </div>
        {row.explanation ? (
          <div className="rounded-lg bg-muted p-3">
            <p className="text-xs font-semibold text-muted-foreground">{labels.explanation}</p>
            <p className="mt-1 leading-8">
              <MathText>{row.explanation}</MathText>
            </p>
          </div>
        ) : null}
        {row.reference ? (
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <MathText>{row.reference}</MathText>
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
