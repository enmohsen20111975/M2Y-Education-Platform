"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { QuizRunner, type QuizRunnerQuestion, type QuizRunnerResult } from "@/components/shared/quiz-runner";
import { DataTable } from "@/components/shared/data-table";
import { StatusBanner } from "@/components/shared/status-banner";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { apiErrorMessage, fetchJson, postJson } from "@/lib/http-client";
import { StudyTabsBar, CMRP_STUDY_TABS } from "../../study-tabs-bar";
import type { CmrpExamPayload, CmrpExamSubmitPayload } from "@/domains/certifications/cmrp-exam-service";

/**
 * CMRP practice-exam page: loads the gated exam through the canonical API and
 * renders it via the shared QuizRunner engine. Grading stays server-side; the
 * page only maps the graded response into the runner's results contract.
 */

type LoadState =
  | { kind: "loading" }
  | { kind: "ready"; payload: CmrpExamPayload }
  | { kind: "unauthenticated" }
  | { kind: "forbidden" }
  | { kind: "error"; message: string };

export function ExamView() {
  const { copy } = useLocale();
  const [state, setState] = useState<LoadState>({ kind: "loading" });
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;
    fetchJson<CmrpExamPayload>("/api/v1/certifications/cmrp/exam")
      .then((payload) => {
        if (active) setState({ kind: "ready", payload });
      })
      .catch((caught) => {
        if (!active) return;
        const status =
          caught instanceof Error && "status" in caught ? (caught as { status: number }).status : 0;
        if (status === 401) setState({ kind: "unauthenticated" });
        else if (status === 403) setState({ kind: "forbidden" });
        else setState({ kind: "error", message: apiErrorMessage(caught, copy.common.error) });
      });
    return () => {
      active = false;
    };
  }, [reloadToken, copy.common.error]);

  const handleSubmit = useCallback(async (answers: Record<string, number>): Promise<QuizRunnerResult> => {
    const graded = await postJson<CmrpExamSubmitPayload>("/api/v1/certifications/cmrp/exam", { answers });
    const pillarLabels: Record<number, string> = {};
    for (const row of graded.review) {
      pillarLabels[row.pillarIndex] = row.pillarTitleAr;
    }
    return {
      attemptId: graded.attempt.id,
      score: graded.attempt.score,
      total: graded.attempt.total,
      percentage: graded.attempt.percentage,
      passed: graded.attempt.passed,
      breakdown: graded.breakdown,
      pillarLabels,
      review: graded.review.map((row) => ({
        questionId: row.questionId,
        pillarIndex: row.pillarIndex,
        chosenIndex: row.chosenIndex,
        correctIndex: row.correctIndex,
        isCorrect: row.isCorrect,
        text: row.textAr,
        options: row.options,
        explanation: row.explanationAr,
        pillarLabel: row.pillarTitleAr,
        reference: row.reference,
      })),
    };
  }, []);

  if (state.kind === "loading") {
    return <StatusBanner state="loading" />;
  }
  if (state.kind === "unauthenticated") {
    return (
      <StatusBanner
        state="unauthenticated"
        title={copy.common.requiredLogin}
        message={copy.common.forbiddenHint}
        action={
          <>
            <Button asChild size="sm">
              <Link href="/login">{copy.nav.login}</Link>
            </Button>
            <Button asChild size="sm" variant="secondary">
              <Link href="/register">{copy.nav.register}</Link>
            </Button>
          </>
        }
      />
    );
  }
  if (state.kind === "forbidden") {
    return (
      <StatusBanner
        state="forbidden"
        title={copy.common.forbidden}
        message={copy.common.forbiddenHint}
        action={
          <Button asChild size="sm">
            <Link href="/certifications/cmrp">{copy.cmrp.unlockCta}</Link>
          </Button>
        }
      />
    );
  }
  if (state.kind === "error") {
    return <StatusBanner state="error" message={state.message} />;
  }

  const { payload } = state;
  const questions: QuizRunnerQuestion[] = payload.questions.map((question) => ({
    id: question.id,
    text: question.textAr,
    options: question.options,
    pillarLabel: question.pillarTitleAr,
  }));
  const pillarLabels: Record<number, string> = {};
  for (const question of payload.questions) {
    pillarLabels[question.pillarIndex] = question.pillarTitleAr;
  }

  return (
    <div className="space-y-8">
      <StudyTabsBar tabs={CMRP_STUDY_TABS} />
      <header className="space-y-1">
        <p className="text-sm font-medium text-primary">{copy.cmrp.badge}</p>
        <h1 className="text-2xl font-bold tracking-tight">{payload.exam.titleAr}</h1>
        <p className="text-sm text-muted-foreground">{copy.cmrp.examSubtitle}</p>
      </header>

      <QuizRunner
        key={reloadToken}
        title={payload.exam.titleAr}
        durationMin={payload.exam.durationMin}
        questions={questions}
        submitLabel={copy.cmrp.submitExam}
        timeLabel={copy.cmrp.timeRemaining}
        answeredLabel={copy.cmrp.answered}
        resultsLabels={{
          yourScore: copy.cmrp.yourScore,
          pillarPerformance: copy.cmrp.pillarPerformance,
          correctAnswer: copy.cmrp.correctAnswer,
          yourAnswer: copy.cmrp.yourAnswer,
          noAnswer: copy.cmrp.noAnswer,
          explanation: copy.cmrp.explanation,
          reviewTitle: copy.cmrp.reviewTitle,
          passed: copy.dashboard.passed,
          failed: copy.dashboard.failed,
        }}
        onSubmit={handleSubmit}
        onRetake={() => setReloadToken((token) => token + 1)}
        retakeLabel={copy.cmrp.retakeExam}
        historySlot={
          payload.attempts.length > 0 ? (
            <section aria-label={copy.cmrp.attemptsHistory} className="space-y-3 pt-4">
              <h2 className="text-lg font-semibold">{copy.cmrp.attemptsHistory}</h2>
              <DataTable
                columns={[
                  { key: "percentage", header: copy.dashboard.score, render: (row) => `${row.score} / ${row.total} (${row.percentage}%)` },
                  {
                    key: "passed",
                    header: copy.dashboard.status,
                    render: (row) => (row.passed ? copy.dashboard.passed : copy.dashboard.failed),
                  },
                  {
                    key: "submittedAt",
                    header: copy.dashboard.date,
                    render: (row) => (row.submittedAt ? new Date(row.submittedAt).toLocaleString("ar") : "—"),
                  },
                ]}
                rows={payload.attempts}
                keyOf={(row) => row.id}
              />
            </section>
          ) : null
        }
      />
    </div>
  );
}
