"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, GraduationCap, Search, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ACADEMY_DISCIPLINES, type AcademyDiscipline } from "@/domains/engineering/academy/types";
import type { AcademyCourseSummary } from "@/domains/engineering/academy/academy-service";

/**
 * Engineering foundation academy explorer (P2-Academy-22): instant Arabic/
 * English search over course + lesson titles, discipline filter pills and
 * live lesson/quiz counts for the full 22-course curriculum. Pure client-side
 * filtering over a light summaries payload — no server round-trips.
 */

const DISCIPLINE_LABELS: Record<AcademyDiscipline, string> = {
  electrical: "كهرباء وتحكم",
  mechanical: "ميكانيكا وحرارة",
  civil: "مدني وإنشاءات",
  chemical: "كيمياء ومواد",
  general: "أساسيات",
};

const DISCIPLINE_ORDER: readonly AcademyDiscipline[] = ["electrical", "mechanical", "civil", "chemical", "general"];

function normalizeArabic(text: string): string {
  return text
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[\u064B-\u0652\u0640]/g, "") // diacritics & tatweel
    .trim();
}

function courseMatches(summary: AcademyCourseSummary, query: string): boolean {
  if (!query) return true;
  const q = normalizeArabic(query);
  const haystacks = [
    summary.course.titleAr,
    summary.course.titleEn,
    summary.course.descriptionAr,
    ...summary.lessonTitlesAr,
    ...summary.lessonTitlesEn,
  ];
  return haystacks.some((hay) => normalizeArabic(hay).includes(q));
}

function CourseCard({ summary }: { summary: AcademyCourseSummary }) {
  const course = summary.course;
  return (
    <li>
      <Card className="h-full transition-shadow hover:shadow-md">
        <CardHeader className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{DISCIPLINE_LABELS[course.discipline]}</Badge>
            <Badge variant="outline">{course.levelLabel}</Badge>
            <Badge variant="outline" className="tabular-nums">{course.lessonCount} دروس</Badge>
            <Badge variant="outline" className="tabular-nums">{course.questionCount} سؤال</Badge>
          </div>
          <CardTitle className="text-lg leading-snug">{course.titleAr}</CardTitle>
          <CardDescription dir="ltr" className="text-xs">
            {course.titleEn}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm leading-7 text-muted-foreground">{course.descriptionAr}</p>
          <p className="text-xs text-muted-foreground">
            <BookOpen className="me-1 inline h-3 w-3" aria-hidden="true" />
            {Math.round(course.estimatedMinutes / 60)} ساعات تقريباً • {course.sources.length} مراجع أكاديمية
          </p>
          <Button asChild size="sm" className="w-full">
            <Link href={`/engineering/academy/${course.slug}`}>
              افتح الدورة
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    </li>
  );
}

export function AcademyExplorer({ summaries }: { summaries: AcademyCourseSummary[] }) {
  const [query, setQuery] = React.useState("");
  const [discipline, setDiscipline] = React.useState<AcademyDiscipline | "all">("all");

  const disciplineCounts = React.useMemo(() => {
    const counts = new Map<AcademyDiscipline, number>();
    for (const summary of summaries) {
      counts.set(summary.course.discipline, (counts.get(summary.course.discipline) ?? 0) + 1);
    }
    return counts;
  }, [summaries]);

  const visible = React.useMemo(
    () =>
      summaries.filter(
        (summary) =>
          (discipline === "all" || summary.course.discipline === discipline) && courseMatches(summary, query),
      ),
    [summaries, discipline, query],
  );

  const visibleLessons = visible.reduce((sum, summary) => sum + summary.course.lessonCount, 0);
  const visibleQuestions = visible.reduce((sum, summary) => sum + summary.course.questionCount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center" role="search">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="ابحث في الدورات والدروس: برنولي، PID، تروس، Phase Diagrams…"
            className="ps-9"
            aria-label="بحث في دورات الأكاديمية والدروس"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute end-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:text-foreground"
              aria-label="مسح البحث"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
        <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
          {visible.length} / {summaries.length} دورة • {visibleLessons} درس • {visibleQuestions} سؤال
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="تصفية حسب التخصص">
        <Button
          type="button"
          size="sm"
          variant={discipline === "all" ? "default" : "outline"}
          onClick={() => setDiscipline("all")}
        >
          <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
          الكل ({summaries.length})
        </Button>
        {DISCIPLINE_ORDER.map((key) => (
          <Button
            key={key}
            type="button"
            size="sm"
            variant={discipline === key ? "default" : "outline"}
            onClick={() => setDiscipline(key)}
          >
            {DISCIPLINE_LABELS[key]} ({disciplineCounts.get(key) ?? 0})
          </Button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          لا توجد دورات مطابقة لبحثك — جرّب كلمة أخرى مثل «تحكم» أو «تربة» أو «Fatigue».
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="قائمة الدورات">
          {visible.map((summary) => (
            <CourseCard key={summary.course.slug} summary={summary} />
          ))}
        </ul>
      )}
    </div>
  );
}

export { DISCIPLINE_LABELS, ACADEMY_DISCIPLINES };
