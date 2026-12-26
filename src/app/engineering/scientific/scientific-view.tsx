"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Atom, FlaskConical, Ruler, Sigma } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { SCIENTIFIC_COPY } from "./copy";
import { UnitConverterPanel } from "./unit-converter-panel";
import { ConstantsPanel } from "./constants-panel";
import { SolversPanel } from "./solvers-panel";
import { ChemistryPanel } from "./chemistry-panel";

type WorkbenchTab = "units" | "constants" | "solvers" | "chemistry";

const TABS: Array<{ id: WorkbenchTab; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "units", icon: Ruler },
  { id: "constants", icon: Atom },
  { id: "solvers", icon: Sigma },
  { id: "chemistry", icon: FlaskConical },
];

/**
 * Scientific workbench shell (P2-EQUATIONS-SCIENTIFIC): four tabbed engines,
 * 100% browser-native with zero extra npm dependencies.
 */
export function ScientificView() {
  const { locale } = useLocale();
  const t = SCIENTIFIC_COPY[locale];
  const [tab, setTab] = React.useState<WorkbenchTab>("units");
  const activeTab = TABS.find((entry) => entry.id === tab) ?? TABS[0];

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>
            <Sigma className="h-3.5 w-3.5" aria-hidden="true" />
            {t.shared.badge}
          </Badge>
          {t.shared.badges.map((badge) => (
            <Badge key={badge} variant="outline">
              {badge}
            </Badge>
          ))}
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t.shared.title}</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">{t.shared.description}</p>
        <Button asChild size="sm" variant="ghost" className="w-fit">
          <Link href="/engineering/equations">
            <Atom className="h-4 w-4" aria-hidden="true" />
            {t.shared.equationsLink}
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      </header>

      <div className="flex flex-wrap gap-2" role="group" aria-label={t.shared.tabsAria}>
        {TABS.map((entry) => (
          <Button
            key={entry.id}
            type="button"
            size="sm"
            variant={tab === entry.id ? "default" : "outline"}
            aria-pressed={tab === entry.id}
            onClick={() => setTab(entry.id)}
          >
            <entry.icon className="h-4 w-4" aria-hidden="true" />
            {t.shared.tabs[entry.id]}
          </Button>
        ))}
      </div>

      <section aria-label={t.shared.tabs[activeTab.id]}>
        {tab === "units" ? <UnitConverterPanel /> : null}
        {tab === "constants" ? <ConstantsPanel /> : null}
        {tab === "solvers" ? <SolversPanel /> : null}
        {tab === "chemistry" ? <ChemistryPanel /> : null}
      </section>
    </div>
  );
}
