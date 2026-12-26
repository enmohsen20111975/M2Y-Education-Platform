"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, GitBranch, Table2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { countPipelinesByDomain, ENGINEERING_PIPELINES, type EngineeringPipeline } from "@/domains/engineering/pipelines";
import type { PipelineDomain } from "@/domains/engineering/pipelines/types";
import { STANDARD_TABLES } from "@/domains/engineering/tables/tables-service";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { PIPELINES_COPY } from "./copy";
import { PipelineRunner } from "./pipeline-runner";
import { TablesBrowser } from "./tables-browser";

type Tab = "pipelines" | "tables";

/**
 * Pipelines portal shell (ENG-PIPELINES-AND-ACADEMY): two tabs — the
 * interactive chained-pipeline runner and the searchable IEC/NEC reference
 * tables. All data is static & validated — zero fake loading states.
 */
export function PipelinesView() {
  const { locale } = useLocale();
  const t = PIPELINES_COPY[locale].pipelines;
  const [tab, setTab] = React.useState<Tab>("pipelines");
  const [activePipeline, setActivePipeline] = React.useState<EngineeringPipeline | null>(null);
  const domainCounts = countPipelinesByDomain(ENGINEERING_PIPELINES);

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>
            <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
            {t.badge}
          </Badge>
          <Badge variant="outline">{t.chainsBadge(ENGINEERING_PIPELINES.length)}</Badge>
          <Badge variant="outline">{t.tablesBadge(STANDARD_TABLES.length)}</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t.title}</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">{t.subtitle}</p>
        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          {Object.entries(domainCounts).map(([domain, count]) => (
            <span key={domain} className="rounded-full border px-2.5 py-1">
              {t.domainLabels[domain as PipelineDomain] ?? domain}: {count}
            </span>
          ))}
        </div>
      </header>

      <div className="flex flex-wrap gap-2" role="group" aria-label={t.tabsAriaLabel}>
        <Button
          type="button"
          size="sm"
          variant={tab === "pipelines" ? "default" : "outline"}
          aria-pressed={tab === "pipelines"}
          onClick={() => setTab("pipelines")}
        >
          <GitBranch className="h-4 w-4" aria-hidden="true" />
          {t.tabPipelines}
        </Button>
        <Button
          type="button"
          size="sm"
          variant={tab === "tables" ? "default" : "outline"}
          aria-pressed={tab === "tables"}
          onClick={() => setTab("tables")}
        >
          <Table2 className="h-4 w-4" aria-hidden="true" />
          {t.tabTables}
        </Button>
      </div>

      {tab === "tables" ? (
        <TablesBrowser />
      ) : activePipeline ? (
        <div className="space-y-6">
          <Button type="button" size="sm" variant="ghost" onClick={() => setActivePipeline(null)}>
            <ArrowLeft className="h-4 w-4 rotate-180" aria-hidden="true" />
            {t.backToList}
          </Button>
          <PipelineRunner pipeline={activePipeline} />
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label={t.listAriaLabel}>
          {ENGINEERING_PIPELINES.map((pipeline) => (
            <li key={pipeline.id}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardHeader className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{t.domainLabels[pipeline.domain] ?? pipeline.domain}</Badge>
                    <Badge variant="outline">{t.difficultyLabels[pipeline.difficulty] ?? pipeline.difficulty}</Badge>
                    <Badge variant="outline">{t.stepsBadge(pipeline.steps.length)}</Badge>
                  </div>
                  <CardTitle className="text-lg leading-snug">
                    <span aria-hidden="true">{pipeline.icon}</span> {locale === "ar" ? pipeline.nameAr : pipeline.nameEn}
                  </CardTitle>
                  <CardDescription dir="ltr" className="text-xs">
                    {locale === "ar" ? pipeline.nameEn : pipeline.nameAr}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm leading-7 text-muted-foreground">{pipeline.descriptionAr}</p>
                  <div className="text-xs text-muted-foreground">
                    {t.standardRefLabel} {pipeline.steps[0]?.standardRef}
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    className={cn("w-full")}
                    onClick={() => setActivePipeline(pipeline)}
                  >
                    {t.runCta}
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <Card className="border-primary/50 bg-primary/5">
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <CardTitle className="text-lg leading-snug">{t.academyTitle}</CardTitle>
            <CardDescription className="leading-7">{t.academyDescription}</CardDescription>
          </div>
          <Button asChild size="sm" className="shrink-0">
            <Link href="/engineering/academy">
              {t.academyCta}
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
