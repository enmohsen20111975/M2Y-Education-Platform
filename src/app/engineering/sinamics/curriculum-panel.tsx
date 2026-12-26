"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MathText } from "@/components/shared/lesson/math-text";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { ArrowLeftRight, Info } from "lucide-react";
import { getCourse, type CourseLesson, type CourseModule } from "@/domains/engineering/sinamics";
import type { SinamicsLabels } from "./labels";

/**
 * Curriculum browser of the SINAMICS MasterClass (Wave S3-BRAVE): module
 * accordions, deep bilingual lesson bodies rendered through MathText (KaTeX +
 * BiDi isolation), key English industrial terms with Arabic glosses, and
 * field tips.
 */

export function CurriculumPanel({ labels, onOpenLab }: { labels: SinamicsLabels; onOpenLab: (tab: string) => void }) {
  const course = getCourse();
  const { locale } = useLocale();
  const [activeLessonId, setActiveLessonId] = React.useState<string>(course.modules[0]?.lessons[0]?.id ?? "");

  // Cheap linear scan — no memo needed (and the React Compiler prefers it plain).
  const activeLesson = (() => {
    for (const entry of course.modules) {
      const lesson = entry.lessons.find((l) => l.id === activeLessonId);
      if (lesson) return { module: entry, lesson };
    }
    return null;
  })();

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
      <Card className="h-fit">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">{labels.tabCurriculum}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {course.modules.map((moduleEntry: CourseModule) => (
            <details key={moduleEntry.id} open={moduleEntry.lessons.some((l) => l.id === activeLessonId)} className="rounded-lg border border-border/60">
              <summary className="cursor-pointer list-none px-3 py-2.5 text-xs font-bold text-foreground">
                {moduleEntry.titleAr}
                <span className="mt-0.5 block text-[10px] font-medium text-muted-foreground">{moduleEntry.titleEn}</span>
              </summary>
              <div className="space-y-1 border-t border-border/40 p-2">
                {moduleEntry.lessons.map((lesson: CourseLesson) => (
                  <button
                    key={lesson.id}
                    onClick={() => setActiveLessonId(lesson.id)}
                    aria-current={lesson.id === activeLessonId}
                    className={
                      "w-full rounded-md px-2.5 py-2 text-start text-xs transition-colors " +
                      (lesson.id === activeLessonId ? "bg-primary/10 font-bold text-foreground" : "text-muted-foreground hover:bg-muted/60")
                    }
                  >
                    <span className="block leading-snug">{lesson.titleAr}</span>
                    <bdi dir="ltr" className="mt-0.5 block text-[10px] opacity-75">{lesson.titleEn}</bdi>
                    <span className="mt-1 inline-flex items-center gap-1 text-[10px] opacity-60">
                      {lesson.durationMin} {labels.lessonMinutes}
                    </span>
                  </button>
                ))}
                {moduleEntry.labTab ? (
                  <Button variant="outline" size="sm" className="w-full gap-1.5" onClick={() => onOpenLab(moduleEntry.labTab!)}>
                    <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                    {labels.openLab}
                  </Button>
                ) : null}
              </div>
            </details>
          ))}
        </CardContent>
      </Card>

      {activeLesson ? (
        <Card>
          <CardContent className="space-y-4 p-4 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold text-foreground">{activeLesson.lesson.titleAr}</h3>
                <bdi dir="ltr" className="text-xs text-muted-foreground">{activeLesson.lesson.titleEn}</bdi>
              </div>
              <Badge variant="outline" className="tabular-nums">
                {activeLesson.lesson.durationMin} {labels.lessonMinutes}
              </Badge>
            </div>

            <div className="space-y-3 text-sm leading-relaxed text-foreground/90">
              {(locale === "ar" ? activeLesson.lesson.contentAr : activeLesson.lesson.contentEn)
                .split("\n\n")
                .map((paragraph, index) => (
                  <MathText key={index} className="block whitespace-pre-line">{paragraph}</MathText>
                ))}
            </div>

            <div className="rounded-lg border bg-muted/30 p-4">
              <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">{labels.keyTermsTitle}</h4>
              <ul className="grid gap-2 sm:grid-cols-2">
                {activeLesson.lesson.keyTerms.map((term) => (
                  <li key={term.term} className="rounded-md border border-border/50 bg-background p-2.5">
                    <bdi dir="ltr" className="block text-xs font-bold text-primary">{term.term}</bdi>
                    <span className="mt-1 block text-[11px] leading-snug text-muted-foreground">{term.glossAr}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{labels.formulasTitle}</h4>
              {activeLesson.lesson.formulas.map((formula) => (
                <div key={formula.latex} className="rounded-lg border border-border/50 bg-background p-3">
                  <MathText className="block">{`$$${formula.latex}$$`}</MathText>
                  <p className="mt-2 text-[11px] leading-snug text-muted-foreground">{locale === "ar" ? formula.captionAr : formula.captionEn}</p>
                </div>
              ))}
            </div>

            <div className="rounded-lg border-s-4 border-primary bg-primary/5 p-4">
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{labels.fieldTipTitle}</Badge>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-foreground/90">
                {locale === "ar" ? activeLesson.lesson.fieldTipAr : activeLesson.lesson.fieldTipEn}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

export function ReferencePanel({ labels }: { labels: SinamicsLabels }) {
  const course = getCourse();
  const [answers, setAnswers] = React.useState<Record<number, number>>({});

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">{labels.commissioningTitle}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="max-h-96 overflow-y-auto p-1 mc-scroll">
            <table className="w-full min-w-[560px] text-xs">
              <thead className="sticky top-0 bg-background">
                <tr className="text-start text-muted-foreground">
                  <th className="p-2 text-start"><bdi dir="ltr">Code</bdi></th>
                  <th className="p-2 text-start">البارامتر</th>
                  <th className="p-2 text-start"><bdi dir="ltr">Range</bdi></th>
                  <th className="p-2 text-start"><bdi dir="ltr">Default</bdi></th>
                  <th className="p-2 text-start">الوظيفة والضبط</th>
                </tr>
              </thead>
              <tbody>
                {course.parameters.map((param) => (
                  <tr key={param.code} className="border-t border-border/40 align-top">
                    <td className="whitespace-nowrap p-2">
                      <bdi dir="ltr" className="font-mono font-bold text-primary">{param.code}</bdi>
                      <span className="block text-[10px] text-muted-foreground">{param.nameEn}</span>
                    </td>
                    <td className="p-2 font-semibold">{param.nameAr}</td>
                    <td className="whitespace-nowrap p-2"><bdi dir="ltr">{param.range}</bdi></td>
                    <td className="whitespace-nowrap p-2"><bdi dir="ltr">{param.defaultValue}</bdi></td>
                    <td className="p-2 leading-snug text-muted-foreground">{param.descriptionAr}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">{labels.faultTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="max-h-96 space-y-2 overflow-y-auto pe-1 mc-scroll">
            {course.faults.map((fault) => (
              <details key={fault.code} className="rounded-lg border border-border/60">
                <summary className="cursor-pointer list-none px-3 py-2">
                  <bdi dir="ltr" className="font-mono text-xs font-bold text-red-600">{fault.code}</bdi>
                  <span className="ms-2 text-xs font-bold text-foreground">{fault.nameAr}</span>
                  <span className="ms-2 text-[10px] text-muted-foreground">{fault.nameEn}</span>
                </summary>
                <div className="space-y-1.5 border-t border-border/40 px-3 py-2 text-xs leading-relaxed">
                  <p><span className="font-bold text-amber-600">السبب: </span>{fault.causeAr}</p>
                  <p><span className="font-bold text-emerald-600">المعالجة: </span>{fault.remedyAr}</p>
                </div>
              </details>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">{labels.quizTitle}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {course.quiz.map((item) => {
            const picked = answers[item.id];
            const checked = picked !== undefined;
            return (
              <div key={item.id} className="rounded-lg border border-border/60 p-3">
                <p className="text-xs font-bold text-foreground">{item.questionAr}</p>
                <bdi dir="ltr" className="mt-1 block text-[11px] text-muted-foreground">{item.questionEn}</bdi>
                <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                  {item.optionsAr.map((option, index) => (
                    <button
                      key={index}
                      onClick={() => setAnswers((prev) => ({ ...prev, [item.id]: index }))}
                      aria-pressed={picked === index}
                      className={
                        "rounded-md border px-2.5 py-2 text-start text-xs transition-colors " +
                        (picked === index
                          ? checked && index === item.correctIndex
                            ? "border-emerald-500 bg-emerald-50 font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                            : checked
                              ? "border-red-400 bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300"
                              : "border-primary bg-primary/10 font-semibold text-foreground"
                          : "border-border/50 text-muted-foreground hover:border-primary/50")
                      }
                    >
                      {option}
                      <bdi dir="ltr" className="mt-0.5 block text-[10px] opacity-70">{item.optionsEn[index]}</bdi>
                    </button>
                  ))}
                </div>
                {checked ? (
                  <p className={"mt-2 text-xs font-bold " + (picked === item.correctIndex ? "text-emerald-600" : "text-red-600")}>
                    {picked === item.correctIndex ? labels.quizCorrect : labels.quizWrong}
                    <span className="mt-1 block font-normal leading-relaxed text-muted-foreground">
                      {labels.explanationTitle}: {item.explanationAr}
                    </span>
                  </p>
                ) : (
                  <p className="mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                    <Info className="h-3 w-3" aria-hidden="true" />
                    {labels.quizCheck}
                  </p>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
