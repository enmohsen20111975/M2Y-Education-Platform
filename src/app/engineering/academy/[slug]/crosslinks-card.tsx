"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Award, Calculator, CircuitBoard, ExternalLink, FlaskConical, GitBranch, Sigma, Wrench, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CourseCrossLink, CourseCrossLinkKind } from "@/domains/engineering/academy/course-crosslinks";
import { academyLabels } from "../academy-labels";

/**
 * The prominent "Practice With Live Tools" card (S1-OPERA wave): maps each
 * course to its verified live platform tools — simulators, dedicated
 * calculators, the equations encyclopedia, pipelines, school labs, free
 * tools and the CMRP certification. Every href is re-verified against the
 * actual src/app route tree by the wave tests (zero dead links).
 */

const KIND_ICONS: Record<CourseCrossLinkKind, LucideIcon> = {
  simulator: CircuitBoard,
  calculator: Calculator,
  equations: Sigma,
  pipeline: GitBranch,
  lab: FlaskConical,
  "free-tool": Wrench,
  certification: Award,
};

export function CrosslinksCard({ links, locale }: { links: readonly CourseCrossLink[]; locale: string }) {
  const labels = academyLabels(locale);

  return (
    <Card className="overflow-hidden border-primary/40 shadow-sm">
      <CardHeader className="space-y-2 border-b border-primary/15 bg-gradient-to-l from-primary/15 via-primary/5 to-transparent">
        <CardTitle className="flex flex-wrap items-center gap-2 text-lg">
          <Wrench className="h-5 w-5 text-primary" aria-hidden="true" />
          <span>{labels.crosslinksTitle}</span>
          <span className="text-sm font-semibold text-muted-foreground" dir="ltr">
            / {labels.crosslinksTitleEn}
          </span>
          <Badge variant="secondary" className="tabular-nums">
            {links.length} {labels.crosslinksBadge}
          </Badge>
        </CardTitle>
        <p className="text-sm leading-6 text-muted-foreground">{labels.crosslinksSubtitle}</p>
      </CardHeader>
      <CardContent className="pt-4">
        <ul className="grid gap-2.5 sm:grid-cols-2" aria-label={labels.crosslinksTitle}>
          {links.map((crossLink) => {
            const Icon = KIND_ICONS[crossLink.kind];
            return (
              <li key={crossLink.href}>
                <Link
                  href={crossLink.href}
                  className="group flex items-center gap-3 rounded-lg border bg-card px-3.5 py-3 transition-colors hover:border-primary/40 hover:bg-primary/5"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold leading-6">{crossLink.labelAr}</span>
                    <span className="block truncate text-xs text-muted-foreground" dir="ltr">
                      {crossLink.labelEn}
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-x-0.5 group-hover:text-primary rtl:rotate-180" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
          كل الروابط داخلية وتم التحقق منها آلياً ضد شجرة مسارات المنصة (صفر روابط ميتة).
        </p>
      </CardContent>
    </Card>
  );
}
