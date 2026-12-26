"use client";

import Link from "next/link";
import { BarChart3, ClipboardList, FileText, Workflow } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { ConversionCta } from "./conversion-cta";

/**
 * Free lead-magnet hub (Wave W7 + P2-Pro-Tools): links the four in-browser
 * tools and ends with the shared Conversion CTA. Static, SEO-friendly, zero
 * data fetching.
 */

interface ToolCardSpec {
  href: string;
  icon: React.ReactNode;
  name: string;
  description: string;
}

function useToolCards(): ToolCardSpec[] {
  const { locale, copy } = useLocale();
  const { analyzer, pdf, diagram } = copy.freeTools;
  const reportBuilder =
    locale === "ar"
      ? {
          name: "منشئ التقارير التفاعلية (BI)",
          description: "تقارير KPI ورسوم بيانية وجداول من بيانات CSV مع 3 قوالب جاهزة وتصدير JSON/HTML/طباعة — كل شيء داخل المتصفح.",
        }
      : {
          name: "Visual BI report builder",
          description: "KPI reports, charts and tables from CSV data with 3 ready templates and JSON/HTML/print export — everything inside your browser.",
        };
  return [
    {
      href: "/free-tools/data-analyzer",
      icon: <BarChart3 className="h-6 w-6 text-primary" aria-hidden="true" />,
      name: analyzer.title,
      description: analyzer.subtitle,
    },
    {
      href: "/free-tools/pdf",
      icon: <FileText className="h-6 w-6 text-primary" aria-hidden="true" />,
      name: pdf.title,
      description: pdf.subtitle,
    },
    {
      href: "/free-tools/diagram-studio",
      icon: <Workflow className="h-6 w-6 text-primary" aria-hidden="true" />,
      name: diagram.title,
      description: diagram.subtitle,
    },
    {
      href: "/free-tools/report-builder",
      icon: <ClipboardList className="h-6 w-6 text-primary" aria-hidden="true" />,
      name: reportBuilder.name,
      description: reportBuilder.description,
    },
  ];
}

export function FreeToolsView() {
  const { copy } = useLocale();
  const hub = copy.freeTools;
  const tools = useToolCards();

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-border bg-card p-8 text-center shadow-xs sm:p-10">
        <Badge variant="secondary" className="mb-4">
          {hub.hubBadge}
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{hub.hubTitle}</h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground">{hub.hubSubtitle}</p>
      </section>

      <section aria-label={hub.toolsHeading} className="space-y-4">
        <h2 className="text-lg font-semibold">{hub.toolsHeading}</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {tools.map((tool) => (
            <Card key={tool.href} className="flex flex-col">
              <CardHeader className="space-y-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  {tool.icon}
                </div>
                <CardTitle className="text-lg leading-snug">{tool.name}</CardTitle>
                <CardDescription className="text-sm leading-relaxed">{tool.description}</CardDescription>
              </CardHeader>
              <CardContent className="mt-auto">
                <Button asChild className="w-full">
                  <Link href={tool.href}>{hub.openTool}</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <ConversionCta />
    </div>
  );
}
