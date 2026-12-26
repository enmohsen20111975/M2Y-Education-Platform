"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { ClipboardCheck, GraduationCap, RefreshCcw, Search, Target, Timer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { SUBJECT_META } from "../school-ui-helpers";
import type { SchoolSubject } from "@/domains/school/core/types";
import { buildDiagnosticReport } from "@/domains/school/question-bank/diagnostic";
import {
  filterQuestionBankQuestions,
  type QuestionBankQuestionRecord,
} from "@/domains/school/question-bank/types";
import type { QuestionBankOverview, QuestionBankUnitOption } from "@/domains/school/question-bank/question-bank-service";
import { DiagnosticMode, type DiagnosticRun } from "./diagnostic-mode";
import { DiagnosticReportView } from "./diagnostic-report";
import { PracticeMode } from "./practice-mode";
import { useQuestionBankLocale } from "./question-bank-i18n";

type SubjectFilter = "all" | SchoolSubject;
type ScopeFilter = "all" | string;
type Mode = "practice" | "diagnostic";

/** Pure pre-filter resolution from ?subject=&unit= (null-safe during SSR). */
export function resolveQuestionBankPreFilter(
  searchParams: { get(name: string): string | null } | null,
  units: ReadonlyArray<QuestionBankUnitOption>,
): { subject: SubjectFilter; unitSlug: ScopeFilter } {
  const paramSubject = searchParams?.get("subject");
  const paramUnit = searchParams?.get("unit");
  const subject: SubjectFilter = paramSubject === "math" || paramSubject === "physics" ? paramSubject : "all";
  if (paramUnit) {
    const match = units.find((unit) => unit.slug === paramUnit && (subject === "all" || unit.subject === subject));
    if (match) return { subject: match.subject, unitSlug: match.slug };
  }
  return { subject, unitSlug: "all" };
}

/**
 * Question-bank workbench shell (Wave S4-CHROME): reads ?subject=&unit= once
 * per navigation and mounts the workbench with a matching key, so arriving
 * from any lesson lands pre-filtered on that exact unit with zero
 * setState-in-effect cascades (the workbench remounts structurally).
 */
export function QuestionBankView({ overview, questions }: { overview: QuestionBankOverview; questions: QuestionBankQuestionRecord[] }) {
  const searchParams = useSearchParams();
  const preFilter = resolveQuestionBankPreFilter(searchParams, overview.units);
  return (
    <QuestionBankWorkbench
      key={`${preFilter.subject}-${preFilter.unitSlug}`}
      preFilter={preFilter}
      overview={overview}
      questions={questions}
    />
  );
}

function QuestionBankWorkbench({
  preFilter,
  overview,
  questions,
}: {
  preFilter: { subject: SubjectFilter; unitSlug: ScopeFilter };
  overview: QuestionBankOverview;
  questions: QuestionBankQuestionRecord[];
}) {
  const { t } = useQuestionBankLocale();
  const [mode, setMode] = React.useState<Mode>("practice");
  const [subject, setSubject] = React.useState<SubjectFilter>(preFilter.subject);
  const [unitSlug, setUnitSlug] = React.useState<ScopeFilter>(preFilter.unitSlug);
  const [lessonSlug, setLessonSlug] = React.useState<ScopeFilter>("all");
  const [query, setQuery] = React.useState("");
  const [run, setRun] = React.useState<DiagnosticRun | null>(null);

  const filtered = React.useMemo(
    () =>
      filterQuestionBankQuestions(questions, {
        subject: subject === "all" ? null : subject,
        unitSlug: unitSlug === "all" ? null : unitSlug,
        lessonSlug: lessonSlug === "all" ? null : lessonSlug,
        query: query.trim() || null,
      }),
    [questions, subject, unitSlug, lessonSlug, query],
  );

  const unitOptions = React.useMemo(
    () => overview.units.filter((unit) => subject === "all" || unit.subject === subject),
    [overview.units, subject],
  );

  const lessonOptions = React.useMemo(() => {
    const seen = new Map<string, string>();
    for (const question of questions) {
      if (subject !== "all" && question.subject !== subject) continue;
      if (unitSlug !== "all" && question.unitSlug !== unitSlug) continue;
      if (question.lessonSlug && question.lessonTitleAr && !seen.has(question.lessonSlug)) {
        seen.set(question.lessonSlug, question.lessonTitleAr);
      }
    }
    return [...seen.entries()].map(([slug, titleAr]) => ({ slug, titleAr }));
  }, [questions, subject, unitSlug]);

  const hasPreFilter = subject !== "all" || unitSlug !== "all";
  const isPreFilterFromLesson = unitSlug !== "all";

  function handleSubjectChange(next: SubjectFilter) {
    setSubject(next);
    setUnitSlug("all");
    setLessonSlug("all");
  }

  function handleUnitChange(next: ScopeFilter) {
    setUnitSlug(next);
    setLessonSlug("all");
  }

  function handleDiagnosticFinished(finished: DiagnosticRun) {
    setRun(finished);
  }

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge className="gap-1">
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            {t("badgeGradeLabel")}
          </Badge>
          <Badge variant="outline" className="gap-1">
            <ClipboardCheck className="h-3 w-3" aria-hidden="true" />
            {t("badgeBank")}
          </Badge>
          <Badge variant="outline" className="gap-1">
            <Target className="h-3 w-3" aria-hidden="true" />
            {t("badgeDiagnostic")}
          </Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t("pageTitle")}</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">{t("pageSubtitle")}</p>
        <div className="flex flex-wrap gap-2 text-xs">
          <Badge variant="secondary">{overview.totalQuestions} {t("questionsBadge")}</Badge>
          <Badge variant="outline">{overview.totalUnits} {t("unitsBadge")}</Badge>
          <Badge variant="outline">{overview.totalLessons} {t("lessonsBadge")}</Badge>
          <Badge variant="outline">{overview.trickWarningCount} {t("trickBadge")}</Badge>
        </div>
      </header>

      <div className="grid gap-2 sm:grid-cols-2" role="tablist" aria-label={t("modesAria")}>
        <ModeTab active={mode === "practice"} onClick={() => setMode("practice")} icon={<Target className="h-4 w-4" aria-hidden="true" />} label={t("modePractice")} />
        <ModeTab active={mode === "diagnostic"} onClick={() => setMode("diagnostic")} icon={<Timer className="h-4 w-4" aria-hidden="true" />} label={t("modeDiagnostic")} />
      </div>

      {mode === "diagnostic" ? (
        run ? (
          <DiagnosticReportView
            key={`${run.durationMinutes}-${run.questions[0]?.id ?? ""}`}
            report={buildDiagnosticReport(run.questions, run.answers)}
            expired={run.expired}
            onRetake={() => setRun(null)}
          />
        ) : (
          <DiagnosticMode allQuestions={questions} onFinished={handleDiagnosticFinished} />
        )
      ) : (
        <>
          {isPreFilterFromLesson ? (
            <p className="flex flex-wrap items-center gap-2 rounded-lg border border-primary/40 bg-primary/5 p-3 text-sm text-primary">
              {t("prefilteredNotice")}
              <Button type="button" variant="ghost" size="sm" className="h-7 gap-1 px-2 text-xs" onClick={() => { setSubject("all"); setUnitSlug("all"); setLessonSlug("all"); }}>
                <RefreshCcw className="h-3 w-3" aria-hidden="true" />
                {t("clearPrefilter")}
              </Button>
            </p>
          ) : null}

          <Card aria-label={t("filtersTitle")}>
            <CardContent className="grid gap-4 pt-6 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2">
                <Label htmlFor="qb-subject">{t("subjectLabel")}</Label>
                <Select value={subject} onValueChange={(value) => handleSubjectChange(value as SubjectFilter)}>
                  <SelectTrigger id="qb-subject" aria-label={t("subjectLabel")}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("allSubjects")}</SelectItem>
                    {(Object.keys(SUBJECT_META) as SchoolSubject[]).map((key) => (
                      <SelectItem key={key} value={key}>{SUBJECT_META[key].labelAr}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="qb-unit">{t("unitLabel")}</Label>
                <Select value={unitSlug} onValueChange={handleUnitChange}>
                  <SelectTrigger id="qb-unit" aria-label={t("unitLabel")}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("allUnits")}</SelectItem>
                    {unitOptions.map((unit) => (
                      <SelectItem key={unit.slug} value={unit.slug}>{unit.titleAr}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="qb-lesson">{t("lessonLabel")}</Label>
                <Select value={lessonSlug} onValueChange={setLessonSlug}>
                  <SelectTrigger id="qb-lesson" aria-label={t("lessonLabel")}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t("allLessons")}</SelectItem>
                    {lessonOptions.map((lesson) => (
                      <SelectItem key={lesson.slug} value={lesson.slug}>{lesson.titleAr}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="qb-search">{t("searchLabel")}</Label>
                <div className="relative">
                  <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <Input id="qb-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("searchPlaceholder")} className="ps-9" />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span className="font-bold text-foreground">{filtered.length}</span>
            <span>{t("resultsCount")}</span>
            {hasPreFilter || lessonSlug !== "all" || query.trim() ? <Badge variant="secondary">{t("filtersTitle")}</Badge> : null}
          </div>

          <PracticeMode key={`${subject}-${unitSlug}-${lessonSlug}-${query}`} questions={filtered} />
        </>
      )}
    </div>
  );
}

function ModeTab({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-bold transition-colors",
        active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground hover:bg-accent",
      )}
    >
      {icon}
      {label}
    </button>
  );
}
