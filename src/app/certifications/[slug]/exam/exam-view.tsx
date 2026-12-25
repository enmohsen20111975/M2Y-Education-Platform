"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { QuizRunner, type QuizRunnerQuestion, type QuizRunnerResult } from "@/components/shared/quiz-runner";
import { StatusBanner } from "@/components/shared/status-banner";
import { apiErrorMessage, fetchJson, postJson } from "@/lib/http-client";
import type {
  MultiCertExamGetPayload,
  MultiCertExamSubmitPayload,
} from "@/app/api/v1/certifications/[slug]/payload-types";
import { UpgradeCard } from "../upgrade-card";

/**
 * Multi-certification practice exam: loads the gated bank through the canonical
 * API (guests receive the documented free-preview subset; entitled users the
 * full bank) and renders it via the shared QuizRunner. Grading stays server-
 * side; this view only maps the graded response into the runner's contract.
 */

type LoadState =
  | { kind: "loading" }
  | { kind: "ready"; payload: MultiCertExamGetPayload }
  | { kind: "missing" }
  | { kind: "error"; message: string };

const ARABIC_LABELS = {
  yourScore: "نتيجتك",
  pillarPerformance: "الأداء حسب الوحدات",
  correctAnswer: "الإجابة الصحيحة",
  yourAnswer: "إجابتك",
  noAnswer: "بدون إجابة",
  explanation: "الشرح",
  reviewTitle: "مراجعة الأسئلة",
  passed: "ناجح",
  failed: "لم تجتز",
};

export function MultiCertExamView({ slug }: { slug: string }) {
  const [state, setState] = useState<LoadState>({ kind: "loading" });
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;
    fetchJson<MultiCertExamGetPayload>(`/api/v1/certifications/${slug}/exam`)
      .then((payload) => {
        if (active) setState({ kind: "ready", payload });
      })
      .catch((caught) => {
        if (!active) return;
        const status =
          caught instanceof Error && "status" in caught ? (caught as { status: number }).status : 0;
        if (status === 404) setState({ kind: "missing" });
        else setState({ kind: "error", message: apiErrorMessage(caught, "تعذر تحميل الامتحان.") });
      });
    return () => {
      active = false;
    };
  }, [slug, reloadToken]);

  const handleSubmit = useCallback(
    async (answers: Record<string, number>): Promise<QuizRunnerResult> => {
      const graded = await postJson<MultiCertExamSubmitPayload>(`/api/v1/certifications/${slug}/exam`, {
        answers,
      });
      return {
        score: graded.attempt.score,
        total: graded.attempt.total,
        percentage: graded.attempt.percentage,
        passed: graded.attempt.passed,
        breakdown: graded.breakdown,
        pillarLabels: graded.pillarLabels,
        review: graded.review.map((row) => ({
          questionId: row.questionId,
          pillarIndex: null,
          chosenIndex: row.chosenIndex,
          correctIndex: row.correctIndex,
          isCorrect: row.isCorrect,
          text: row.textAr,
          options: row.options,
          explanation: row.explanationAr,
          pillarLabel: row.moduleLabel,
          reference: row.reference,
        })),
      };
    },
    [slug],
  );

  if (state.kind === "loading") return <StatusBanner state="loading" />;

  if (state.kind === "missing") {
    return (
      <StatusBanner
        state="empty"
        title="لا يوجد بنك امتحان بعد"
        message="حزمة هذه الشهادة قيد الإعداد — سيُفتح امتحان التدريب تلقائياً فور نشر الحزمة."
        action={
          <Button asChild size="sm" variant="secondary">
            <Link href={`/certifications/${slug}`}>لوحة الشهادة</Link>
          </Button>
        }
      />
    );
  }

  if (state.kind === "error") return <StatusBanner state="error" message={state.message} />;

  const { payload } = state;
  const questions: QuizRunnerQuestion[] = payload.questions.map((question) => ({
    id: question.id,
    text: question.textAr,
    options: question.options,
    pillarLabel: question.moduleLabel,
  }));

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <p className="text-sm font-medium text-primary">{payload.certification.code} — امتحان تدريب</p>
        <h1 className="text-2xl font-bold tracking-tight">{payload.certification.titleAr}</h1>
        <p className="text-sm text-muted-foreground">
          بنك تدريب: {payload.exam.bankQuestionsCount} سؤالاً — التصحيح من جانب الخادم مع شرح ومرجع لكل
          سؤال، والنجاح عند {payload.exam.passScore}%.
        </p>
      </header>

      {payload.mode === "preview" ? (
        <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-7 text-amber-800">
          أنت تتدرب الآن على{" "}
          <span className="font-bold">المعاينة المجانية ({payload.exam.servedQuestionsCount} أسئلة)</span> من
          أصل {payload.exam.bankQuestionsCount} — اشتراك CERTIFICATIONS يفتح البنك الكامل.
        </div>
      ) : null}

      <QuizRunner
        key={`${slug}-${reloadToken}`}
        title={`امتحان تدريب ${payload.certification.code}`}
        durationMin={null}
        questions={questions}
        submitLabel="تسليم الامتحان"
        timeLabel="الوقت المتبقي"
        answeredLabel="تمت الإجابة"
        resultsLabels={ARABIC_LABELS}
        onSubmit={handleSubmit}
        onRetake={() => setReloadToken((token) => token + 1)}
        retakeLabel="إعادة المحاولة"
      />

      {payload.mode === "preview" ? (
        <UpgradeCard
          displayPriceAr="حزمة CERTIFICATIONS — اطلب السعر"
          noteAr="البنك الكامل (مع كل الشروح والمراجع وأسئلة المستويات الأعلى) متاح فور تفعيل الاشتراك."
        />
      ) : null}
    </div>
  );
}
