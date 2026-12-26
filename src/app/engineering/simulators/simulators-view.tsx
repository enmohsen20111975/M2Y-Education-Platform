"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, BookOpenCheck, CircuitBoard, Droplets, GraduationCap, Network, Zap } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { ElectricalSimulatorView } from "./electrical/electrical-simulator-view";
import { HydraulicSimulatorView } from "./hydraulic/hydraulic-simulator-view";
import { PlcLabView } from "./plc/plc-lab-view";
import { TrainingLabView } from "./training/training-lab-view";
import { ChallengesView } from "./challenges/challenges-view";

/**
 * Simulators hub (Waves W8-C + C3 + SIM-PLC-ARMY + P2-Pro-Tools): one
 * canonical tabs surface switching between the electrical/hydraulic/PLC
 * simulators, the interactive training & catalog lab, and the guided
 * challenges — plus a dedicated link to the standalone digital logic
 * simulator route. Each tab owns its model and solver; nothing is shared.
 * Wave S1 (Edge): bilingual AR/EN tab surface via the canonical useLocale.
 */

const HUB_COPY = {
  ar: {
    logicCta: "محاكي البوابات المنطقية الرقمية (جديد)",
    tabsAria: "اختيار المحاكي أو التحدي",
    electrical: "الكهربائي",
    hydraulic: "الهيدروليكي",
    plc: "PLC والسلم المنطقي",
    training: "التدريب التفاعلي والكتالوج",
    challenges: "التحديات",
  },
  en: {
    logicCta: "Digital logic gates simulator (new)",
    tabsAria: "Pick a simulator or challenge",
    electrical: "Electrical",
    hydraulic: "Hydraulic",
    plc: "PLC & ladder logic",
    training: "Interactive training & catalog",
    challenges: "Challenges",
  },
} as const;

export function SimulatorsView() {
  const { locale } = useLocale();
  const t = HUB_COPY[locale];

  return (
    <div className="space-y-4">
      <Button asChild variant="outline" size="sm" className="w-fit">
        <Link href="/engineering/simulators/logic">
          <CircuitBoard className="h-4 w-4" aria-hidden="true" />
          {t.logicCta}
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </Link>
      </Button>
      <Tabs defaultValue="electrical" className="space-y-6">
      <TabsList aria-label={t.tabsAria}>
        <TabsTrigger value="electrical" className="gap-2">
          <Zap className="h-4 w-4" aria-hidden="true" />
          {t.electrical}
        </TabsTrigger>
        <TabsTrigger value="hydraulic" className="gap-2">
          <Droplets className="h-4 w-4" aria-hidden="true" />
          {t.hydraulic}
        </TabsTrigger>
        <TabsTrigger value="plc" className="gap-2">
          <Network className="h-4 w-4" aria-hidden="true" />
          {t.plc}
        </TabsTrigger>
        <TabsTrigger value="training" className="gap-2">
          <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
          {t.training}
        </TabsTrigger>
        <TabsTrigger value="challenges" className="gap-2">
          <GraduationCap className="h-4 w-4" aria-hidden="true" />
          {t.challenges}
        </TabsTrigger>
      </TabsList>
      <TabsContent value="electrical">
        <ElectricalSimulatorView />
      </TabsContent>
      <TabsContent value="hydraulic">
        <HydraulicSimulatorView />
      </TabsContent>
      <TabsContent value="plc">
        <PlcLabView />
      </TabsContent>
      <TabsContent value="training">
        <TrainingLabView />
      </TabsContent>
      <TabsContent value="challenges">
        <ChallengesView />
      </TabsContent>
      </Tabs>
    </div>
  );
}
