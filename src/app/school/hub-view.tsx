"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, FlaskConical, GraduationCap, Layers, Sigma, Video } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBanner, StatusLoadingBlock } from "@/components/shared/status-banner";
import { fetchJson } from "@/lib/http-client";
import type { SchoolSubject } from "@/domains/school/core/types";
import { useSchoolLocale } from "@/lib/school-i18n";
import { SUBJECT_META } from "./school-ui-helpers";

interface SubjectOverview {
  subject: SchoolSubject;
  gradeLabelAr: string;
  unitCount: number;
  lessonCount: number;
  practiceCount: number;
  previewUnits: Array<{ slug: string; titleAr: string; lessonCount: number }>;
}

interface CurriculumOverview {
  subjects: SubjectOverview[];
  totalUnits: number;
  totalLessons: number;
  totalPractice: number;
}

function PillarHeading({ badge, title, desc }: { badge: string; title: string; desc: string }) {
  return (
    <div className="space-y-1.5 border-b border-border/60 pb-3">
      <div className="flex items-center gap-2">
        <Badge variant="secondary" className="gap-1">
          <Layers className="h-3 w-3" aria-hidden="true" />
          {badge}
        </Badge>
        <h2 className="text-xl font-bold tracking-tight">{title}</h2>
      </div>
      <p className="max-w-3xl text-sm leading-7 text-muted-foreground">{desc}</p>
    </div>
  );
}

function EntryLinkCard({ href, aria, title, desc, icon }: { href: string; aria: string; title: string; desc: string; icon: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between gap-4 rounded-2xl border border-primary/40 bg-primary/5 p-5 transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      aria-label={aria}
    >
      <div className="flex items-center gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">{icon}</span>
        <div className="space-y-1">
          <p className="text-lg font-bold">{title}</p>
          <p className="text-sm text-muted-foreground">{desc}</p>
        </div>
      </div>
      <ArrowLeft className="h-5 w-5 shrink-0 text-primary transition-transform group-hover:-translate-x-1" aria-hidden="true" />
    </Link>
  );
}

/**
 * School hub (S1-FOX): bilingual three-pillar learning hub — (1) deep
 * curriculum & server-graded practice, (2) video academy & grade 10/11 maps,
 * (3) the four interactive labs — fetched from /api/v1/school/curriculum.
 */
export function SchoolHubView() {
  const { t } = useSchoolLocale();
  const [state, setState] = React.useState<"loading" | "ready" | "error">("loading");
  const [overview, setOverview] = React.useState<CurriculumOverview | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [reloadToken, setReloadToken] = React.useState(0);

  const refetch = React.useCallback(() => {
    setState("loading");
    setReloadToken((token) => token + 1);
  }, []);

  React.useEffect(() => {
    let active = true;
    fetchJson<CurriculumOverview>("/api/v1/school/curriculum")
      .then((payload) => {
        if (!active) return;
        setOverview(payload);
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
  }, [reloadToken]);

  return (
    <div className="space-y-10">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            {t("hubBadge")}
          </Badge>
          {overview ? (
            <>
              <Badge variant="outline">
                {overview.totalUnits} {t("unitsWord")}
              </Badge>
              <Badge variant="outline">
                {overview.totalLessons} {t("lessonsWord")}
              </Badge>
              <Badge variant="outline">
                {overview.totalPractice} {t("drillsWord")}
              </Badge>
            </>
          ) : null}
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t("hubTitle")}</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">{t("hubSubtitle")}</p>
      </header>

      {state === "loading" ? <StatusLoadingBlock rows={2} /> : null}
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
      {state === "ready" && overview && overview.subjects.length === 0 ? (
        <StatusBanner state="empty" title={t("hubEmptyTitle")} message={t("hubEmptyMsg")} />
      ) : null}

      <section className="space-y-5" aria-label={t("pillar1Title")}>
        <PillarHeading badge={t("pillar1Badge")} title={t("pillar1Title")} desc={t("pillar1Desc")} />
        {overview && overview.subjects.length > 0 ? (
          <ul className="grid gap-6 lg:grid-cols-2" aria-label={t("subjectsAria")}>
            {overview.subjects.map((subjectOverview) => {
              const meta = SUBJECT_META[subjectOverview.subject];
              return (
                <li key={subjectOverview.subject}>
                  <Card className="h-full">
                    <CardHeader>
                      <div className="flex items-center gap-2">
                        {meta.subject === "math" ? (
                          <Sigma className="h-5 w-5 text-primary" aria-hidden="true" />
                        ) : (
                          <BookOpen className="h-5 w-5 text-primary" aria-hidden="true" />
                        )}
                        <CardTitle className="text-xl">{meta.labelAr}</CardTitle>
                        <bdi dir="ltr">
                          <Badge variant="outline" dir="ltr" className="text-xs">
                            {meta.labelEn}
                          </Badge>
                        </bdi>
                      </div>
                      <CardDescription>{meta.taglineAr}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex flex-wrap gap-2 text-xs">
                        <Badge variant="secondary">
                          {subjectOverview.unitCount} {t("unitsWord")}
                        </Badge>
                        <Badge variant="secondary">
                          {subjectOverview.lessonCount} {t("lessonsWord")}
                        </Badge>
                        <Badge variant="secondary">
                          {subjectOverview.practiceCount} {t("drillsWord")}
                        </Badge>
                      </div>
                      <ul className="space-y-1.5 text-sm text-muted-foreground">
                        {subjectOverview.previewUnits.slice(0, 3).map((unit) => (
                          <li key={unit.slug} className="flex items-center justify-between gap-2">
                            <span>{unit.titleAr}</span>
                            <span className="shrink-0 text-xs">
                              {unit.lessonCount} {t("lessonsWord")}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <Button asChild className="w-full">
                        <Link href={`/school/${subjectOverview.subject}`}>
                          {t("startSubject")} {meta.labelAr}
                          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                </li>
              );
            })}
          </ul>
        ) : null}
      </section>

      <section className="space-y-5" aria-label={t("pillar2Title")}>
        <PillarHeading badge={t("pillar2Badge")} title={t("pillar2Title")} desc={t("pillar2Desc")} />
        <EntryLinkCard
          href="/school/videos"
          aria={t("videosCardAria")}
          title={t("videosCardTitle")}
          desc={t("videosCardDesc")}
          icon={<Video className="h-6 w-6" aria-hidden="true" />}
        />
      </section>

      <section className="space-y-5" aria-label={t("pillar3Title")}>
        <PillarHeading badge={t("pillar3Badge")} title={t("pillar3Title")} desc={t("pillar3Desc")} />
        <EntryLinkCard
          href="/school/labs"
          aria={t("labsCardAria")}
          title={t("labsCardTitle")}
          desc={t("labsCardDesc")}
          icon={<FlaskConical className="h-6 w-6" aria-hidden="true" />}
        />
      </section>
    </div>
  );
}
