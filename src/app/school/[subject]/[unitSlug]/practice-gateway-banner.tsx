"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ClipboardList, FileQuestion, ListChecks, PenLine, Timer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { SchoolSubject, SchoolUnit } from "@/domains/school/core/types";
import { useSchoolLocale } from "@/lib/school-i18n";

/**
 * Practice gateway banner (Wave S4-CHROME): the ONLY practice entry point on
 * the unit study surface. The lesson page stays a pure explanation + worked-
 * examples reading flow (owner decision 2026-12-26 — "فصل تام بين صفحة الشرح
 * وبين جناح بنك الأسئلة"), and every drill/exam need is routed to the
 * dedicated wings: /school/question-bank (targeted practice + timed
 * diagnostics), /school/essay-bank (dual-method problems) and /school/exams
 * (timed mock exams). Question-bank links carry ?subject&unit so the bank
 * lands pre-filtered on this exact unit.
 */
export function PracticeGatewayBanner({ subject, unit }: { subject: SchoolSubject; unit: SchoolUnit }) {
  const { t } = useSchoolLocale();
  const questionBankHref = `/school/question-bank?subject=${subject}&unit=${unit.slug}`;

  return (
    <Card
      aria-label={t("practiceGatewayAria")}
      className="border-primary/40 bg-gradient-to-br from-primary/5 via-background to-primary/10"
    >
      <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <ListChecks className="h-6 w-6 text-primary" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="secondary" className="text-[10px]">{t("studyBadge")}</Badge>
              <Badge variant="outline" className="text-[10px]">{t("examplesBadge")}</Badge>
            </div>
            <h2 className="text-lg font-bold leading-7">{t("practiceGatewayTitle")}</h2>
            <p className="max-w-xl text-sm leading-7 text-muted-foreground">{t("practiceGatewayDesc")}</p>
          </div>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:min-w-72">
          <Button asChild size="lg" className="gap-2">
            <Link href={questionBankHref}>
              <FileQuestion className="h-4 w-4" aria-hidden="true" />
              <span className="flex-1 text-start">
                {t("practiceGatewayBank")}
                <span className="block text-xs font-normal opacity-80">{t("practiceGatewayBankSub")}</span>
              </span>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
          <div className="grid grid-cols-2 gap-2">
            <Button asChild variant="outline" size="sm" className="h-auto gap-1.5 py-2">
              <Link href="/school/essay-bank">
                <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="text-start">
                  {t("practiceGatewayEssays")}
                  <span className="block text-[10px] font-normal text-muted-foreground">{t("practiceGatewayEssaysSub")}</span>
                </span>
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="h-auto gap-1.5 py-2">
              <Link href="/school/exams">
                <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="text-start">
                  {t("practiceGatewayExams")}
                  <span className="block text-[10px] font-normal text-muted-foreground">{t("practiceGatewayExamsSub")}</span>
                </span>
              </Link>
            </Button>
          </div>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <ClipboardList className="h-3 w-3" aria-hidden="true" />
            {t("practiceGatewayHint")}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
