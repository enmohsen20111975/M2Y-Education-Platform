"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, BookMarked, CheckCircle2, ListChecks, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LessonViewer } from "@/components/shared/lesson-viewer";
import type { AcademyPack, AcademyLesson } from "@/domains/engineering/academy/types";

function QuizPanel({ lesson }: { lesson: AcademyLesson }) {
  const [answers, setAnswers] = React.useState<Record<string, number>>({});
  const [submitted, setSubmitted] = React.useState(false);

  const correctCount = lesson.quiz.filter((question) => answers[question.id] === question.correctIndex).length;
  const scorePct = lesson.quiz.length === 0 ? 0 : Math.round((correctCount / lesson.quiz.length) * 100);

  return (
    <Card>
      <CardHeader className="space-y-2">
        <CardTitle className="flex flex-wrap items-center gap-2 text-lg">
          <ListChecks className="h-5 w-5" aria-hidden="true" />
          الاختبار القصير — {lesson.quiz.length} أسئلة
          {submitted ? (
            <Badge variant={scorePct >= 70 ? "default" : "outline"} className={scorePct >= 70 ? "" : "border-red-500/60 text-red-700"}>
              النتيجة: {scorePct}% ({correctCount}/{lesson.quiz.length})
            </Badge>
          ) : null}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {lesson.quiz.map((question, questionIndex) => (
          <fieldset key={question.id} className="space-y-2 rounded-lg border p-4">
            <legend className="px-1 text-sm font-semibold">
              س{questionIndex + 1}. {question.stem}
              <span className="ms-2 text-xs font-normal text-muted-foreground" dir="ltr">
                [{question.bloomLevel} • {question.difficulty}]
              </span>
            </legend>
            {question.scenario ? <p className="text-xs leading-6 text-muted-foreground">{question.scenario}</p> : null}
            <div className="space-y-2">
              {question.options.map((option, optionIndex) => {
                const chosen = answers[question.id] === optionIndex;
                const isCorrect = submitted && optionIndex === question.correctIndex;
                const isWrongChoice = submitted && chosen && optionIndex !== question.correctIndex;
                return (
                  <label
                    key={optionIndex}
                    className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors ${
                      isCorrect
                        ? "border-emerald-500/60 bg-emerald-500/10"
                        : isWrongChoice
                          ? "border-red-500/60 bg-red-500/10"
                          : chosen
                            ? "border-primary bg-primary/5"
                            : "hover:bg-muted/50"
                    }`}
                  >
                    <input
                      type="radio"
                      name={question.id}
                      className="accent-primary"
                      checked={chosen}
                      disabled={submitted}
                      onChange={() => setAnswers((previous) => ({ ...previous, [question.id]: optionIndex }))}
                    />
                    <span dir="auto">{option}</span>
                    {isCorrect ? <CheckCircle2 className="ms-auto h-4 w-4 text-emerald-600" aria-hidden="true" /> : null}
                    {isWrongChoice ? <XCircle className="ms-auto h-4 w-4 text-red-600" aria-hidden="true" /> : null}
                  </label>
                );
              })}
            </div>
            {submitted ? (
              <p className="rounded-md bg-muted/50 px-3 py-2 text-xs leading-6 text-muted-foreground" dir="auto">
                <strong>لماذا الإجابة صحيحة:</strong> {question.explanation}
              </p>
            ) : null}
          </fieldset>
        ))}
        {!submitted ? (
          <Button
            type="button"
            size="sm"
            disabled={Object.keys(answers).length < lesson.quiz.length}
            onClick={() => setSubmitted(true)}
          >
            قدّم الاختبار ({Object.keys(answers).length}/{lesson.quiz.length})
          </Button>
        ) : (
          <Button type="button" size="sm" variant="outline" onClick={() => { setAnswers({}); setSubmitted(false); }}>
            إعادة المحاولة
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

/**
 * Engineering academy course view (ENG-PIPELINES-AND-ACADEMY): lesson
 * navigation + canonical LessonViewer rendering + interactive quiz panel.
 */
export function CourseView({ pack }: { pack: AcademyPack }) {
  const [activeSlug, setActiveSlug] = React.useState(pack.lessons[0]?.slug ?? "");
  const activeLesson = pack.lessons.find((lesson) => lesson.slug === activeSlug) ?? pack.lessons[0];
  const activeIndex = pack.lessons.findIndex((lesson) => lesson.slug === activeLesson?.slug);
  const nextLesson = activeIndex >= 0 && activeIndex + 1 < pack.lessons.length ? pack.lessons[activeIndex + 1] : null;

  if (!activeLesson) return null;

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild size="sm" variant="ghost">
            <Link href="/engineering/academy">
              <ArrowLeft className="h-4 w-4 rotate-180" aria-hidden="true" />
              كل الدورات
            </Link>
          </Button>
          <Badge>{pack.course.titleAr}</Badge>
          <Badge variant="outline">{pack.course.lessonCount} دروس</Badge>
          <Badge variant="outline">{pack.course.questionCount} سؤال</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{pack.course.titleAr}</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">{pack.course.descriptionAr}</p>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm">
              <BookMarked className="h-4 w-4" aria-hidden="true" />
              المراجع الأكاديمية ({pack.course.sources.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="grid gap-2 sm:grid-cols-2" dir="ltr">
              {pack.course.sources.map((source) => (
                <li key={source.title} className="rounded-md border bg-muted/30 px-3 py-2 text-xs leading-5">
                  <span className="font-semibold">{source.title}</span>
                  <span className="ms-1 text-muted-foreground">— {source.citation}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </header>

      <div className="flex flex-wrap gap-2" role="group" aria-label="دروس الدورة">
        {pack.lessons.map((lesson, index) => (
          <Button
            key={lesson.slug}
            type="button"
            size="sm"
            variant={lesson.slug === activeSlug ? "default" : "outline"}
            aria-pressed={lesson.slug === activeSlug}
            onClick={() => {
              setActiveSlug(lesson.slug);
              window.scrollTo({ top: 0 });
            }}
          >
            {index + 1}. {lesson.titleAr}
          </Button>
        ))}
      </div>

      <LessonViewer
        titleAr={activeLesson.titleAr}
        titleEn={activeLesson.titleEn}
        pillarBadge={`دورة ${pack.course.titleAr} — الدرس ${activeIndex + 1}`}
        estimatedMinutes={activeLesson.estimatedMinutes}
        blocks={activeLesson.blocks}
        isCompleted={false}
        completeEndpoint={null}
      />

      <QuizPanel lesson={activeLesson} />

      {nextLesson ? (
        <Button
          type="button"
          className="w-full sm:w-auto"
          onClick={() => {
            setActiveSlug(nextLesson.slug);
            window.scrollTo({ top: 0 });
          }}
        >
          الدرس التالي: {nextLesson.titleAr}
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </Button>
      ) : null}
    </div>
  );
}
