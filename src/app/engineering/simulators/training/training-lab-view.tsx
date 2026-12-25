"use client";

import * as React from "react";
import { BookOpen, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  COMPONENT_GLOSSARY,
  TRAINING_LESSONS,
  type TrainingLesson,
} from "@/domains/engineering/simulators/hydraulic-training";
import { CatalogSelector } from "./catalog-selector";
import { LessonDetail } from "./lesson-detail";

/**
 * Training lab (Wave SIM-PLC-ARMY): Arabic-first interactive hydraulic/PLC
 * lessons extracted from the staged 12-lesson reference, plus the searchable
 * industrial equipment catalog selector — one guided surface.
 */

const INTERACTIVE_LABELS: Record<string, string> = {
  pascal: "محاكاة قانون باسكال",
  cylinder: "محاكاة الأسطوانة",
  relief: "محاكاة صمام الضغط",
  pneumatics: "محاكاة قوة الهواء",
  "pump-efficiency": "محاكاة كفاءة المضخة",
};

function LessonCard({
  lesson,
  active,
  onSelect,
}: {
  lesson: TrainingLesson;
  active: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(lesson.id)}
      aria-pressed={active}
      className={`flex h-full flex-col gap-2 rounded-xl border p-4 text-start transition-colors ${
        active
          ? "border-primary bg-primary/5 shadow-sm"
          : "border-border bg-card hover:border-primary/40 hover:bg-muted/30"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <Badge variant={active ? "default" : "secondary"} className="shrink-0">
          {lesson.order}
        </Badge>
        {lesson.interactive ? (
          <span className="text-[10px] text-primary">{INTERACTIVE_LABELS[lesson.interactive.kind] ?? "تفاعلي"}</span>
        ) : (
          <span className="text-[10px] text-muted-foreground">قراءة</span>
        )}
      </div>
      <h3 className="text-sm font-bold leading-6">{lesson.titleAr}</h3>
      <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">{lesson.summaryAr}</p>
    </button>
  );
}

export function TrainingLabView() {
  const [selectedId, setSelectedId] = React.useState<string>(TRAINING_LESSONS[0].id);
  const selected = React.useMemo(
    () => TRAINING_LESSONS.find((lesson) => lesson.id === selectedId),
    [selectedId],
  );

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <BookOpen className="h-5 w-5 text-primary" aria-hidden="true" />
            المختبر التدريبي التفاعلي — الهيدروليكا وPLC
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            اثنتا عشرة درصة تدريبية مستخرجة من أصولنا الصناعية المرجعية: من قانون باسكال وقراءة
            المخططات إلى منطق المراتب وربط PLC بدائرة السلامة — مع محاكاة حسابية حية داخل كل بطاقة
            تدعمها، ثم منتقي كتالوج القواطع والمحركات ببيانات حقيقية.
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {TRAINING_LESSONS.map((lesson) => (
              <LessonCard
                key={lesson.id}
                lesson={lesson}
                active={lesson.id === selectedId}
                onSelect={setSelectedId}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      <LessonDetail lesson={selected} />

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">مصطلح مكوّنات الدائرة الهيدروليكية</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {COMPONENT_GLOSSARY.map((entry) => (
              <div key={entry.id} className="rounded-lg border border-border p-3">
                <p className="text-sm font-bold">{entry.nameAr}</p>
                <p className="text-[10px] text-muted-foreground" dir="ltr">
                  {entry.nameEn} — {entry.symbolAr}
                </p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">{entry.descriptionAr}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Wrench className="h-5 w-5 text-primary" aria-hidden="true" />
            كتالوج القواطع والمحركات الصناعية
          </CardTitle>
        </CardHeader>
        <CardContent>
          <CatalogSelector />
        </CardContent>
      </Card>
    </div>
  );
}
