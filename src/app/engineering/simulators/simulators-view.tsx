"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, BookOpenCheck, CircuitBoard, Droplets, GraduationCap, Network, Zap } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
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
 */
export function SimulatorsView() {
  return (
    <div className="space-y-4">
      <Button asChild variant="outline" size="sm" className="w-fit">
        <Link href="/engineering/simulators/logic">
          <CircuitBoard className="h-4 w-4" aria-hidden="true" />
          محاكي البوابات المنطقية الرقمية (جديد)
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </Link>
      </Button>
      <Tabs defaultValue="electrical" className="space-y-6">
      <TabsList aria-label="اختيار المحاكي أو التحدي">
        <TabsTrigger value="electrical" className="gap-2">
          <Zap className="h-4 w-4" aria-hidden="true" />
          الكهربائي
        </TabsTrigger>
        <TabsTrigger value="hydraulic" className="gap-2">
          <Droplets className="h-4 w-4" aria-hidden="true" />
          الهيدروليكي
        </TabsTrigger>
        <TabsTrigger value="plc" className="gap-2">
          <Network className="h-4 w-4" aria-hidden="true" />
          PLC والسلم المنطقي
        </TabsTrigger>
        <TabsTrigger value="training" className="gap-2">
          <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
          التدريب التفاعلي والكتالوج
        </TabsTrigger>
        <TabsTrigger value="challenges" className="gap-2">
          <GraduationCap className="h-4 w-4" aria-hidden="true" />
          التحديات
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
