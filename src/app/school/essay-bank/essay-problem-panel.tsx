"use client";

import * as React from "react";
import {
  BadgeCheck,
  Eye,
  Lightbulb,
  ListChecks,
  RotateCcw,
  ScrollText,
  TriangleAlert,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { MathText } from "@/components/shared/lesson/math-text";
import {
  essayDifficultyLabel,
  essayMarksLabel,
  type EssayProblemRecord,
} from "@/domains/school/essay-bank/types";
import { DIFFICULTY_BADGE_CLASS } from "./essay-ui-helpers";
import { useEssayLocale } from "./essay-i18n";

interface EssayProblemPanelProps {
  problem: EssayProblemRecord;
  onClose: () => void;
}

/**
 * Dual-method solution workbench (Wave S2-CHROME): progressive reveal of the
 * Ministry-style rubric steps with their mark allocation, the fast MCQ
 * shortcut, the common-mistake warning, and a live self-grading score.
 */
export function EssayProblemPanel({ problem, onClose }: EssayProblemPanelProps) {
  const { t, locale } = useEssayLocale();
  const totalSteps = problem.essayStepsAr.length;

  const [revealedCount, setRevealedCount] = React.useState(0);
  const [fullReveal, setFullReveal] = React.useState(false);
  const [showShortcut, setShowShortcut] = React.useState(false);
  const [showMistake, setShowMistake] = React.useState(false);
  const [checkedSteps, setCheckedSteps] = React.useState<boolean[]>(() => problem.essayStepsAr.map(() => false));

  const visibleSteps = fullReveal ? totalSteps : revealedCount;
  const allRevealed = visibleSteps === totalSteps;
  const earned = problem.essayStepsAr.reduce((sum, step, index) => sum + (checkedSteps[index] ? step.marks : 0), 0);
  const scorePct = Math.round((earned / problem.totalMarks) * 100);

  const revealNextStep = () => setRevealedCount((count) => Math.min(totalSteps, count + 1));
  const revealFullEssay = () => {
    setRevealedCount(totalSteps);
    setFullReveal(true);
  };
  const resetAll = () => {
    setRevealedCount(0);
    setFullReveal(false);
    setShowShortcut(false);
    setShowMistake(false);
    setCheckedSteps(problem.essayStepsAr.map(() => false));
  };
  const toggleStep = (index: number) =>
    setCheckedSteps((previous) => previous.map((checked, i) => (i === index ? !checked : checked)));

  return (
    <Card className="border-primary/40 shadow-sm" aria-label={problem.titleAr}>
      <CardHeader className="space-y-3 border-b border-border/60">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <CardTitle className="text-xl leading-8">
            <MathText>{problem.titleAr}</MathText>
          </CardTitle>
          <Button type="button" size="sm" variant="ghost" onClick={onClose} aria-label={t("closeWorkbench")}>
            <X className="h-4 w-4" aria-hidden="true" />
            {t("closeWorkbench")}
          </Button>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <Badge variant="secondary">{problem.unitTitleAr}</Badge>
          <Badge variant="outline" className={DIFFICULTY_BADGE_CLASS[problem.difficulty]}>
            {essayDifficultyLabel(problem.difficulty, locale)}
          </Badge>
          <Badge variant="outline">
            {essayMarksLabel(problem.totalMarks, locale)} — {t("marksWord")}
          </Badge>
          <Badge variant="outline">
            {totalSteps} {t("stepsWord")}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-6 pt-5">
        <section className="space-y-2" aria-label={t("statementLabel")}>
          <h3 className="flex items-center gap-2 text-sm font-bold text-primary">
            <ScrollText className="h-4 w-4" aria-hidden="true" />
            {t("statementLabel")}
          </h3>
          <div className="rounded-xl border bg-muted/40 p-4 text-base leading-8">
            <MathText>{problem.statementAr}</MathText>
          </div>
        </section>

        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="default" onClick={revealFullEssay} className="gap-1.5">
            <Eye className="h-4 w-4" aria-hidden="true" />
            {t("revealFullEssay")}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={revealNextStep}
            disabled={allRevealed}
            className="gap-1.5"
          >
            {t("revealNextStep")}
            {visibleSteps > 0 && !allRevealed ? (
              <bdi dir="ltr">
                <span className="text-xs opacity-70">
                  ({visibleSteps}/{totalSteps})
                </span>
              </bdi>
            ) : null}
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={() => setShowShortcut(true)} className="gap-1.5">
            <Lightbulb className="h-4 w-4" aria-hidden="true" />
            {t("revealShortcut")}
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={() => setShowMistake(true)} className="gap-1.5">
            <TriangleAlert className="h-4 w-4" aria-hidden="true" />
            {t("revealMistake")}
          </Button>
        </div>

        <section className="space-y-3" aria-label={t("rubricTitle")}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-sm font-bold text-primary">{t("rubricTitle")}</h3>
            {allRevealed && visibleSteps > 0 ? (
              <Badge variant="secondary" className="gap-1">
                <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                {t("allStepsRevealed")}
              </Badge>
            ) : null}
          </div>
          {visibleSteps === 0 ? <p className="text-sm text-muted-foreground">{t("rubricHint")}</p> : null}
          <ol className="space-y-3">
            {problem.essayStepsAr.slice(0, visibleSteps).map((step, index) => (
              <li
                key={`${problem.id}-step-${index}`}
                className="rounded-xl border bg-card p-3 shadow-sm transition-colors sm:p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-2 text-sm font-bold">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                      {index + 1}
                    </span>
                    <MathText>{step.labelAr}</MathText>
                  </p>
                  <Badge variant="secondary" className="shrink-0">
                    {essayMarksLabel(step.marks, locale)}
                  </Badge>
                </div>
                <div className="mt-2 text-sm leading-7 text-foreground/90">
                  <MathText>{step.textAr}</MathText>
                </div>
                <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-300">
                  <input
                    type="checkbox"
                    className="size-5 shrink-0 cursor-pointer accent-emerald-600"
                    checked={checkedSteps[index] ?? false}
                    onChange={() => toggleStep(index)}
                    aria-label={`${t("stepDoneLabel")} — ${step.labelAr}`}
                  />
                  {t("stepDoneLabel")}
                </label>
              </li>
            ))}
          </ol>
          {allRevealed ? (
            <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm leading-7">
              <p className="font-bold text-primary">{t("answerLabel")}</p>
              <MathText>{problem.answerAr}</MathText>
            </div>
          ) : null}
        </section>

        <section className="space-y-3 rounded-xl border p-4" aria-label={t("selfMarkTitle")}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-bold text-primary">
              <ListChecks className="h-4 w-4" aria-hidden="true" />
              {t("selfMarkTitle")}
            </h3>
            <Button type="button" size="sm" variant="ghost" onClick={resetAll} className="gap-1.5">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {t("resetSelfMark")}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">{t("selfMarkHint")}</p>
          <div className="space-y-2">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-lg font-extrabold text-primary">
                {earned} {t("scoreOf")} {essayMarksLabel(problem.totalMarks, locale)}
              </span>
              <span className="text-sm font-semibold text-muted-foreground">
                {t("liveScoreTitle")} — <bdi dir="ltr">{scorePct}%</bdi>
              </span>
            </div>
            <Progress value={scorePct} aria-label={t("liveScoreTitle")} />
          </div>
        </section>

        {showShortcut ? (
          <section className="space-y-2 rounded-xl border border-amber-500/40 bg-amber-500/5 p-4" aria-label={t("shortcutLabel")}>
            <h3 className="flex items-center gap-2 text-sm font-bold text-amber-700 dark:text-amber-300">
              <Lightbulb className="h-4 w-4" aria-hidden="true" />
              {t("shortcutLabel")}
            </h3>
            <p className="text-xs text-muted-foreground">{t("shortcutHint")}</p>
            <div className="text-sm leading-7">
              <MathText>{problem.mcqShortcutAr}</MathText>
            </div>
          </section>
        ) : null}

        {showMistake ? (
          <section className="space-y-2 rounded-xl border border-rose-500/40 bg-rose-500/5 p-4" aria-label={t("mistakeLabel")}>
            <h3 className="flex items-center gap-2 text-sm font-bold text-rose-700 dark:text-rose-300">
              <TriangleAlert className="h-4 w-4" aria-hidden="true" />
              {t("mistakeLabel")}
            </h3>
            <div className="text-sm leading-7">
              <MathText>{problem.commonMistakeAr}</MathText>
            </div>
          </section>
        ) : null}
      </CardContent>
    </Card>
  );
}
