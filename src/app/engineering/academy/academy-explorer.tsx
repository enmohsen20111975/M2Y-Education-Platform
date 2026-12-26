"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, GraduationCap, Search, Wrench, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useLocale } from "@/components/shared/shell/locale-provider";
import type { AcademyDiscipline } from "@/domains/engineering/academy/types";
import type { AcademyCourseSummary } from "@/domains/engineering/academy/academy-service";
import { academyLabels } from "./academy-labels";

/**
 * Engineering foundation academy explorer (P2-Academy-22 + S1-OPERA): the
 * locale-aware hub header, instant Arabic/English search over course and
 * lesson titles, discipline filter pills, and course cards carrying the
 * Arabic-guide badge and live-tool cross-link count. Pure client-side
 * filtering over a light summaries payload — no server round-trips.
 */

const DISCIPLINE_ORDER: readonly AcademyDiscipline[] = ["electrical", "mechanical", "civil", "chemical", "general"];

export interface AcademyCourseMeta {
  hasGuide: boolean;
  crossLinkCount: number;
}

export interface AcademyContentBadge {
  ar: string;
  en: string;
}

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

function CourseCard({
  summary,
  meta,
  locale,
}: {
  summary: AcademyCourseSummary;
  meta: AcademyCourseMeta;
  locale: string;
}) {
  const labels = academyLabels(locale);
  const course = summary.course;
  const isArabic = locale !== "en";

  return (
    <li>
      <Card className="h-full transition-shadow hover:shadow-md">
        <CardHeader className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{labels.disciplines[course.discipline]}</Badge>
            <Badge variant="outline" className="text-[11px]">{course.levelLabel}</Badge>
            <Badge variant="outline" className="tabular-nums">{course.lessonCount} {labels.lessonsBadge}</Badge>
            <Badge variant="outline" className="tabular-nums">{course.questionCount} {labels.questionsBadge}</Badge>
          </div>
          <CardTitle className="text-lg leading-snug">{isArabic ? course.titleAr : course.titleEn}</CardTitle>
          <CardDescription dir="ltr" className="text-xs">
            {isArabic ? course.titleEn : course.titleAr}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm leading-7 text-muted-foreground">{course.descriptionAr}</p>
          <div className="flex flex-wrap gap-2">
            {meta.hasGuide ? (
              <Badge variant="secondary" className="text-[11px]">
                <BookOpen className="me-1 inline h-3 w-3" aria-hidden="true" />
                {labels.guideBadge}
              </Badge>
            ) : null}
            <Badge variant="outline" className="text-[11px]">
              <Wrench className="me-1 inline h-3 w-3" aria-hidden="true" />
              <span className="tabular-nums">{meta.crossLinkCount}</span> {labels.toolsBadge}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            {Math.round(course.estimatedMinutes / 60)} {labels.hoursSuffix} • {course.sources.length} {labels.sourcesSuffix}
          </p>
          <Button asChild size="sm" className="w-full">
            <Link href={`/engineering/academy/${course.slug}`}>
              {labels.openCourse}
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    </li>
  );
}

export function AcademyExplorer({
  summaries,
  metaBySlug,
  contentBadge,
}: {
  summaries: AcademyCourseSummary[];
  metaBySlug: Record<string, AcademyCourseMeta>;
  contentBadge: AcademyContentBadge;
}) {
  const { locale } = useLocale();
  const labels = academyLabels(locale);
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
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            {labels.hubBadge}
          </Badge>
          <Badge variant="secondary">{contentBadge.ar}</Badge>
          <Badge variant="outline" className="tabular-nums">{summaries.length} {labels.coursesBadge}</Badge>
          <Badge variant="outline" className="tabular-nums">{visibleLessons} {labels.lessonsBadge}</Badge>
          <Badge variant="outline" className="tabular-nums">{visibleQuestions} {labels.questionsBadge}</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{labels.hubTitle}</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">{labels.hubSubtitle}</p>
      </header>

      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center" role="search">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={labels.searchPlaceholder}
              className="ps-9"
              aria-label={labels.searchAria}
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute end-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:text-foreground"
                aria-label={labels.clearSearch}
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
          <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
            {visible.length} / {summaries.length}
          </p>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label={labels.filterAria}>
          <Button
            type="button"
            size="sm"
            variant={discipline === "all" ? "default" : "outline"}
            onClick={() => setDiscipline("all")}
          >
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            {labels.filterAll} ({summaries.length})
          </Button>
          {DISCIPLINE_ORDER.map((key) => (
            <Button
              key={key}
              type="button"
              size="sm"
              variant={discipline === key ? "default" : "outline"}
              onClick={() => setDiscipline(key)}
            >
              {labels.disciplines[key]} ({disciplineCounts.get(key) ?? 0})
            </Button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          {labels.noResults}
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label={labels.hubBadge}>
          {visible.map((summary) => (
            <CourseCard
              key={summary.course.slug}
              summary={summary}
              meta={metaBySlug[summary.course.slug] ?? { hasGuide: false, crossLinkCount: 0 }}
              locale={locale}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
