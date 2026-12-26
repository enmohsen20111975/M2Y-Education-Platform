"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, BookMarked, FileQuestion, Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { gradePacksTotals, getGradePack } from "@/domains/school/grades/grades-service";
import type { GradePack } from "@/domains/school/grades/grades-types";
import { GRADES_LABELS } from "./grades-labels";
import { UnitStudyPanel } from "./unit-study-panel";

const SUBJECTS = ["math", "physics"] as const;
const GRADES = ["grade10", "grade11"] as const;

/**
 * Grade 10/11 curriculum explorer (Wave S3-EDGE, /school/grades): pick a
 * grade + subject, browse its six unit cards, and open a unit for the deep
 * lesson + instant graded practice. Totals come from the real packs only.
 */
export function GradesExplorer() {
  const { locale } = useLocale();
  const t = GRADES_LABELS[locale];

  const [grade, setGrade] = React.useState<(typeof GRADES)[number]>("grade10");
  const [subject, setSubject] = React.useState<(typeof SUBJECTS)[number]>("math");
  const [openUnitSlug, setOpenUnitSlug] = React.useState<string | null>(null);

  const totals = React.useMemo(() => gradePacksTotals(), []);
  const pack: GradePack = React.useMemo(() => getGradePack(grade, subject), [grade, subject]);
  const openUnit = pack.units.find((unit) => unit.slug === openUnitSlug) ?? null;

  const pick = React.useCallback((nextGrade: string, nextSubject: string) => {
    setGrade(nextGrade as (typeof GRADES)[number]);
    setSubject(nextSubject as (typeof SUBJECTS)[number]);
    setOpenUnitSlug(null);
  }, []);

  return (
    <div className="space-y-8">
      <nav aria-label="breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <Link href="/school" className="hover:text-foreground">{t.breadcrumbSchool}</Link>
        <span aria-hidden="true">/</span>
        <span className="text-foreground">{t.badge}</span>
      </nav>

      <header className="space-y-3">
        <Badge variant="secondary" className="gap-1">
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          {t.badge}
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t.title}</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">{t.subtitle}</p>
        <p className="flex flex-wrap gap-2 text-sm text-muted-foreground" dir="ltr">
          <Badge variant="outline">{totals.packs} packs</Badge>
          <Badge variant="outline">{totals.lessons} lessons</Badge>
          <Badge variant="outline">{totals.questions} questions</Badge>
        </p>
      </header>

      <div className="space-y-3">
        <p className="text-sm font-medium">{t.gradeTab}</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t.gradeTab}>
          {GRADES.map((candidate) => (
            <Button
              key={candidate}
              size="sm"
              variant={grade === candidate ? "default" : "outline"}
              aria-pressed={grade === candidate}
              onClick={() => pick(candidate, subject)}
            >
              {t[candidate]}
            </Button>
          ))}
        </div>
        <p className="text-sm font-medium">{t.subjectTab}</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t.subjectTab}>
          {SUBJECTS.map((candidate) => (
            <Button
              key={candidate}
              size="sm"
              variant={subject === candidate ? "default" : "outline"}
              aria-pressed={subject === candidate}
              onClick={() => pick(grade, candidate)}
            >
              {candidate === "math" ? t.subjectMath : t.subjectPhysics}
            </Button>
          ))}
        </div>
      </div>

      {openUnit ? (
        <UnitStudyPanel pack={pack} unit={openUnit} onBack={() => setOpenUnitSlug(null)} />
      ) : (
        <section className="space-y-4" aria-label={t.unitsTitle}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3">
            <h2 className="text-xl font-bold tracking-tight">{t.unitsTitle}</h2>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">{pack.units.length} {t.unitsBadge}</Badge>
              <Badge variant="outline">
                {pack.units.reduce((sum, unit) => sum + unit.lessons.length, 0)} {t.lessonsBadge}
              </Badge>
              <Badge variant="outline">
                {pack.units.reduce((sum, unit) => sum + unit.practice.length, 0)} {t.questionsBadge}
              </Badge>
              <Badge variant="secondary" className="gap-1">
                <BookMarked className="h-3 w-3" aria-hidden="true" />
                {t.yearBadge} {pack.curriculumYear}
              </Badge>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">{t.unitsHint}</p>
          <ul className="grid gap-4 md:grid-cols-2" aria-label={t.unitsTitle}>
            {pack.units.map((unit) => (
              <li key={unit.slug}>
                <Card className="h-full transition-shadow hover:shadow-md">
                  <CardHeader className="space-y-1.5">
                    <CardTitle className="text-lg">{unit.titleAr}</CardTitle>
                    <CardDescription dir="ltr" className="text-xs">
                      {unit.titleEn}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-sm leading-7 text-muted-foreground">{unit.summaryAr}</p>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className="gap-1">
                        <BookMarked className="h-3 w-3" aria-hidden="true" />
                        {unit.lessons.length} {t.lessonsBadge}
                      </Badge>
                      <Badge variant="outline" className="gap-1">
                        <FileQuestion className="h-3 w-3" aria-hidden="true" />
                        {unit.practice.length} {t.questionsBadge}
                      </Badge>
                    </div>
                    <Button size="sm" variant="secondary" className="gap-1.5" onClick={() => setOpenUnitSlug(unit.slug)}>
                      {t.openUnit}
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
