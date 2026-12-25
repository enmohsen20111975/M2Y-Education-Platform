"use client";

import * as React from "react";
import { Droplets, Zap } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ElectricalSimulatorView } from "./electrical/electrical-simulator-view";
import { HydraulicSimulatorView } from "./hydraulic/hydraulic-simulator-view";

/**
 * Simulators hub (Wave W8-C): one canonical tabs surface switching between
 * the electrical and the hydraulic interactive simulators. Each tab owns its
 * model and solver; nothing is shared between the two runs.
 */
export function SimulatorsView() {
  return (
    <Tabs defaultValue="electrical" className="space-y-6">
      <TabsList aria-label="اختيار المحاكي">
        <TabsTrigger value="electrical" className="gap-2">
          <Zap className="h-4 w-4" aria-hidden="true" />
          المحاكي الكهربائي
        </TabsTrigger>
        <TabsTrigger value="hydraulic" className="gap-2">
          <Droplets className="h-4 w-4" aria-hidden="true" />
          المحاكي الهيدروليكي
        </TabsTrigger>
      </TabsList>
      <TabsContent value="electrical">
        <ElectricalSimulatorView />
      </TabsContent>
      <TabsContent value="hydraulic">
        <HydraulicSimulatorView />
      </TabsContent>
    </Tabs>
  );
}
