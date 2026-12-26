"use client";

import * as React from "react";
import { BadgeCheck, BookOpen, RotateCcw, XCircle, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LessonViewer } from "@/components/shared/lesson-viewer";
import { RichQuestionCard } from "@/components/shared/lesson/rich-question-card";
import { MathText } from "@/components/shared/lesson/math-text";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { estimateLessonMinutes, schoolLessonToBlocks } from "../school-ui-helpers";
import type { GradePack, GradeQuestion, GradeUnit } from "@/domains/school/grades/grades-types";
import { GRADES_LABELS } from "./grades-labels";

/**
 * Unit study panel (Wave S3-EDGE): the deep lesson renders through the SAME
 * shared LessonViewer + block pipeline used across M2Y (Constitution §3) and
 * the unit's graded questions run as instant, client-side MCQ self-checks
 * (free tool — deterministic, no server grading contract).
 */
export function UnitStudyPanel({
  pack,
  unit,
  onBack,
}: {
  pack: GradePack;
  unit: GradeUnit;
  onBack: () => void;
}) {
  const { locale } = useLocale();
  const t = GRADES_LABELS[locale];
  const lesson = unit.lessons[0];
  const blocks = React.useMemo(() => schoolLessonToBlocks(lesson, locale), [lesson, locale]);
  const minutes = React.useMemo(() => estimateLessonMinutes(lesson), [lesson]);

  const [answers, setAnswers] = React.useState<Record<string, number>>({});

  const answeredCount = Object.keys(answers).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="outline" size="sm" onClick={onBack}>
          {t.backToUnits}
        </Button>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{locale === "ar" ? unit.titleAr : unit.titleEn}</Badge>
          <Badge variant="outline" className="gap-1">
            <BadgeCheck className="h-3 w-3" aria-hidden="true" />
            {t.curriculumYearLabel} {pack.curriculumYear}
          </Badge>
        </div>
      </div>

      <section aria-label={t.lessonTitle}>
        <LessonViewer
          titleAr={lesson.titleAr}
          titleEn={lesson.titleEn}
          pillarBadge={locale === "ar" ? unit.titleAr : unit.titleEn}
          estimatedMinutes={minutes}
          blocks={blocks}
          isCompleted={false}
        />
      </section>

      <Card>
        <CardHeader className="space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-lg">{t.practiceTitle}</CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="outline">
                {t.answeredCount}: {answeredCount}/{unit.practice.length}
              </Badge>
              <Button variant="ghost" size="sm" className="gap-1" onClick={() => setAnswers({})}>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                {t.resetPractice}
              </Button>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">{t.practiceHint}</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {unit.practice.map((question: GradeQuestion, index: number) => {
            const chosen = answers[question.id];
            const hasChosen = chosen !== undefined;
            const isCorrect = hasChosen && chosen === question.correctIndex;
            return (
              <div key={question.id} className="space-y-3">
                <RichQuestionCard
                  index={index}
                  total={unit.practice.length}
                  inputName={`grade-practice-${question.id}`}
                  text={question.promptAr}
                  options={question.optionsAr}
                  questionLabel={`${t.questionOf} ${index + 1} / ${unit.practice.length}`}
                  selected={chosen}
                  onSelect={(optionIndex) =>
                    setAnswers((current) => ({ ...current, [question.id]: optionIndex }))
                  }
                />
                {hasChosen ? (
                  <div
                    className={`space-y-2 rounded-lg border p-3 ${isCorrect ? "border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30" : "border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/30"}`}
                    aria-live="polite"
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      {isCorrect ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-600" aria-hidden="true" />
                      )}
                      {isCorrect ? t.correctBadge : t.wrongBadge}
                      {!isCorrect ? (
                        <span className="font-normal text-muted-foreground">
                          {t.solutionSteps}:
                        </span>
                      ) : null}
                    </div>
                    {!isCorrect ? (
                      <p className="text-sm leading-7">
                        <MathText>{question.optionsAr[question.correctIndex] ?? ""}</MathText>
                      </p>
                    ) : null}
                    <ol className="list-decimal space-y-1 ps-5 text-sm leading-7">
                      {question.explanationStepsAr.map((step, stepIndex) => (
                        <li key={stepIndex}>
                          <MathText>{step}</MathText>
                        </li>
                      ))}
                    </ol>
                    {question.trickWarningAr ? (
                      <div className="rounded-md border border-amber-300 bg-amber-50 p-2.5 text-sm leading-6 dark:border-amber-800 dark:bg-amber-950/40">
                        <span className="font-semibold">{t.trapLabel}: </span>
                        <MathText>{question.trickWarningAr}</MathText>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            );
          })}
        </CardContent>
      </Card>

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
        {t.instantGrade}
      </p>
    </div>
  );
}
