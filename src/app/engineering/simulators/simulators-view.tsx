"use client";

import * as React from "react";
import { Droplets, GraduationCap, Zap } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ElectricalSimulatorView } from "./electrical/electrical-simulator-view";
import { HydraulicSimulatorView } from "./hydraulic/hydraulic-simulator-view";
import { ChallengesView } from "./challenges/challenges-view";

/**
 * Simulators hub (Waves W8-C + C3): one canonical tabs surface switching
 * between the electrical and hydraulic interactive simulators and the guided
 * active-learning challenges. Each tab owns its model and solver; nothing is
 * shared between the runs.
 */
export function SimulatorsView() {
  return (
    <Tabs defaultValue="electrical" className="space-y-6">
      <TabsList aria-label="اختيار المحاكي أو التحدي">
        <TabsTrigger value="electrical" className="gap-2">
          <Zap className="h-4 w-4" aria-hidden="true" />
          المحاكي الكهربائي
        </TabsTrigger>
        <TabsTrigger value="hydraulic" className="gap-2">
          <Droplets className="h-4 w-4" aria-hidden="true" />
          المحاكي الهيدروليكي
        </TabsTrigger>
        <TabsTrigger value="challenges" className="gap-2">
          <GraduationCap className="h-4 w-4" aria-hidden="true" />
          التحديات الموجهة
        </TabsTrigger>
      </TabsList>
      <TabsContent value="electrical">
        <ElectricalSimulatorView />
      </TabsContent>
      <TabsContent value="hydraulic">
        <HydraulicSimulatorView />
      </TabsContent>
      <TabsContent value="challenges">
        <ChallengesView />
      </TabsContent>
    </Tabs>
  );
}
