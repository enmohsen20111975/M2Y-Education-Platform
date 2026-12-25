"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { evaluateLessonInteractive, type TrainingLesson } from "@/domains/engineering/simulators/hydraulic-training";

/**
 * Lesson detail card (Wave SIM-PLC-ARMY): bilingual teaching content, key
 * points, formula and — when the lesson declares one — a live interactive
 * widget evaluated by the pure lesson-math helpers.
 */

function initialState(lesson: TrainingLesson): Record<string, number> {
  const values: Record<string, number> = {};
  for (const param of lesson.interactive?.params ?? []) {
    values[param.key] = param.default;
  }
  return values;
}

function InteractiveWidget({ lesson }: { lesson: TrainingLesson }) {
  const interactive = lesson.interactive;
  const [values, setValues] = React.useState<Record<string, number>>(() => initialState(lesson));

  if (!interactive) return null;
  const results = evaluateLessonInteractive(interactive.kind, values);

  return (
    <div className="grid gap-4 rounded-xl border border-border bg-muted/20 p-4 sm:grid-cols-2">
      <div className="space-y-3">
        {interactive.params.map((param) => (
          <div key={param.key} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <Label className="font-medium">{param.labelAr}</Label>
              <span className="font-mono text-muted-foreground" dir="ltr">
                {values[param.key]} {param.unit}
              </span>
            </div>
            <input
              type="range"
              min={param.min}
              max={param.max}
              step={param.step}
              value={values[param.key] ?? param.default}
              onChange={(event) =>
                setValues((current) => ({ ...current, [param.key]: Number(event.target.value) }))
              }
              className="h-2 w-full cursor-pointer appearance-none rounded-md bg-muted accent-primary"
              aria-label={param.labelAr}
            />
          </div>
        ))}
      </div>
      <div className="space-y-2" aria-label="نتائج المحاكاة الحسابية">
        {results.map((result) => (
          <div key={result.labelAr} className="flex items-center justify-between gap-2 rounded-lg border border-border bg-white px-3 py-2 text-sm">
            <span className="text-muted-foreground">{result.labelAr}</span>
            <span className="font-mono font-medium tabular-nums" dir="rtl">
              {result.valueAr}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function LessonDetail({ lesson }: { lesson: TrainingLesson | undefined }) {
  if (!lesson) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          اختر درسًا من القائمة لعرض شرحه التفاعلي.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-lg">
            الدرس {lesson.order}: {lesson.titleAr}
          </CardTitle>
          <Badge variant="outline" dir="ltr" className="font-mono text-[10px]">
            {lesson.sourceFile}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground" dir="ltr">
          {lesson.titleEn}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm leading-7 text-foreground">{lesson.summaryAr}</p>

        <ul className="space-y-1.5" aria-label="النقاط الأساسية">
          {lesson.keyPointsAr.map((point) => (
            <li key={point} className="flex gap-2 text-sm leading-6 text-muted-foreground">
              <span className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
              {point}
            </li>
          ))}
        </ul>

        {lesson.formulaAr ? (
          <div className="rounded-lg border border-primary/30 bg-primary/5 px-4 py-2 text-center font-mono text-sm" dir="ltr">
            {lesson.formulaAr}
          </div>
        ) : null}

        <InteractiveWidget lesson={lesson} />
      </CardContent>
    </Card>
  );
}
