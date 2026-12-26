"use client";

import * as React from "react";
import { ChevronDown, ChevronLeft, Layers, Library } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { listGradeOutlines, type OutlineBook, type OutlineSubject, type SchoolGrade } from "@/domains/school/media/media-service";
import { OUTLINE_SUBJECT_LABELS, useSchoolLocale } from "@/lib/school-i18n";

const GRADE_KEYS: Record<SchoolGrade, "grade10" | "grade11"> = { "grade-10": "grade10", "grade-11": "grade11" };

function countBookLessons(book: OutlineBook): number {
  return book.units.reduce((sum, unit) => sum + unit.lessons.length, 0);
}

function BookBlock({ book }: { book: OutlineBook }) {
  const { t } = useSchoolLocale();
  const [open, setOpen] = React.useState(false);
  return (
    <li className="rounded-lg border">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-start"
        aria-expanded={open}
        onClick={() => setOpen((previous) => !previous)}
      >
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold" dir="auto">
            {book.title}
          </span>
          <span className="text-xs text-muted-foreground">
            {book.units.length} {t("unitsOfWord")} · {countBookLessons(book)} {t("lessonsCountWord")} · {book.totalPages} {t("pagesWord")}
          </span>
        </span>
        {open ? (
          <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
      </button>
      {open ? (
        <div className="space-y-3 border-t px-3 py-3">
          {book.units.map((unit) => (
            <div key={unit.unitId} className="rounded-md bg-muted/40 p-3">
              <p className="text-sm font-semibold" dir="auto">
                {t("unitPrefix")} {unit.unitNumber}: {unit.title}
              </p>
              {unit.lessons.length > 0 ? (
                <ul className="mt-2 space-y-1">
                  {unit.lessons.map((lesson) => (
                    <li key={lesson.lessonId} className="flex items-baseline gap-2 text-sm text-muted-foreground">
                      <span className="shrink-0 rounded bg-background px-1.5 py-0.5 font-mono text-xs text-foreground" dir="ltr">
                        {lesson.code || "—"}
                      </span>
                      <span dir="auto" className="min-w-0">
                        {lesson.title}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-muted-foreground">{t("noLessonsInUnit")}</p>
              )}
            </div>
          ))}
        </div>
      ) : null}
    </li>
  );
}

function SubjectBlock({ subject }: { subject: OutlineSubject }) {
  const { t, locale } = useSchoolLocale();
  const [open, setOpen] = React.useState(false);
  const totalLessons = subject.books.reduce((sum, book) => sum + countBookLessons(book), 0);
  return (
    <Card>
      <CardHeader className="space-y-1.5 p-4">
        <button
          type="button"
          className="flex w-full items-center justify-between gap-2 text-start"
          aria-expanded={open}
          onClick={() => setOpen((previous) => !previous)}
        >
          <CardTitle className="flex items-center gap-2 text-base">
            <Layers className="h-4 w-4 text-primary" aria-hidden="true" />
            {OUTLINE_SUBJECT_LABELS[subject.subject]?.[locale] ?? subject.labelAr}
            <Badge variant="outline">
              {subject.books.length} {t("booksCount")}
            </Badge>
            <Badge variant="secondary">
              {totalLessons} {t("lessonsCountWord")}
            </Badge>
          </CardTitle>
          {open ? (
            <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
        </button>
      </CardHeader>
      {open ? (
        <CardContent className="p-4 pt-0">
          <ul className="space-y-2">
            {subject.books.map((book) => (
              <BookBlock key={book.bookId} book={book} />
            ))}
          </ul>
        </CardContent>
      ) : null}
    </Card>
  );
}

/**
 * Outlines tab (P2-SCHOOL-VIDEOS-AND-GRADES): expandable Grade 10 & 11
 * subject → book → unit → lesson maps from the official outline harvest.
 */
export function OutlinesTab({ grades }: { grades: readonly SchoolGrade[] }) {
  const { t } = useSchoolLocale();
  const [grade, setGrade] = React.useState<SchoolGrade>("grade-10");
  const gradeOutlines = React.useMemo(() => listGradeOutlines(grade), [grade]);
  const active = gradeOutlines[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="اختيار الصف">
        {grades.map((gradeOption) => (
          <Button
            key={gradeOption}
            type="button"
            size="sm"
            variant={grade === gradeOption ? "default" : "outline"}
            aria-pressed={grade === gradeOption}
            onClick={() => setGrade(gradeOption)}
          >
            <Library className="h-4 w-4" aria-hidden="true" />
            {t("gradeMapOf")} {t(GRADE_KEYS[gradeOption])}
          </Button>
        ))}
      </div>

      {active ? (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {t("outlinesIntro")} ({active.subjects.length})
          </p>
          <div className="grid gap-4 lg:grid-cols-2">
            {active.subjects.map((subject) => (
              <SubjectBlock key={subject.subject} subject={subject} />
            ))}
          </div>
        </div>
      ) : (
        <p className="rounded-md border bg-muted/40 px-4 py-6 text-center text-sm text-muted-foreground">{t("noOutlines")}</p>
      )}
    </div>
  );
}
