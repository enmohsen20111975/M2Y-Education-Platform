"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LessonViewer } from "@/components/shared/lesson-viewer";
import type { SchoolSubject, SchoolUnit } from "@/domains/school/core/types";
import { estimateLessonMinutes, schoolLessonToBlocks } from "../../school-ui-helpers";
import { SCHOOL_SUBJECT_LABELS, useSchoolLocale } from "@/lib/school-i18n";
import { PracticePanel } from "./practice-panel";

/**
 * Unit workspace (Wave W6 UI): renders each canonical school lesson through
 * the shared LessonViewer (same presentation path as CMRP lessons —
 * Constitution §3) with an in-unit lesson switcher and the server-graded
 * practice panel. School progress is not wired yet, so no completion
 * endpoint is passed (no fake completed state — Constitution §11.6).
 */
export function UnitView({
  subject,
  unit,
  gradeLabelAr,
}: {
  subject: SchoolSubject;
  unit: SchoolUnit;
  gradeLabelAr: string;
}) {
  const { t, locale } = useSchoolLocale();
  const [activeIndex, setActiveIndex] = React.useState(0);
  const activeLesson = unit.lessons[Math.min(activeIndex, unit.lessons.length - 1)];

  return (
    <div className="space-y-8">
      <nav aria-label={t("breadcrumbAria")} className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <Link href="/school" className="hover:text-foreground">
          {t("breadcrumbSchool")}
        </Link>
        <span aria-hidden="true">/</span>
        <Link href={`/school/${subject}`} className="hover:text-foreground">
          {SCHOOL_SUBJECT_LABELS[subject][locale]}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-foreground">{unit.titleAr}</span>
      </nav>

      <header className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{unit.titleAr}</h1>
        <p className="text-sm text-muted-foreground" dir="ltr">
          {unit.titleEn}
        </p>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">{unit.summaryAr}</p>
      </header>

      {unit.lessons.length > 1 ? (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label={t("unitLessonsAria")}>
          {unit.lessons.map((lesson, index) => (
            <Button
              key={lesson.slug}
              type="button"
              size="sm"
              role="tab"
              aria-selected={index === activeIndex}
              variant={index === activeIndex ? "default" : "outline"}
              onClick={() => setActiveIndex(index)}
            >
              {index + 1}. {lesson.titleAr}
            </Button>
          ))}
        </div>
      ) : null}

      {activeLesson ? (
        <LessonViewer
          titleAr={activeLesson.titleAr}
          titleEn={activeLesson.titleEn}
          pillarBadge={gradeLabelAr}
          estimatedMinutes={estimateLessonMinutes(activeLesson)}
          blocks={schoolLessonToBlocks(activeLesson, locale)}
          isCompleted={false}
        />
      ) : null}

      <section aria-label={t("unitPracticeAria")} className="space-y-4">
        <PracticePanel subject={subject} unit={unit} />
      </section>

      <div>
        <Button asChild variant="outline" size="sm">
          <Link href={`/school/${subject}`}>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            {t("backToUnits")}
          </Link>
        </Button>
      </div>
    </div>
  );
}
