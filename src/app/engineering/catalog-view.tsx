"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, BookMarked, FlaskConical, GitBranch, GraduationCap, Sigma, Wrench, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBanner, StatusLoadingBlock } from "@/components/shared/status-banner";
import { fetchJson } from "@/lib/http-client";
import {
  DISCIPLINE_FILTERS,
  filterToolsByDiscipline,
  type ToolSummary,
  type ToolsListResponse,
} from "./engineering-ui-helpers";

/**
 * Engineering catalog (Wave W5 UI): one canonical list fetched from
 * /api/v1/engineering/tools with a discipline filter — explicit loading /
 * empty / error states, zero fake data (Constitution §11.6).
 */
export function EngineeringCatalogView() {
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

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>
            <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
            الأدوات الهندسية
          </Badge>
          {state === "ready" ? <Badge variant="outline">{tools.length} حاسبة معتمدة</Badge> : null}
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">الحاسبات والمحاكيات الهندسية</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">
          كل حاسبة تعمل عبر العقد الموحد (مدخلات / معادلات / وحدات / أمثلة مرجعية / حفظ وتصدير) عبر
          واجهات المنصة القياسية — بدون أي محركات حسابية مكررة.
        </p>
      </header>

      {/* Prominent link to the interactive simulators (Wave W8-C). */}
      <Card className="border-primary/50 bg-primary/5">
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <CardTitle className="flex items-center gap-2 text-lg leading-snug">
              <Zap className="h-5 w-5" aria-hidden="true" />
              المحاكيات التفاعلية الجديدة
            </CardTitle>
            <CardDescription className="leading-7">
              ارسم دوائر كهربائية وهيدروليكية على لوحة تفاعلية، عدّل المعاملات، وشغّل المحاكاة لحظياً مع قوالب جاهزة وتصدير JSON.
            </CardDescription>
          </div>
          <Button asChild size="sm" className="shrink-0">
            <Link href="/engineering/simulators">
              افتح المحاكيات
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </CardContent>
      </Card>

      {/* ENG-PIPELINES-AND-ACADEMY portals: chained pipelines + reference tables + foundation academy. */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-primary/50 bg-primary/5">
          <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <CardTitle className="flex items-center gap-2 text-lg leading-snug">
                <GitBranch className="h-5 w-5" aria-hidden="true" />
                خطوط الأنابيب الهندسية والجداول المرجعية
              </CardTitle>
              <CardDescription className="leading-7">
                سلاسل حسابية متعددة الخطوات تُغذّي بعضها تلقائياً (حمل ← كابل ← قاطع ← هبوط جهد) مع 14 جدولاً قياسياً
                IEC/NEC قابلاً للبحث الفوري.
              </CardDescription>
            </div>
            <Button asChild size="sm" className="shrink-0">
              <Link href="/engineering/pipelines">
                افتح السلاسل
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </CardContent>
        </Card>
        <Card className="border-primary/50 bg-primary/5">
          <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <CardTitle className="flex items-center gap-2 text-lg leading-snug">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
                أكاديمية الأسس الهندسية
              </CardTitle>
              <CardDescription className="leading-7">
                5 دورات أكاديمية عميقة بمصادر جامعية موثقة: ديناميكا حرارية، هيدروليكا، دوائر كهربائية، منطق رقمي،
                وكيمياء هندسية.
              </CardDescription>
            </div>
            <Button asChild size="sm" className="shrink-0">
              <Link href="/engineering/academy">
                افتح الأكاديمية
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </CardContent>
        </Card>
        <Card className="border-primary/50 bg-primary/5">
          <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <CardTitle className="flex items-center gap-2 text-lg leading-snug">
                <BookMarked className="h-5 w-5" aria-hidden="true" />
                موسوعة المعادلات الهندسية
              </CardTitle>
              <CardDescription className="leading-7">
                298 معادلة موثقة عبر 5 تخصصات بحل مباشر للمتغيرات عبر مقيّم رياضي آمن (بدون eval) وعرض KaTeX.
              </CardDescription>
            </div>
            <Button asChild size="sm" className="shrink-0">
              <Link href="/engineering/equations">
                افتح الموسوعة
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </CardContent>
        </Card>
        <Card className="border-primary/50 bg-primary/5">
          <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <CardTitle className="flex items-center gap-2 text-lg leading-snug">
                <Sigma className="h-5 w-5" aria-hidden="true" />
                المحطة العلمية والميكانيكية
              </CardTitle>
              <CardDescription className="leading-7">
                محول وحدات (14 فئة)، ثوابت CODATA وجداول ميكانيكية حقيقية، حلّال متجهات/معادلات/تفاضل وتكامل، ومختبر
                كيمياء بموازن تفاعلات خوارزمي.
              </CardDescription>
            </div>
            <Button asChild size="sm" className="shrink-0">
              <Link href="/engineering/scientific">
                افتح المحطة
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="تصفية حسب التخصص">
        {DISCIPLINE_FILTERS.map((option) => (
          <Button
            key={option.value}
            type="button"
            size="sm"
            variant={filter === option.value ? "default" : "outline"}
            aria-pressed={filter === option.value}
            onClick={() => setFilter(option.value)}
          >
            {option.labelAr}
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
              إعادة المحاولة
            </Button>
          }
        />
      ) : null}

      {state === "ready" && visible.length === 0 ? (
        <StatusBanner
          state="empty"
          title="لا توجد حاسبات في هذا التخصص"
          message="اختر تخصصاً آخر من أعلى القائمة لعرض الأدوات المتاحة."
        />
      ) : null}

      {state === "ready" && visible.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="قائمة الحاسبات">
          {visible.map((tool) => (
            <li key={tool.slug}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardHeader className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{tool.discipline}</Badge>
                    <Badge variant="outline" className="gap-1">
                      <FlaskConical className="h-3 w-3" aria-hidden="true" />
                      {tool.referenceExampleCount} مثال مرجعي
                    </Badge>
                  </div>
                  <CardTitle className="text-lg leading-snug">{tool.nameAr}</CardTitle>
                  <CardDescription dir="ltr" className="text-xs">
                    {tool.nameEn}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm leading-7 text-muted-foreground">{tool.descriptionAr}</p>
                  <p className="text-xs text-muted-foreground">
                    {tool.inputCount} مدخل • {tool.outputCount} مخرج
                  </p>
                  <Button asChild size="sm" className="w-full">
                    <Link href={`/engineering/${tool.slug}`}>
                      افتح الحاسبة
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
