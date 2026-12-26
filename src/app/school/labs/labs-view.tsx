"use client";

import type { ComponentType } from "react";
import Link from "next/link";
import { ArrowLeft, Atom, Calculator, FlaskConical, Rocket, Sigma } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useSchoolLocale, type SchoolTextKey } from "@/lib/school-i18n";

interface LabEntry {
  href: string;
  titleKey: SchoolTextKey;
  descKey: SchoolTextKey;
  tagKeys: readonly SchoolTextKey[];
  icon: ComponentType<{ className?: string }>;
}

const LABS: readonly LabEntry[] = [
  {
    href: "/school/labs/function-plotter",
    icon: Sigma,
    titleKey: "labPlotterTitle",
    descKey: "labPlotterDesc",
    tagKeys: ["tagDerivative", "tagRoots", "tagArea"],
  },
  {
    href: "/school/labs/motion-lab",
    icon: Rocket,
    titleKey: "labMotionTitle",
    descKey: "labMotionDesc",
    tagKeys: ["tagProjectiles", "tagEnergy", "tagLiveSim"],
  },
  {
    href: "/school/labs/simulations",
    icon: Atom,
    titleKey: "labSimsTitle",
    descKey: "labSimsDesc",
    tagKeys: ["tagElectricity", "tagModernPhysics", "tagCalculus", "tagInfographics"],
  },
  {
    href: "/school/labs/matrix-solver",
    icon: Calculator,
    titleKey: "labMatrixTitle",
    descKey: "labMatrixDesc",
    tagKeys: ["tagDeterminant", "tagInverse", "tagCramer"],
  },
];

/** Bilingual Active-Learning Labs hub (S1-FOX) — entry point for the four labs. */
export function SchoolLabsView() {
  const { t } = useSchoolLocale();
  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <Badge variant="secondary">
          <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
          {t("labsBadge")}
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t("labsTitle")}</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">{t("labsSubtitle")}</p>
      </header>
      <ul className="grid gap-6 lg:grid-cols-2" aria-label={t("labsListAria")}>
        {LABS.map((lab) => {
          const Icon = lab.icon;
          return (
            <li key={lab.href}>
              <Link href={lab.href} className="group block h-full" aria-label={t(lab.titleKey)}>
                <Card className="h-full transition-shadow hover:shadow-md">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <CardTitle className="text-xl group-hover:text-primary">{t(lab.titleKey)}</CardTitle>
                    </div>
                    <CardDescription className="pt-2 leading-7">{t(lab.descKey)}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      {lab.tagKeys.map((tagKey) => (
                        <Badge key={tagKey} variant="outline" className="text-xs">
                          {t(tagKey)}
                        </Badge>
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                      {t("openLab")}
                      <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
                    </span>
                  </CardContent>
                </Card>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
