"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, FlaskConical, GraduationCap, Sigma, PlaySquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBanner, StatusLoadingBlock } from "@/components/shared/status-banner";
import { fetchJson } from "@/lib/http-client";
import type { SchoolSubject } from "@/domains/school/core/types";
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

/**
 * School hub (Wave W6 UI): the free Math & Physics overview fetched from
 * /api/v1/school/curriculum with explicit loading / empty / error states.
 */
export function SchoolHubView() {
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
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            الثانوية العامة — علمي رياضة
          </Badge>
          {overview ? (
            <>
              <Badge variant="outline">{overview.totalUnits} وحدة</Badge>
              <Badge variant="outline">{overview.totalLessons} درس</Badge>
              <Badge variant="outline">{overview.totalPractice} سؤال تدريبي</Badge>
            </>
          ) : null}
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">الرياضيات والفيزياء</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">
          منهج منظم للعلمي رياضة: وحدات ودروس وأمثلة محلولة وتدريبات تفاعلية مصححة على الخادم، مع
          حلابات تفاعلية للرياضيات والفيزياء مربوطة بالمحرك الحسابي الموحد.
        </p>
      </header>

      {state === "loading" ? <StatusLoadingBlock rows={2} /> : null}

      <Link
        href="/school/labs"
        className="group flex items-center justify-between gap-4 rounded-2xl border border-primary/40 bg-primary/5 p-5 transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        aria-label="المعامل التفاعلية للتعلم النشط"
      >
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <FlaskConical className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <p className="text-lg font-bold">المعامل التفاعلية للتعلم النشط</p>
            <p className="text-sm text-muted-foreground">
              راسم دوال بالمماس والجذور والمساحة، ومختبر مقذوفات بمحاكاة حية وشريط طاقة لحظي.
            </p>
          </div>
        </div>
        <ArrowLeft className="h-5 w-5 shrink-0 text-primary transition-transform group-hover:-translate-x-1" aria-hidden="true" />
      </Link>

      <Link
        href="/school/videos"
        className="group flex items-center justify-between gap-4 rounded-2xl border border-primary/40 bg-primary/5 p-5 transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        aria-label="مكتبة الفيديوهات التعليمية وخريطة أولى وثانية ثانوي"
      >
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <PlaySquare className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <p className="text-lg font-bold">مكتبة الفيديوهات التعليمية وخريطة أولى وثانية ثانوي</p>
            <p className="text-sm text-muted-foreground">
              400 درس مرئي منتقى لمدرّسي الثانوية بمشغّل محسّن للخصوصية، خريطة مناهج رسمية (31 كتاباً/506 وحدات)،
              واختبارات سريعة إضافية.
            </p>
          </div>
        </div>
        <ArrowLeft className="h-5 w-5 shrink-0 text-primary transition-transform group-hover:-translate-x-1" aria-hidden="true" />
      </Link>

      {state === "error" ? (
        <StatusBanner
          state="error"
          message={error ?? undefined}
          action={
            <Button type="button" size="sm" variant="outline" onClick={refetch}>
              إعادة المحاولة
            </Button>
          }
        />
      ) : null}

      {state === "ready" && overview && overview.subjects.length === 0 ? (
        <StatusBanner
          state="empty"
          title="لم يُنشر أي مقرر بعد"
          message="سيظهر هنا مقررا الرياضيات والفيزياء فور نشر المناهج."
        />
      ) : null}

      {state === "ready" && overview && overview.subjects.length > 0 ? (
        <ul className="grid gap-6 lg:grid-cols-2" aria-label="مقررات الثانوية">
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
                      <Badge variant="outline" dir="ltr" className="text-xs">
                        {meta.labelEn}
                      </Badge>
                    </div>
                    <CardDescription>{meta.taglineAr}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex flex-wrap gap-2 text-xs">
                      <Badge variant="secondary">{subjectOverview.unitCount} وحدة</Badge>
                      <Badge variant="secondary">{subjectOverview.lessonCount} درس</Badge>
                      <Badge variant="secondary">{subjectOverview.practiceCount} تدريب</Badge>
                    </div>
                    <ul className="space-y-1.5 text-sm text-muted-foreground">
                      {subjectOverview.previewUnits.slice(0, 3).map((unit) => (
                        <li key={unit.slug} className="flex items-center justify-between gap-2">
                          <span>{unit.titleAr}</span>
                          <span className="shrink-0 text-xs">{unit.lessonCount} دروس</span>
                        </li>
                      ))}
                    </ul>
                    <Button asChild className="w-full">
                      <Link href={`/school/${subjectOverview.subject}`}>
                        ابدأ {meta.labelAr}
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
    </div>
  );
}
