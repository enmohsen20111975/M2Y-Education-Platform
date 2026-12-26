"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, BookOpenCheck, GraduationCap, Layers, PenTool, RefreshCw, Route, TimerReset } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { MASTERY_LABELS } from "@/domains/school/question-bank/types";
import type { DiagnosticReport as DiagnosticReportData } from "@/domains/school/question-bank/diagnostic";
import { formatScorePct } from "../school-ui-helpers";
import { accuracyBarWidth, MASTERY_BADGE_CLASS } from "./ui-helpers";
import { useQuestionBankLocale } from "./question-bank-i18n";

/**
 * Pinpoint weakness diagnostic report (Wave S4-CHROME): overall score, every
 * unit graded & classified (Strong ≥80% / Needs Review 50–79% / Weakness <50%),
 * weakest lessons per unit, and the actionable remedial plan linking each
 * hotspot to its exact lesson page, visual cheat sheet, Foundations bootcamp
 * and pre-filtered targeted practice.
 */
export function DiagnosticReportView({
  report,
  expired,
  onRetake,
}: {
  report: DiagnosticReportData;
  expired: boolean;
  onRetake: () => void;
}) {
  const { t, locale } = useQuestionBankLocale();
  const strongCount = report.units.filter((unit) => unit.mastery === "strong").length;

  return (
    <div className="space-y-6">
      <Card className="border-primary/40">
        <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
          <div className="space-y-1.5">
            <CardTitle className="text-lg">{t("reportTitle")}</CardTitle>
            <p className="text-sm text-muted-foreground">
              {t("reportAnswered")} {report.answered} {t("questionOf")} {report.total} — {t("reportCorrect")} {report.correct}.
              {expired ? ` (${t("timeExpired")})` : ""}
            </p>
            <p className="text-xs text-muted-foreground">{t("reportUnansweredNote")}</p>
          </div>
          <Badge variant="default" className="shrink-0 text-base">
            <bdi dir="ltr">{formatScorePct(report.scorePct)}</bdi> — {t("reportScore")}
          </Badge>
        </CardHeader>
      </Card>

      <section className="space-y-3" aria-label={t("unitsBreakdown")}>
        <h3 className="flex items-center gap-2 text-lg font-bold">
          <Layers className="h-4 w-4" aria-hidden="true" />
          {t("unitsBreakdown")}
        </h3>
        <ul className="grid gap-3 lg:grid-cols-2">
          {report.units.map((unit) => (
            <li key={`${unit.subject}-${unit.unitSlug}`}>
              <Card className="h-full">
                <CardContent className="space-y-3 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-bold leading-7">{unit.unitTitleAr}</h4>
                    <Badge variant="outline" className={MASTERY_BADGE_CLASS[unit.mastery]}>
                      {MASTERY_LABELS[unit.mastery][locale]}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted" role="presentation">
                      <div
                        className={cn(
                          "h-full rounded-full",
                          unit.mastery === "strong" && "bg-emerald-600",
                          unit.mastery === "needs-review" && "bg-amber-500",
                          unit.mastery === "weakness-hotspot" && "bg-rose-600",
                        )}
                        style={{ width: accuracyBarWidth(unit.accuracyPct) }}
                      />
                    </div>
                    <bdi dir="ltr" className="w-14 shrink-0 text-end text-sm font-bold">
                      {formatScorePct(unit.accuracyPct)}
                    </bdi>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {unit.correct} / {unit.total} — {t("accuracyWord")} <bdi dir="ltr">{formatScorePct(unit.accuracyPct)}</bdi>
                  </p>
                  {unit.lessons.filter((lesson) => lesson.mastery !== "strong").length > 0 ? (
                    <div className="space-y-1.5 border-t border-border pt-2">
                      <p className="text-xs font-bold text-muted-foreground">{t("lessonsBreakdown")}</p>
                      <ul className="space-y-1">
                        {unit.lessons
                          .filter((lesson) => lesson.mastery !== "strong")
                          .map((lesson) => (
                            <li key={lesson.lessonSlug} className="flex items-center justify-between gap-2 text-xs">
                              <span className="leading-6">{lesson.lessonTitleAr}</span>
                              <Badge variant="outline" className={cn("shrink-0 text-[10px]", MASTERY_BADGE_CLASS[lesson.mastery])}>
                                <bdi dir="ltr">{formatScorePct(lesson.accuracyPct)}</bdi>
                              </Badge>
                            </li>
                          ))}
                      </ul>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3" aria-label={t("remedialTitle")}>
        <h3 className="flex items-center gap-2 text-lg font-bold">
          <Route className="h-4 w-4" aria-hidden="true" />
          {t("remedialTitle")}
        </h3>
        <p className="text-sm text-muted-foreground">{t("remedialHint")}</p>
        {report.remedialPlan.length === 0 ? (
          <Card className="border-emerald-600/40 bg-emerald-600/5">
            <CardContent className="space-y-3 p-6 text-center">
              <p className="flex items-center justify-center gap-2 text-lg font-bold text-emerald-700 dark:text-emerald-400">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
                {t("noWeaknessTitle")}
              </p>
              <p className="text-sm text-muted-foreground">
                {strongCount} / {report.units.length} {t("strongLabel")} — {t("noWeaknessHint")}
              </p>
              <Button asChild variant="outline" size="sm" className="mx-auto gap-1.5">
                <Link href="/school/exams">
                  <TimerReset className="h-3.5 w-3.5" aria-hidden="true" />
                  {t("remedialExams")}
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <ol className="space-y-3">
            {report.remedialPlan.map((action, index) => (
              <li key={`${action.subject}-${action.unitSlug}`}>
                <Card className={cn("h-full", action.mastery === "weakness-hotspot" && "border-rose-600/40")}>
                  <CardContent className="space-y-3 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-bold leading-7">
                        <span className="text-muted-foreground">{index + 1}.</span> {action.unitTitleAr}
                      </h4>
                      <Badge variant="outline" className={MASTERY_BADGE_CLASS[action.mastery]}>
                        {action.masteryLabelAr} — <bdi dir="ltr">{formatScorePct(action.accuracyPct)}</bdi>
                      </Badge>
                    </div>
                    {action.weakestLessonTitleAr ? (
                      <p className="text-xs text-muted-foreground">
                        {t("remedialWeakestLesson")} {action.weakestLessonTitleAr}
                      </p>
                    ) : null}
                    <div className="grid gap-2 sm:grid-cols-2">
                      <RemedialLink href={action.lessonHref} icon={<BookOpenCheck className="h-3.5 w-3.5" aria-hidden="true" />} label={t("remedialLesson")} />
                      <RemedialLink href={action.practiceHref} icon={<PenTool className="h-3.5 w-3.5" aria-hidden="true" />} label={t("remedialPractice")} />
                      <RemedialLink href={action.cheatsheetHref} icon={<Layers className="h-3.5 w-3.5" aria-hidden="true" />} label={t("remedialCheat")} />
                      <RemedialLink href={action.foundationsHref} icon={<Route className="h-3.5 w-3.5" aria-hidden="true" />} label={t("remedialFoundations")} />
                    </div>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ol>
        )}
      </section>

      <div>
        <Button type="button" variant="outline" onClick={onRetake} className="gap-2">
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          {t("retakeDiagnostic")}
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

function RemedialLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Button asChild variant="outline" size="sm" className="h-auto justify-start gap-2 py-2 font-normal">
      <Link href={href}>
        {icon}
        <span className="leading-6">{label}</span>
      </Link>
    </Button>
  );
}
