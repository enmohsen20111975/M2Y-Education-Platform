"use client";

import * as React from "react";
import type { PillarBreakdownEntry, QuizReviewRow } from "@/lib/quiz-helpers";
import { StatusBanner } from "@/components/shared/status-banner";
import { Button } from "@/components/ui/button";
import { MathText } from "@/components/shared/lesson/math-text";
import { RichQuestionCard } from "@/components/shared/lesson/rich-question-card";
import { QuestionNavigator } from "@/components/shared/quiz/question-navigator";
import { RichQuizResults } from "@/components/shared/lesson/rich-quiz-results";
import { QuizTimer } from "@/components/shared/quiz/quiz-timer";
import { useLocale } from "@/components/shared/shell/locale-provider";

export interface QuizRunnerQuestion {
  id: string;
  text: string;
  options: string[];
  pillarLabel?: string;
}

export interface QuizRunnerResult {
  attemptId?: string;
  score: number;
  total: number;
  percentage: number;
  passed: boolean;
  breakdown?: PillarBreakdownEntry[];
  /** DB-graded review rows, optionally enriched with display fields. */
  review?: Array<QuizReviewRow & { reference?: string | null }>;
  /** pillarIndex -> display label. */
  pillarLabels?: Record<number, string>;
}

export interface QuizResultsLabels {
  yourScore: string;
  pillarPerformance: string;
  correctAnswer: string;
  yourAnswer: string;
  noAnswer: string;
  explanation: string;
  reviewTitle: string;
  passed: string;
  failed: string;
}

export interface QuizRunnerProps {
  title: string;
  description?: string;
  durationMin?: number | null;
  questions: QuizRunnerQuestion[];
  submitLabel: string;
  timeLabel: string;
  answeredLabel: string;
  onSubmit: (answers: Record<string, number>) => Promise<QuizRunnerResult>;
  onRetake?: () => void;
  retakeLabel?: string;
  resultsLabels: QuizResultsLabels;
  historySlot?: React.ReactNode;
}

const GENERIC_SUBMIT_ERROR = "تعذر تسليم الامتحان، حاول مرة أخرى.";

export function QuizRunner({
  title,
  description,
  durationMin,
  questions,
  submitLabel,
  timeLabel,
  answeredLabel,
  onSubmit,
  onRetake,
  retakeLabel = "إعادة المحاولة",
  resultsLabels,
  historySlot,
}: QuizRunnerProps) {
  const { copy } = useLocale();
  const [mode, setMode] = React.useState<"running" | "results">("running");
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [answers, setAnswers] = React.useState<Record<string, number>>({});
  const [result, setResult] = React.useState<QuizRunnerResult | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = React.useState<number | null>(
    durationMin ? durationMin * 60 : null,
  );
  const autoSubmittedRef = React.useRef(false);

  // Countdown tick: one self-cleaning timeout per second while running.
  React.useEffect(() => {
    if (secondsLeft === null || mode !== "running" || secondsLeft <= 0) return;
    const timer = window.setTimeout(() => {
      setSecondsLeft((current) => (current === null ? null : Math.max(current - 1, 0)));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft, mode]);

  const performSubmit = React.useCallback(
    async (options?: { force?: boolean }) => {
      const total = questions.length;
      const unansweredCount = total - Object.keys(answers).length;
      if (!options?.force && unansweredCount > 0) {
        const confirmed = window.confirm(
          `لديك ${unansweredCount} من أصل ${total} سؤال بدون إجابة. هل تريد التسليم الآن؟`,
        );
        if (!confirmed) return;
      }
      setSubmitting(true);
      setError(null);
      try {
        const submitted = await onSubmit(answers);
        setResult(submitted);
        setMode("results");
      } catch (cause) {
        setError(cause instanceof Error && cause.message ? cause.message : GENERIC_SUBMIT_ERROR);
        // Stay in running mode; answers are kept for correction/resubmission.
      } finally {
        setSubmitting(false);
      }
    },
    [answers, onSubmit, questions.length],
  );

  // Timer-driven auto-submit: fires exactly once when the countdown reaches zero.
  React.useEffect(() => {
    if (secondsLeft !== 0 || mode !== "running" || autoSubmittedRef.current) return;
    autoSubmittedRef.current = true;
    void performSubmit({ force: true });
  }, [secondsLeft, mode, performSubmit]);

  function resetToRunning() {
    autoSubmittedRef.current = false;
    setAnswers({});
    setCurrentIndex(0);
    setResult(null);
    setError(null);
    setSubmitting(false);
    setSecondsLeft(durationMin ? durationMin * 60 : null);
    setMode("running");
  }

  function handleRetake() {
    resetToRunning();
    onRetake?.();
  }

  if (mode === "results" && result) {
    return (
      <section className="space-y-6">
        <RichQuizResults result={result} labels={resultsLabels} />
        {onRetake ? (
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" onClick={handleRetake}>
              {retakeLabel}
            </Button>
          </div>
        ) : null}
        {historySlot}
      </section>
    );
  }

  const answeredIndexes = questions
    .map((question, index) => (answers[question.id] !== undefined ? index : -1))
    .filter((index) => index >= 0);
  const currentQuestion = questions[currentIndex];
  const atLast = currentIndex >= questions.length - 1;

  return (
    <section className="space-y-6">
      <header className="space-y-3">
        <h1 className="text-2xl font-bold sm:text-3xl">
          <MathText>{title}</MathText>
        </h1>
        {description ? (
          <p className="text-sm text-muted-foreground">
            <MathText>{description}</MathText>
          </p>
        ) : null}
        {secondsLeft !== null ? (
          <div className="flex flex-wrap items-center gap-3">
            <QuizTimer secondsLeft={secondsLeft} label={timeLabel} />
          </div>
        ) : null}
      </header>

      {error ? <StatusBanner state="error" message={error} /> : null}

      <QuestionNavigator
        total={questions.length}
        current={currentIndex}
        answeredIndexes={answeredIndexes}
        onJump={setCurrentIndex}
        answeredLabel={answeredLabel}
      />

      {currentQuestion ? (
        <RichQuestionCard
          index={currentIndex}
          total={questions.length}
          inputName={`question-${currentQuestion.id}`}
          text={currentQuestion.text}
          options={currentQuestion.options}
          pillarLabel={currentQuestion.pillarLabel}
          selected={answers[currentQuestion.id]}
          onSelect={(optionIndex) =>
            setAnswers((current) => ({ ...current, [currentQuestion.id]: optionIndex }))
          }
          questionLabel={`${copy.common.question} ${currentIndex + 1} / ${questions.length}`}
        />
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => setCurrentIndex((index) => Math.max(index - 1, 0))}
          disabled={currentIndex === 0}
        >
          {copy.actions.previous}
        </Button>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setCurrentIndex((index) => Math.min(index + 1, questions.length - 1))}
            disabled={atLast}
          >
            {copy.actions.next}
          </Button>
          <Button type="button" onClick={() => void performSubmit()} disabled={submitting}>
            {submitLabel}
          </Button>
        </div>
      </div>
    </section>
  );
}
