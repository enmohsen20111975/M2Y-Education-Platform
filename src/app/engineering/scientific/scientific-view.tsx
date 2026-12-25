"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Atom, FlaskConical, Ruler, Sigma } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UnitConverterPanel } from "./unit-converter-panel";
import { ConstantsPanel } from "./constants-panel";
import { SolversPanel } from "./solvers-panel";
import { ChemistryPanel } from "./chemistry-panel";

type WorkbenchTab = "units" | "constants" | "solvers" | "chemistry";

const TABS: Array<{ id: WorkbenchTab; labelAr: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "units", labelAr: "محول الوحدات الهندسي", icon: Ruler },
  { id: "constants", labelAr: "الثوابت الفيزيائية والجداول الميكانيكية", icon: Atom },
  { id: "solvers", labelAr: "المتجهات والمعادلات والتفاضل/التكامل", icon: Sigma },
  { id: "chemistry", labelAr: "مختبر الكيمياء والتفاعلات", icon: FlaskConical },
];

/**
 * Scientific workbench shell (P2-EQUATIONS-SCIENTIFIC): four tabbed engines,
 * 100% browser-native with zero extra npm dependencies.
 */
export function ScientificView() {
  const [tab, setTab] = React.useState<WorkbenchTab>("units");
  const activeTab = TABS.find((entry) => entry.id === tab) ?? TABS[0];

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>
            <Sigma className="h-3.5 w-3.5" aria-hidden="true" />
            المحطة العلمية والميكانيكية
          </Badge>
          <Badge variant="outline">14 فئة وحدات</Badge>
          <Badge variant="outline">20 ثابتاً CODATA + 7 جداول ميكانيكية</Badge>
          <Badge variant="outline">موازن تفاعلات كيميائية خوارزمي</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">المحطة العلمية والميكانيكية</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">
          محطة عمل متكاملة تعمل بالكامل في المتصفح: تحويل وحدات دقيق بما فيه مقاييس الحرارة ذات الإزاحة، ثوابت فيزيائية
          موثقة وجداول مواد وبراغٍ وأنابيب حقيقية، حلّال متجهات ومعادلات وتفاضل وتكامل عددي، ومختبر كيمياء يوازن أي
          تفاعل خوارزمياً ويحسب الكتل المولية.
        </p>
        <Button asChild size="sm" variant="ghost" className="w-fit">
          <Link href="/engineering/equations">
            <Atom className="h-4 w-4" aria-hidden="true" />
            موسوعة المعادلات التفاعلية (298 معادلة)
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      </header>

      <div className="flex flex-wrap gap-2" role="group" aria-label="تبويبات المحطة">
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
            {entry.labelAr}
          </Button>
        ))}
      </div>

      <section aria-label={activeTab.labelAr}>
        {tab === "units" ? <UnitConverterPanel /> : null}
        {tab === "constants" ? <ConstantsPanel /> : null}
        {tab === "solvers" ? <SolversPanel /> : null}
        {tab === "chemistry" ? <ChemistryPanel /> : null}
      </section>
    </div>
  );
}
