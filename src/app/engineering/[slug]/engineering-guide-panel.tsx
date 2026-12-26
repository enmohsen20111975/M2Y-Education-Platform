"use client";

import { BookMarked, Compass, Lightbulb, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocale } from "@/components/shared/shell/locale-provider";
import {
  getEngineeringGuide,
  type EngineeringGuide,
} from "@/domains/engineering/calculators/core/engineering-guides";

/**
 * Engineering Standard & Field Guide panel (Wave S1 — Edge): renders the
 * bilingual professional-guide layer for the active calculator right next to
 * the runner — governing standard, when-to-use, design interpretation and a
 * field tip. Data comes solely from the canonical engineering-guides core.
 */

interface GuideCopy {
  title: string;
  standard: string;
  when: string;
  design: string;
  tip: string;
}

const PANEL_COPY: Record<"ar" | "en", GuideCopy> = {
  ar: {
    title: "الدليل الهندسي والمعيار القياسي",
    standard: "المرجع القياسي",
    when: "متى تستخدمه",
    design: "قاعدة التصميم والتفسير",
    tip: "نصيحة الميدان",
  },
  en: {
    title: "Engineering Standard & Field Guide",
    standard: "Governing standard",
    when: "When to use",
    design: "Design interpretation",
    tip: "Field tip",
  },
};

function GuideTabs({ guide, copy, dir }: { guide: EngineeringGuide; copy: GuideCopy; dir: "rtl" | "ltr" }) {
  const whenToUse = dir === "rtl" ? guide.whenToUseAr : guide.whenToUseEn;
  const designGuidance = dir === "rtl" ? guide.designGuidanceAr : guide.designGuidanceEn;
  const fieldTip = dir === "rtl" ? guide.fieldTipAr : guide.fieldTipEn;

  return (
    <Tabs defaultValue="when" className="space-y-4">
      <TabsList aria-label={copy.title}>
        <TabsTrigger value="when" className="gap-1.5">
          <Compass className="h-4 w-4" aria-hidden="true" />
          {copy.when}
        </TabsTrigger>
        <TabsTrigger value="design" className="gap-1.5">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          {copy.design}
        </TabsTrigger>
        <TabsTrigger value="tip" className="gap-1.5">
          <Lightbulb className="h-4 w-4" aria-hidden="true" />
          {copy.tip}
        </TabsTrigger>
      </TabsList>
      <TabsContent value="when">
        <p className="text-sm leading-7 text-muted-foreground">{whenToUse}</p>
      </TabsContent>
      <TabsContent value="design">
        <p className="text-sm leading-7 text-muted-foreground">{designGuidance}</p>
      </TabsContent>
      <TabsContent value="tip">
        <p className="text-sm leading-7 text-muted-foreground">{fieldTip}</p>
      </TabsContent>
    </Tabs>
  );
}

/** Collapsible guide surface — hidden entirely when the slug has no guide. */
export function EngineeringGuidePanel({ slug }: { slug: string }) {
  const { locale, dir } = useLocale();
  const guide = getEngineeringGuide(slug);
  if (!guide) return null;

  const copy = PANEL_COPY[locale];

  return (
    <Card className="border-primary/40 bg-primary/5">
      <CardHeader className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle className="flex items-center gap-2 text-base leading-snug">
            <BookMarked className="h-5 w-5" aria-hidden="true" />
            {copy.title}
          </CardTitle>
          <Badge variant="outline" className="gap-1.5 border-primary/40" dir="ltr">
            {guide.standardRef}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground">{copy.standard}: {guide.standardRef}</p>
      </CardHeader>
      <CardContent>
        <GuideTabs guide={guide} copy={copy} dir={dir} />
      </CardContent>
    </Card>
  );
}
