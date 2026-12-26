"use client";

import Link from "next/link";
import { ArrowLeft, BarChart3, ClipboardList, FileText, Sparkles, Workflow, type LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { homeCopyFor, type LeadMagnetItem } from "./copy";

const ICONS: Record<LeadMagnetItem["icon"], LucideIcon> = {
  chart: BarChart3,
  pdf: FileText,
  diagram: Workflow,
  report: ClipboardList,
};

/**
 * Lead-magnet strip (Wave UX-2 + S1-Brave IA): a high-energy violet showcase
 * of the four browser-native free tools with explicit conversion framing —
 * try free, then pick a paid portal.
 */
export function LeadMagnetStrip() {
  const { locale } = useLocale();
  const copy = homeCopyFor(locale);
  return (
    <section
      aria-labelledby="home-free-title"
      className="surface-strip-free rounded-2xl border border-sector-free-border p-6 sm:p-8"
    >
      <div className="text-center">
        <h2 id="home-free-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
          {copy.leadMagnet.title}
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
          {copy.leadMagnet.subtitle}
        </p>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {copy.leadMagnet.items.map((item) => {
          const Icon = ICONS[item.icon];
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-xl border border-sector-free-border bg-card transition-colors hover:bg-sector-free-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sector-free"
              aria-label={item.title}
            >
              <Card className="border-0 bg-transparent shadow-none">
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-sector-free-soft text-sector-free-strong">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <CardTitle className="text-base group-hover:text-sector-free-strong sm:text-lg">
                      {item.title}
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="flex items-end justify-between gap-2 pt-0">
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                  <ArrowLeft
                    className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-x-1 group-hover:text-sector-free-strong"
                    aria-hidden="true"
                  />
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
      <p className="mt-6 flex items-center justify-center gap-2 text-center text-sm text-muted-foreground">
        <Sparkles className="h-4 w-4 shrink-0 text-sector-free" aria-hidden="true" />
        {copy.leadMagnet.note}
      </p>
    </section>
  );
}
