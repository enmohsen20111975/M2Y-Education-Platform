"use client";

import Link from "next/link";
import { Award, CreditCard, FileQuestion, Layers, Timer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBanner } from "@/components/shared/status-banner";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { AccessRequestCard } from "./access-request-card";
import { CurriculumLessonList } from "./curriculum-lesson-list";
import { useCmrpOverview } from "./use-cmrp-overview";

/**
 * CMRP commercial landing view (public overview + pricing + request-access
 * CTA + 5-pillar curriculum with free-preview vs locked badges). Rendered by
 * /certifications; the learner-focused workspace lives in course-view.tsx.
 */
export function CmrpOverviewView() {
  const { locale, copy } = useLocale();
  const { state, data, error } = useCmrpOverview();

  if (state === "loading") {
    return <StatusBanner state="loading" />;
  }
  if (state === "error" || !data) {
    return <StatusBanner state="error" message={error ?? copy.common.error} />;
  }

  return (
    <div className="space-y-10">
      <section className="rounded-2xl border border-border bg-card p-6 sm:p-10">
        <div className="flex flex-wrap items-center gap-3">
          <Badge>{copy.cmrp.badge}</Badge>
          <Badge variant="outline">{data.exam.questionCount} {copy.common.questions}</Badge>
          <Badge variant="outline">{data.counts.lessons} {copy.cmrp.lessons}</Badge>
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{data.course.titleAr}</h1>
        <p className="mt-1 text-sm font-medium text-muted-foreground" dir="ltr">
          {data.course.titleEn}
        </p>
        <p className="mt-4 max-w-3xl text-base leading-8 text-muted-foreground">{data.course.descriptionAr}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/certifications/cmrp">{copy.cmrp.startLearning}</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/certifications/cmrp/flashcards">
              <Layers className="me-1.5 h-4 w-4" aria-hidden="true" />
              {locale === "ar" ? "البطاقات التعليمية والدفع على المؤشرات" : "Flashcards & KPI Drill"}
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/register">{copy.actions.getStarted}</Link>
          </Button>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-3" aria-label={copy.cmrp.pricingTitle}>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" aria-hidden="true" />
              {copy.cmrp.pricingTitle}
            </CardTitle>
            <CardDescription>{data.pricing.displayPriceAr}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">{copy.cmrp.requestSentHint}</p>
            <ul className="space-y-2">
              {data.pricing.paymentMethods.map((method) => (
                <li key={method.id} className="rounded-lg border border-border p-3">
                  <p className="text-sm font-medium">{method.labelAr}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{method.instructionsAr}</p>
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted-foreground">
              {copy.common.currency}: {data.pricing.currency} — {data.pricing.subscriptionDays} يوم
            </p>
          </CardContent>
        </Card>
        <AccessRequestCard
          pricing={data.pricing}
          access={data.access}
          isAuthenticated={data.isAuthenticated}
        />
      </section>

      <section className="space-y-4" aria-label={copy.cmrp.curriculum}>
        <h2 className="text-xl font-bold">{copy.cmrp.curriculum}</h2>
        <CurriculumLessonList pillars={data.pillars} hasAccess={data.access.hasAccess} />
      </section>

      <section aria-label={copy.cmrp.examTitle}>
        <Card className="border-primary/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-primary" aria-hidden="true" />
              {data.exam.titleAr}
            </CardTitle>
            <CardDescription>{copy.cmrp.examSubtitle}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Timer className="h-4 w-4" aria-hidden="true" />
              {data.exam.durationMin} {copy.common.minutes}
            </span>
            <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <FileQuestion className="h-4 w-4" aria-hidden="true" />
              {data.exam.questionCount} {copy.common.questions}
            </span>
            <span className="text-sm text-muted-foreground">
              {copy.common.passScore}: {data.exam.passScore}%
            </span>
            <Button asChild size="sm" className="ms-auto">
              <Link href="/certifications/cmrp/exam">{copy.cmrp.examCta}</Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
