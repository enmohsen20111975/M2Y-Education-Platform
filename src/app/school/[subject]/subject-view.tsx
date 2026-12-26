"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, ClipboardCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBanner, StatusLoadingBlock } from "@/components/shared/status-banner";
import { fetchJson } from "@/lib/http-client";
import type { SchoolSubject, SchoolUnit } from "@/domains/school/core/types";
import { SUBJECT_META } from "../school-ui-helpers";
import { SCHOOL_SUBJECT_LABELS, SCHOOL_SUBJECT_TAGLINES, useSchoolLocale } from "@/lib/school-i18n";
import { MathSolvers } from "./solvers/math-solvers";
import { PhysicsSolvers } from "./solvers/physics-solvers";

interface SubjectCurriculum {
  subject: SchoolSubject;
  gradeLabelAr: string;
  units: SchoolUnit[];
}

/**
 * Subject workspace (Wave W6 UI): the validated curriculum fetched from
 * /api/v1/school/subjects/[subject] plus the interactive Math/Physics
 * solvers composed directly from the canonical W6 solver modules.
 */
export function SubjectView({ subject }: { subject: SchoolSubject }) {
  const { t, locale } = useSchoolLocale();
  const meta = SUBJECT_META[subject];
  const subjectLabel = SCHOOL_SUBJECT_LABELS[subject][locale];
  const subjectTagline = SCHOOL_SUBJECT_TAGLINES[subject][locale];
  const [state, setState] = React.useState<"loading" | "ready" | "error">("loading");
  const [curriculum, setCurriculum] = React.useState<SubjectCurriculum | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [reloadToken, setReloadToken] = React.useState(0);

  const refetch = React.useCallback(() => {
    setState("loading");
    setReloadToken((token) => token + 1);
  }, []);

  React.useEffect(() => {
    let active = true;
    fetchJson<SubjectCurriculum>(`/api/v1/school/subjects/${subject}`)
      .then((payload) => {
        if (!active) return;
        setCurriculum(payload);
        setState("ready");
      })
      .catch((caught: unknown) => {
        if (!active) return;
        setError(caught instanceof Error ? caught.message : null);
        setState("error");
      });
    return () => {
      active = false;
    };
  }, [subject, reloadToken]);

  const lessonCount = curriculum?.units.reduce((sum, unit) => sum + unit.lessons.length, 0) ?? 0;
  const practiceCount = curriculum?.units.reduce((sum, unit) => sum + unit.practice.length, 0) ?? 0;

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>
            {meta.subject === "math" ? (
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {subjectLabel}
          </Badge>
          {curriculum ? (
            <>
              <Badge variant="outline">
                {curriculum.units.length} {t("unitsWord")}
              </Badge>
              <Badge variant="outline">
                {lessonCount} {t("lessonsWord")}
              </Badge>
              <Badge variant="outline">
                {practiceCount} {t("drillsWord")}
              </Badge>
            </>
          ) : null}
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{subjectLabel}</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">{subjectTagline}</p>
        {curriculum ? (
          <p className="text-sm text-muted-foreground">{curriculum.gradeLabelAr}</p>
        ) : null}
      </header>

      {state === "loading" ? <StatusLoadingBlock rows={3} /> : null}

      {state === "error" ? (
        <StatusBanner
          state="error"
          message={error ?? undefined}
          action={
            <Button type="button" size="sm" variant="outline" onClick={refetch}>
              {t("retry")}
            </Button>
          }
        />
      ) : null}

      {state === "ready" && curriculum && curriculum.units.length === 0 ? (
        <StatusBanner state="empty" title={t("noUnitsYet")} />
      ) : null}

      {state === "ready" && curriculum && curriculum.units.length > 0 ? (
        <Tabs defaultValue="units" className="w-full">
          <TabsList aria-label={t("curriculumTabsAria")}>
            <TabsTrigger value="units">{t("unitsTab")}</TabsTrigger>
            <TabsTrigger value="solvers">{t("solversTab")}</TabsTrigger>
          </TabsList>

          <TabsContent value="units" className="mt-6">
            <ul className="grid gap-4 md:grid-cols-2" aria-label={t("unitsListAria")}>
              {curriculum.units.map((unit) => (
                <li key={unit.slug}>
                  <Card className="h-full transition-shadow hover:shadow-md">
                    <CardHeader>
                      <CardTitle className="text-lg">{unit.titleAr}</CardTitle>
                      <CardDescription dir="ltr" className="text-xs">
                        {unit.titleEn}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm leading-7 text-muted-foreground">{unit.summaryAr}</p>
                      <div className="flex flex-wrap gap-2 text-xs">
                        <Badge variant="secondary">
                          {unit.lessons.length} {t("lessonsCountBadge")}
                        </Badge>
                        <Badge variant="secondary">
                          {unit.practice.length} {t("drillsCountBadge")}
                        </Badge>
                      </div>
                      <Button asChild size="sm" className="w-full">
                        <Link href={`/school/${subject}/${unit.slug}`}>
                          {t("openUnit")}
                          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ul>
          </TabsContent>

          <TabsContent value="solvers" className="mt-6">
            {subject === "math" ? <MathSolvers /> : <PhysicsSolvers />}
          </TabsContent>
        </Tabs>
      ) : null}
    </div>
  );
}
