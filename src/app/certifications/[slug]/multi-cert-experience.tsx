"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CircleDashed, Clock3, ListChecks, Sparkles, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBanner } from "@/components/shared/status-banner";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { apiErrorMessage, fetchJson } from "@/lib/http-client";
import type {
  MultiCertOverviewPayload,
  MultiCertStudyAidsPayload,
} from "@/app/api/v1/certifications/[slug]/payload-types";
import type { CertificationLanguageProfile } from "@/domains/certifications/language-profile-copy";
import { UpgradeCard } from "./upgrade-card";
import { ContentLanguageBadge } from "../content-language-badge";
import { OverviewTab } from "./tabs/overview-tab";
import { LessonsTab } from "./tabs/lessons-tab";
import { ExamTab } from "./tabs/exam-tab";
import { FlashcardsTab } from "./tabs/flashcards-tab";
import { FormulasTab } from "./tabs/formulas-tab";
import { CaseStudiesTab } from "./tabs/case-studies-tab";
import { CheatsheetsTab } from "./tabs/cheatsheets-tab";

type LoadState =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "ready"; overview: MultiCertOverviewPayload; aids: MultiCertStudyAidsPayload | null };

export function MultiCertExperience({
  slug,
  languageProfile,
}: {
  slug: string;
  languageProfile: CertificationLanguageProfile | null;
}) {
  const { copy } = useLocale();
  const [state, setState] = useState<LoadState>({ kind: "loading" });
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchJson<MultiCertOverviewPayload>(`/api/v1/certifications/${slug}`),
      fetchJson<MultiCertStudyAidsPayload>(`/api/v1/certifications/${slug}/study-aids`)
        .catch(() => null),
    ])
      .then(([overview, aids]) => {
        if (active) setState({ kind: "ready", overview, aids });
      })
      .catch((caught) => {
        if (active) {
          setState({ kind: "error", message: apiErrorMessage(caught, copy.common.error) });
        }
      });
    return () => {
      active = false;
    };
  }, [slug, reloadToken, copy.common.error]);

  if (state.kind === "loading") return <StatusBanner state="loading" />;
  if (state.kind === "error") return <StatusBanner state="error" message={state.message} />;
  return (
    <CertExperience
      slug={slug}
      overview={state.overview}
      aids={state.aids}
      languageProfile={languageProfile}
      onRetry={() => setReloadToken((token) => token + 1)}
    />
  );
}

function ComingSoon({
  overview,
  languageProfile,
}: {
  overview: MultiCertOverviewPayload;
  languageProfile: CertificationLanguageProfile | null;
}) {
  const cert = overview.certification;
  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="secondary"
            className="font-bold"
            style={{ backgroundColor: `${cert.badgeColor}1A`, color: cert.badgeColor }}
          >
            {cert.code}
          </Badge>
          <Badge variant="outline" className="gap-1 border-amber-500 text-amber-600">
            <CircleDashed className="h-3 w-3" aria-hidden="true" /> قريباً
          </Badge>
          {languageProfile ? <ContentLanguageBadge mode={languageProfile.mode} /> : null}
        </div>
        <h1 className="text-2xl font-bold leading-snug sm:text-3xl">{cert.titleAr}</h1>
        <p className="text-sm text-muted-foreground" dir="ltr">
          {cert.titleEn}
        </p>
        <p className="text-sm text-muted-foreground">
          الجهة المانحة: <span className="font-medium text-foreground">{cert.issuingBodyAr}</span>
        </p>
      </header>
      <Card>
        <CardContent className="space-y-4 p-6 text-sm leading-7 text-muted-foreground">
          <p>{cert.summaryAr}</p>
          <p className="flex items-start gap-2">
            <Users className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            {cert.targetAudienceAr}
          </p>
          <ul className="space-y-1.5">
            {cert.examInfo.questionsCount ? (
              <li className="flex items-center gap-2">
                <ListChecks className="h-4 w-4 text-primary" aria-hidden="true" />
                {cert.examInfo.questionsCount} سؤالاً رسمياً
              </li>
            ) : null}
            {cert.examInfo.durationMin ? (
              <li className="flex items-center gap-2">
                <Clock3 className="h-4 w-4 text-primary" aria-hidden="true" />
                {cert.examInfo.durationMin} دقيقة امتحان
              </li>
            ) : null}
            <li className="flex items-start gap-2">
              <Sparkles className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              {cert.examInfo.formatAr}
            </li>
          </ul>
          <p className="rounded-lg bg-muted/50 px-4 py-3">
            حزمة التحضير الكاملة (الدروس، بنك الامتحان، البطاقات، المعادلات، دراسات الحالة والملخصات)
            قيد الإعداد حالياً وفق العقد المعتمد — لا نعرض أي محتوى تجريبي، ويُفتح التبويب تلقائياً فور
            نشر الحزمة.
          </p>
          <Button asChild variant="secondary">
            <Link href="/certifications">← العودة إلى كل الشهادات</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function CertExperience({
  slug,
  overview,
  aids,
  languageProfile,
  onRetry,
}: {
  slug: string;
  overview: MultiCertOverviewPayload;
  aids: MultiCertStudyAidsPayload | null;
  languageProfile: CertificationLanguageProfile | null;
  onRetry: () => void;
}) {
  const cert = overview.certification;
  if (overview.status === "coming-soon") {
    return <ComingSoon overview={overview} languageProfile={languageProfile} />;
  }
  if (overview.status === "legacy") {
    return <StatusBanner state="empty" title="تجربة CMRP الكاملة" message="انتقل تلقائياً إلى صفحة CMRP المخصصة." />;
  }

  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <div
          className="flex flex-wrap items-center gap-2"
          style={{ borderInlineStartColor: cert.badgeColor }}
        >
          <Badge
            variant="secondary"
            className="font-bold"
            style={{ backgroundColor: `${cert.badgeColor}1A`, color: cert.badgeColor }}
          >
            {cert.code}
          </Badge>
          {overview.access.hasAccess ? (
            <Badge variant="outline" className="border-emerald-500 text-emerald-600">
              اشتراكك فعّال
            </Badge>
          ) : null}
          <Badge variant="secondary" className="text-xs">
            {cert.issuingBodyAr}
          </Badge>
          {languageProfile ? <ContentLanguageBadge mode={languageProfile.mode} /> : null}
        </div>
        <h1 className="text-2xl font-bold leading-snug sm:text-3xl">{cert.titleAr}</h1>
        <p className="text-sm text-muted-foreground" dir="ltr">
          {cert.titleEn}
        </p>
        <p className="max-w-3xl text-sm leading-7 text-muted-foreground">{cert.summaryAr}</p>
        {languageProfile ? (
          <p className="max-w-3xl text-xs leading-6 text-muted-foreground">
            <span className="font-medium text-foreground">
              عمق المحتوى العربي: {languageProfile.ratioPercent}%
            </span>{" "}
            — {languageProfile.descriptionAr}
          </p>
        ) : null}
      </header>

      {!overview.access.hasAccess ? (
        <UpgradeCard
          displayPriceAr={overview.manifest?.pricing.displayPriceAr ?? cert.pricing.displayPriceAr}
          noteAr="تحتاج تفعيل الوصول لتصفح الدروس المدفوعة والبنك الكامل؟ اطلب الاشتراك من زر التفعيل — الخطة نفسها تفتح كل شهادات الأكاديمية."
        />
      ) : null}

      <Tabs defaultValue="overview" dir="rtl" className="w-full">
        <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1">
          <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
          <TabsTrigger value="lessons">الدروس</TabsTrigger>
          <TabsTrigger value="exam">الامتحان</TabsTrigger>
          <TabsTrigger value="flashcards">البطاقات</TabsTrigger>
          <TabsTrigger value="formulas">المعادلات</TabsTrigger>
          <TabsTrigger value="case-studies">دراسات الحالة</TabsTrigger>
          <TabsTrigger value="cheatsheets">ملخصات سريعة</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <OverviewTab overview={overview} />
        </TabsContent>
        <TabsContent value="lessons">
          <LessonsTab slug={slug} overview={overview} />
        </TabsContent>
        <TabsContent value="exam">
          <ExamTab
            slug={slug}
            overview={overview}
            bankQuestionsCount={overview.counts?.questions ?? 0}
            previewQuestionsCount={overview.counts?.examPreviewQuestions ?? 0}
          />
        </TabsContent>
        <TabsContent value="flashcards">
          {aids ? <FlashcardsTab aids={aids} /> : <EmptyAids onRetry={onRetry} />}
        </TabsContent>
        <TabsContent value="formulas">
          {aids ? <FormulasTab aids={aids} /> : <EmptyAids onRetry={onRetry} />}
        </TabsContent>
        <TabsContent value="case-studies">
          {aids ? <CaseStudiesTab aids={aids} /> : <EmptyAids onRetry={onRetry} />}
        </TabsContent>
        <TabsContent value="cheatsheets">
          {aids ? <CheatsheetsTab aids={aids} /> : <EmptyAids onRetry={onRetry} />}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function EmptyAids({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="space-y-3 rounded-xl border border-border bg-muted/40 p-6 text-center">
      <p className="text-sm text-muted-foreground">تعذر تحميل أدوات الدراسة لهذه الشهادة.</p>
      <Button variant="outline" size="sm" onClick={onRetry}>
        إعادة المحاولة
      </Button>
    </div>
  );
}
