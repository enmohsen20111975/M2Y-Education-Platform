"use client";

import * as React from "react";
import { ArrowLeft, ArrowRight, Clock, Flag, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MathText } from "@/components/shared/lesson/math-text";
import { cn } from "@/lib/utils";
import {
  buildDiagnosticSet,
  diagnosticQuestionBudget,
  type DiagnosticAnswers,
  type DiagnosticDuration,
} from "@/domains/school/question-bank/diagnostic";
import type { QuestionBankQuestionRecord } from "@/domains/school/question-bank/types";
import { formatCountdown } from "./ui-helpers";
import { useQuestionBankLocale } from "./question-bank-i18n";

export interface DiagnosticRun {
  questions: QuestionBankQuestionRecord[];
  answers: DiagnosticAnswers;
  durationMinutes: DiagnosticDuration;
  secondsUsed: number;
  expired: boolean;
}

interface ActiveRun {
  questions: QuestionBankQuestionRecord[];
  answers: DiagnosticAnswers;
  minutes: DiagnosticDuration;
  startTs: number;
}

/**
 * Timed diagnostic runner (Wave S4-CHROME): duration setup → balanced
 * multi-unit question mix (deterministic round-robin over every unit) →
 * countdown with a live question palette → submit (manual or auto at zero).
 * The live run lives in a ref so the 1-second tick and the zero-time
 * auto-submit always see the latest answers (strict-mode safe, no stale
 * closures); grading & the weakness report happen in the pure engine.
 */
export function DiagnosticMode({
  allQuestions,
  onFinished,
}: {
  allQuestions: QuestionBankQuestionRecord[];
  onFinished: (run: DiagnosticRun) => void;
}) {
  const { t } = useQuestionBankLocale();
  const [minutes, setMinutes] = React.useState<DiagnosticDuration>(30);
  const [active, setActive] = React.useState<ActiveRun | null>(null);
  const [answers, setAnswers] = React.useState<DiagnosticAnswers>({});
  const [index, setIndex] = React.useState(0);
  const [secondsLeft, setSecondsLeft] = React.useState(0);
  const [expired, setExpired] = React.useState(false);

  const runRef = React.useRef<ActiveRun | null>(null);
  const finishedRef = React.useRef(false);

  const submit = React.useCallback((didExpire: boolean) => {
    if (finishedRef.current || !runRef.current) return;
    finishedRef.current = true;
    const run = runRef.current;
    onFinished({
      questions: run.questions,
      answers: { ...run.answers },
      durationMinutes: run.minutes,
      secondsUsed: Math.min(run.minutes * 60, Math.max(0, Math.round((Date.now() - run.startTs) / 1000))),
      expired: didExpire,
    });
  }, [onFinished]);
  React.useEffect(() => {
    if (!active) return;
    const deadline = active.startTs + active.minutes * 60 * 1000;
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.round((deadline - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0) {
        window.clearInterval(timer);
        setExpired(true);
        submit(true);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [active, submit]);

  function choose(optionIndex: number) {
    if (!active || !runRef.current) return;
    const question = active.questions[Math.min(index, active.questions.length - 1)];
    runRef.current = { ...runRef.current, answers: { ...runRef.current.answers, [question.id]: optionIndex } };
    setAnswers((current) => ({ ...current, [question.id]: optionIndex }));
  }

  function start() {
    const questions = buildDiagnosticSet(allQuestions, minutes);
    const run: ActiveRun = { questions, answers: {}, minutes, startTs: Date.now() };
    runRef.current = run;
    finishedRef.current = false;
    setActive(run);
    setAnswers({});
    setIndex(0);
    setSecondsLeft(minutes * 60);
    setExpired(false);
  }

  if (!active) {
    return (
      <Card>
        <CardContent className="space-y-4 p-6">
          <p className="text-sm leading-8 text-muted-foreground">{t("diagnosticIntro")}</p>
          <div className="grid gap-2 sm:max-w-xs">
            <Label htmlFor="diagnostic-duration">{t("durationLabel")}</Label>
            <Select value={String(minutes)} onValueChange={(value) => setMinutes(Number(value) as DiagnosticDuration)}>
              <SelectTrigger id="diagnostic-duration" aria-label={t("durationLabel")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DIAGNOSTIC_DURATION_OPTIONS.map((option) => (
                  <SelectItem key={option} value={String(option)}>
                    {t(`minutes${option}` as "minutes15" | "minutes30" | "minutes45")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {t("questionCounter")}: <bdi dir="ltr">{diagnosticQuestionBudget(minutes)}</bdi>
            </p>
          </div>
          <Button type="button" size="lg" className="gap-2" onClick={start}>
            <Clock className="h-4 w-4" aria-hidden="true" />
            {t("startDiagnostic")}
          </Button>
        </CardContent>
      </Card>
    );
  }

  const questions = active.questions;
  const question = questions[Math.min(index, questions.length - 1)];
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="space-y-4">
      <Card className="border-primary/40">
        <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex items-center gap-2">
            <Badge
              className={cn(
                "gap-1.5 font-mono text-sm",
                secondsLeft < 60 && "border-destructive/40 bg-destructive/10 text-destructive",
              )}
            >
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {formatCountdown(secondsLeft)}
            </Badge>
            <span className="text-sm text-muted-foreground">{t("timeLeft")}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">
              {answeredCount} / {questions.length}
            </span>
            <Button type="button" size="sm" className="gap-1.5" onClick={() => submit(false)}>
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              {t("submitDiagnostic")}
            </Button>
          </div>
        </CardContent>
      </Card>

      {expired ? (
        <p className="flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm font-bold text-amber-800 dark:text-amber-300">
          <Clock className="h-4 w-4" aria-hidden="true" />
          {t("timeExpired")}
        </p>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[1fr_14rem]">
        <Card aria-label={t("modeDiagnostic")}>
          <CardContent className="space-y-4 p-6">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Badge variant="outline">{question.unitTitleAr}</Badge>
              {question.lessonTitleAr ? <Badge variant="secondary">{question.lessonTitleAr}</Badge> : null}
            </div>
            <p className="text-lg font-bold leading-9">
              <MathText>{question.promptAr}</MathText>
            </p>
            <div className="grid gap-2" role="radiogroup" aria-label={t("modeDiagnostic")}>
              {question.optionsAr.map((option, optionIndex) => {
                const isChosen = answers[question.id] === optionIndex;
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={isChosen}
                    onClick={() => choose(optionIndex)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg border border-border px-4 py-3 text-start text-sm leading-7 transition-colors",
                      isChosen ? "border-primary bg-primary/5" : "cursor-pointer hover:bg-accent",
                    )}
                  >
                    <span className="flex-1"><MathText>{option}</MathText></span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center justify-between gap-2">
              <Button type="button" variant="outline" size="sm" disabled={index === 0} onClick={() => setIndex(index - 1)}>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                {t("prevQuestion")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={index >= questions.length - 1}
                onClick={() => setIndex(index + 1)}
              >
                {t("nextQuestion")}
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card aria-label={t("paletteAria")} className="h-fit lg:sticky lg:top-24">
          <CardContent className="space-y-3 p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
              <TriangleAlert className="h-3 w-3" aria-hidden="true" />
              {t("paletteAria")}
            </p>
            <div className="grid grid-cols-6 gap-1.5" role="group">
              {questions.map((entry, entryIndex) => {
                const isAnswered = typeof answers[entry.id] === "number";
                const isCurrent = entryIndex === index;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    aria-label={`${t("questionCounter")} ${entryIndex + 1}${isAnswered ? ` — ${t("paletteAnswered")}` : ""}${isCurrent ? ` — ${t("paletteCurrent")}` : ""}`}
                    aria-current={isCurrent}
                    onClick={() => setIndex(entryIndex)}
                    className={cn(
                      "flex h-8 w-full items-center justify-center rounded-md border text-xs font-bold transition-colors",
                      isCurrent && "border-primary bg-primary text-primary-foreground",
                      !isCurrent && isAnswered && "border-primary/40 bg-primary/10 text-primary",
                      !isCurrent && !isAnswered && "border-border text-muted-foreground hover:bg-accent",
                    )}
                  >
                    {entryIndex + 1}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

const DIAGNOSTIC_DURATION_OPTIONS = [15, 30, 45] as const;
