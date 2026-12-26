"use client";

import * as React from "react";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { listExtraQuizzes, type ExtraQuiz } from "@/domains/school/media/media-service";

const SUBJECT_LABELS: Record<string, string> = {
  math: "رياضيات",
  physics: "فيزياء",
  chemistry: "كيمياء",
  biology: "أحياء",
  arabic: "لغة عربية",
  science: "علوم",
  general: "عام",
};
const DIFFICULTY_LABELS: Record<string, string> = { easy: "سهل", medium: "متوسط", hard: "صعب" };

interface RunnerState {
  quizId: number;
  answers: Record<number, number>;
  submitted: boolean;
}

/**
 * Quizzes tab (P2-SCHOOL-VIDEOS-AND-GRADES): interactive practice runner
 * over the cleaned extra quizzes — instant grading with explanations.
 */
export function QuizzesTab() {
  const quizzes = React.useMemo(() => listExtraQuizzes(), []);
  const [state, setState] = React.useState<RunnerState | null>(null);
  const activeQuiz = state ? quizzes.find((quiz) => quiz.quizId === state.quizId) ?? null : null;

  const score = React.useMemo(() => {
    if (!state || !activeQuiz) return null;
    let correct = 0;
    for (const question of activeQuiz.questions) {
      if (state.answers[question.questionId] === question.correctIndex) correct += 1;
    }
    return { correct, total: activeQuiz.questions.length };
  }, [state, activeQuiz]);

  const startQuiz = (quiz: ExtraQuiz) => setState({ quizId: quiz.quizId, answers: {}, submitted: false });

  return (
    <div className="space-y-5">
      {!state || !activeQuiz ? (
        <>
          <p className="text-sm leading-7 text-muted-foreground">
            {quizzes.length} اختبارات تدريبية سريعة ({quizzes.reduce((sum, quiz) => sum + quiz.questionCount, 0)} سؤالاً)
            — اختر اختباراً وابدأ؛ التصحيح فوري مع شرح لكل إجابة.
          </p>
          <ul className="grid gap-3 sm:grid-cols-2">
            {quizzes.map((quiz) => (
              <li key={quiz.quizId}>
                <Card role="button" tabIndex={0} className="cursor-pointer transition-colors hover:bg-muted/40"
                  onClick={() => startQuiz(quiz)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") startQuiz(quiz);
                  }}
                >
                  <CardHeader className="space-y-2 p-4">
                    <CardTitle className="text-sm leading-snug" dir="auto">
                      {quiz.title}
                    </CardTitle>
                    <CardDescription className="flex flex-wrap items-center gap-1.5 text-xs">
                      <Badge variant="outline">{SUBJECT_LABELS[quiz.subject] ?? quiz.subject}</Badge>
                      <Badge variant="secondary">{DIFFICULTY_LABELS[quiz.difficulty]}</Badge>
                      <span>{quiz.questionCount} أسئلة</span>
                    </CardDescription>
                  </CardHeader>
                </Card>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-lg" dir="auto">
              {activeQuiz.title}
            </CardTitle>
            <div className="flex items-center gap-2">
              {score ? (
                <Badge variant={score.correct === score.total ? "default" : "outline"} className="text-sm">
                  النتيجة: {score.correct}/{score.total}
                </Badge>
              ) : (
                <Badge variant="outline">أجب عن {activeQuiz.questions.length} أسئلة ثم صحّح</Badge>
              )}
              <Button
                type="button"
                size="sm"
                onClick={() => setState({ ...state!, submitted: true })}
                disabled={state!.submitted}
              >
                صحّح الإجابات
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => setState(null)}>
                رجوع للقائمة
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setState({ quizId: activeQuiz.quizId, answers: {}, submitted: false })}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                إعادة
              </Button>
            </div>
          </div>

          <ol className="space-y-4">
            {activeQuiz.questions.map((question, questionIndex) => {
              const chosen = state!.answers[question.questionId];
              return (
                <li key={question.questionId} className="rounded-lg border p-4">
                  <p className="font-semibold leading-7" dir="auto">
                    {questionIndex + 1}. {question.text}
                  </p>
                  <div className="mt-3 grid gap-2">
                    {question.options.map((option, optionIndex) => {
                      const isChosen = chosen === optionIndex;
                      const isCorrect = optionIndex === question.correctIndex;
                      const highlight = state!.submitted
                        ? isCorrect
                          ? "border-emerald-600 bg-emerald-500/10"
                          : isChosen
                            ? "border-red-600 bg-red-500/10"
                            : ""
                        : isChosen
                          ? "border-primary bg-primary/5"
                          : "";
                      return (
                        <button
                          key={optionIndex}
                          type="button"
                          dir="auto"
                          disabled={state!.submitted}
                          className={`flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-start text-sm transition-colors disabled:cursor-default ${highlight || "hover:bg-muted/50"}`}
                          onClick={() =>
                            setState((previous) => ({
                              ...previous!,
                              answers: { ...previous!.answers, [question.questionId]: optionIndex },
                            }))
                          }
                        >
                          <span>{option}</span>
                          {state!.submitted && isCorrect ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                          ) : state!.submitted && isChosen && !isCorrect ? (
                            <XCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                  {state!.submitted && question.explanation ? (
                    <p className="mt-3 rounded-md bg-muted/60 px-3 py-2 text-sm leading-7 text-muted-foreground" dir="auto">
                      التوضيح: {question.explanation}
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
}
