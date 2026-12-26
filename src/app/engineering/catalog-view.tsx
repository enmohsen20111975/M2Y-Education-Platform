"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, BookMarked, FlaskConical, GitBranch, GraduationCap, Sigma, Wrench, Zap, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBanner, StatusLoadingBlock } from "@/components/shared/status-banner";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { fetchJson } from "@/lib/http-client";
import { listAcademyCourses } from "@/domains/engineering/academy/academy-service";
import { listEquationPacks } from "@/domains/engineering/equations/equations-service";
import { STANDARD_TABLES } from "@/domains/engineering/tables/tables-service";
import { DISCIPLINE_FILTERS, filterToolsByDiscipline, type ToolSummary, type ToolsListResponse } from "./engineering-ui-helpers";

/**
 * Engineering catalog (Wave S1 — Edge): bilingual AR/EN hub with LIVE counts
 * derived from the canonical domains (registry via API, academy courses,
 * equations packs, IEC/NEC tables) — zero stale hardcoded numbers.
 */

interface PortalSpec {
  href: string;
  icon: LucideIcon;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
}

const SIMULATOR_COUNT = 4; // Electrical + Hydraulic + PLC + digital logic (canonical simulators hub).

function portalSpecs(): PortalSpec[] {
  const academyCount = listAcademyCourses().length;
  const equationTotal = listEquationPacks().reduce((sum, pack) => sum + pack.total, 0);
  const tableCount = STANDARD_TABLES.length;
  return [
    {
      href: "/engineering/simulators",
      icon: Zap,
      titleAr: "المحاكيات التفاعلية",
      titleEn: "Interactive simulators",
      descAr: `${SIMULATOR_COUNT} محاكيات (كهرباء، هيدروليك، PLC، بوابات رقمية): ارسم الدوائر على لوحة تفاعلية، عدّل المعاملات، وشغّل المحاكاة لحظياً مع قوالب جاهزة وتصدير JSON.`,
      descEn: `${SIMULATOR_COUNT} simulators (electrical, hydraulic, PLC, digital logic): draw circuits on an interactive canvas, tune parameters and run live simulation with ready templates and JSON export.`,
    },
    {
      href: "/engineering/pipelines",
      icon: GitBranch,
      titleAr: "خطوط الأنابيب الهندسية والجداول المرجعية",
      titleEn: "Engineering pipelines & reference tables",
      descAr: `سلاسل حسابية متعددة الخطوات تُغذّي بعضها تلقائياً (حمل ← كابل ← قاطع ← هبوط جهد) مع ${tableCount} جدولاً قياسياً IEC/NEC قابلاً للبحث الفوري.`,
      descEn: `Multi-step calculation chains feeding each other automatically (load → cable → breaker → voltage drop) with ${tableCount} searchable IEC/NEC standard tables.`,
    },
    {
      href: "/engineering/academy",
      icon: GraduationCap,
      titleAr: "أكاديمية الأسس الهندسية",
      titleEn: "Engineering foundations academy",
      descAr: `${academyCount} مقرراً جامعياً كاملاً بمصادر موثقة تغطي الكهرباء والميكانيكا والمدني والكيمياء وأساسيات الهندسة العامة.`,
      descEn: `${academyCount} full university-level courses from documented sources covering electrical, mechanical, civil, chemical and general engineering foundations.`,
    },
    {
      href: "/engineering/equations",
      icon: BookMarked,
      titleAr: "موسوعة المعادلات الهندسية",
      titleEn: "Engineering equations encyclopedia",
      descAr: `${equationTotal} معادلة موثقة عبر 5 تخصصات بحل مباشر للمتغيرات عبر مقيّم رياضي آمن (بدون eval) وعرض KaTeX.`,
      descEn: `${equationTotal} documented equations across 5 disciplines with direct variable solving through a safe evaluator (no eval) and KaTeX rendering.`,
    },
    {
      href: "/engineering/scientific",
      icon: Sigma,
      titleAr: "المحطة العلمية والميكانيكية",
      titleEn: "Scientific & mechanical station",
      descAr: "محول وحدات (14 فئة)، ثوابت CODATA وجداول ميكانيكية حقيقية، حلّال متجهات/معادلات/تفاضل وتكامل، ومختبر كيمياء بموازن تفاعلات خوارزمي.",
      descEn: "Unit converter (14 categories), CODATA constants and real mechanical tables, vector/equation/calculus solvers, and a chemistry lab with an algorithmic reaction balancer.",
    },
  ];
}

interface HubCopy {
  badge: string;
  approvedBadge: (count: number) => string;
  title: string;
  subtitle: string;
  openCta: string;
  filterAria: string;
  allLabel: string;
  disciplineLabels: Record<string, string>;
  retry: string;
  emptyTitle: string;
  emptyMessage: string;
  listAria: string;
  examplesBadge: (count: number) => string;
  ioLine: (inputs: number, outputs: number) => string;
  openTool: string;
}

const HUB_COPY: Record<"ar" | "en", HubCopy> = {
  ar: {
    badge: "الأدوات الهندسية",
    approvedBadge: (count) => `${count} حاسبة معتمدة`,
    title: "الحاسبات والمحاكيات الهندسية",
    subtitle: "كل حاسبة تعمل عبر العقد الموحد (مدخلات / معادلات / وحدات / أمثلة مرجعية / حفظ وتصدير) عبر واجهات المنصة القياسية — بدون أي محركات حسابية مكررة.",
    openCta: "افتح",
    filterAria: "تصفية حسب التخصص",
    allLabel: "الكل",
    disciplineLabels: {
      electrical: "كهربائية",
      mechanical: "ميكانيكية",
      hydraulic: "هيدروليكية",
      civil: "مدني",
      hvac: "تكييف",
      reliability: "موثوقية",
    },
    retry: "إعادة المحاولة",
    emptyTitle: "لا توجد حاسبات في هذا التخصص",
    emptyMessage: "اختر تخصصاً آخر من أعلى القائمة لعرض الأدوات المتاحة.",
    listAria: "قائمة الحاسبات",
    examplesBadge: (count) => `${count} مثال مرجعي`,
    ioLine: (inputs, outputs) => `${inputs} مدخل • ${outputs} مخرج`,
    openTool: "افتح الحاسبة",
  },
  en: {
    badge: "Engineering tools",
    approvedBadge: (count) => `${count} approved calculators`,
    title: "Engineering calculators & simulators",
    subtitle: "Every calculator runs through the unified contract (inputs / equations / units / reference examples / save & export) via the platform's standard APIs — zero duplicated solvers.",
    openCta: "Open",
    filterAria: "Filter by discipline",
    allLabel: "All",
    disciplineLabels: {
      electrical: "Electrical",
      mechanical: "Mechanical",
      hydraulic: "Hydraulic",
      civil: "Civil",
      hvac: "HVAC",
      reliability: "Reliability",
    },
    retry: "Retry",
    emptyTitle: "No calculators in this discipline",
    emptyMessage: "Pick another discipline from the filters above to see the available tools.",
    listAria: "Calculators list",
    examplesBadge: (count) => `${count} reference examples`,
    ioLine: (inputs, outputs) => `${inputs} inputs • ${outputs} outputs`,
    openTool: "Open calculator",
  },
};

export function EngineeringCatalogView() {
  const { locale } = useLocale();
  const t = HUB_COPY[locale];
  const [state, setState] = React.useState<"loading" | "ready" | "error">("loading");
  const [tools, setTools] = React.useState<ToolSummary[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const [filter, setFilter] = React.useState<ToolSummary["discipline"] | "all">("all");
  const [reloadToken, setReloadToken] = React.useState(0);

  React.useEffect(() => {
    let active = true;
    fetchJson<ToolsListResponse>("/api/v1/engineering/tools")
      .then((payload) => {
        if (!active) return;
        setTools(payload.tools);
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

  const refetch = React.useCallback(() => {
    setState("loading");
    setReloadToken((token) => token + 1);
  }, []);

  const visible = filterToolsByDiscipline(tools, filter);
  // Derived once per mount: live counts from the canonical academy/equations/tables domains.
  const portals = React.useMemo(() => portalSpecs(), []);
  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>
            <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
            {t.badge}
          </Badge>
          {state === "ready" ? <Badge variant="outline">{t.approvedBadge(tools.length)}</Badge> : null}
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t.title}</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">{t.subtitle}</p>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        {portals.map((portal) => {
          const Icon = portal.icon;
          const title = locale === "ar" ? portal.titleAr : portal.titleEn;
          const description = locale === "ar" ? portal.descAr : portal.descEn;
          return (
            <Card key={portal.href} className="border-primary/50 bg-primary/5">
              <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1.5">
                  <CardTitle className="flex items-center gap-2 text-lg leading-snug">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                    {title}
                  </CardTitle>
                  <CardDescription className="leading-7">{description}</CardDescription>
                </div>
                <Button asChild size="sm" className="shrink-0">
                  <Link href={portal.href}>
                    {t.openCta}
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t.filterAria}>
        {DISCIPLINE_FILTERS.map((option) => (
          <Button
            key={option.value}
            type="button"
            size="sm"
            variant={filter === option.value ? "default" : "outline"}
            aria-pressed={filter === option.value}
            onClick={() => setFilter(option.value)}
          >
            {option.value === "all" ? t.allLabel : t.disciplineLabels[option.value]}
          </Button>
        ))}
      </div>

      {state === "loading" ? <StatusLoadingBlock rows={4} /> : null}

      {state === "error" ? (
        <StatusBanner
          state="error"
          message={error ?? undefined}
          action={
            <Button type="button" size="sm" variant="outline" onClick={refetch}>
              {t.retry}
            </Button>
          }
        />
      ) : null}

      {state === "ready" && visible.length === 0 ? (
        <StatusBanner state="empty" title={t.emptyTitle} message={t.emptyMessage} />
      ) : null}

      {state === "ready" && visible.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label={t.listAria}>
          {visible.map((tool) => {
            const name = locale === "ar" ? tool.nameAr : tool.nameEn;
            const nameAlt = locale === "ar" ? tool.nameEn : tool.nameAr;
            return (
              <li key={tool.slug}>
                <Card className="h-full transition-shadow hover:shadow-md">
                  <CardHeader className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary">{tool.discipline}</Badge>
                      <Badge variant="outline" className="gap-1">
                        <FlaskConical className="h-3 w-3" aria-hidden="true" />
                        {t.examplesBadge(tool.referenceExampleCount)}
                      </Badge>
                    </div>
                    <CardTitle className="text-lg leading-snug">{name}</CardTitle>
                    <CardDescription dir="ltr" className="text-xs">
                      {nameAlt}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm leading-7 text-muted-foreground">{tool.descriptionAr}</p>
                    <p className="text-xs text-muted-foreground">{t.ioLine(tool.inputCount, tool.outputCount)}</p>
                    <Button asChild size="sm" className="w-full">
                      <Link href={`/engineering/${tool.slug}`}>
                        {t.openTool}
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
