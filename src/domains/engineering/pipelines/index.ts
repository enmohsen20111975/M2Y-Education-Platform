/**
 * Pipelines registry (ENG-PIPELINES-AND-ACADEMY): the canonical list of
 * multi-step engineering pipelines served to the UI and tests. Every pipeline
 * is a pure data+function definition — no I/O, deterministic order.
 */

import type { EngineeringPipeline } from "./types";
import { lvCableSizing, voltageDropCalculator } from "./data-electrical-a";
import { busbarSizing, pfCorrection } from "./data-electrical-b";
import { cableBreakerSelection, motorStarterSizing } from "./data-electrical-c";
import { beamDesign, hvacCoolingLoad } from "./data-civil-hvac";

export const ENGINEERING_PIPELINES: readonly EngineeringPipeline[] = [
  lvCableSizing,
  voltageDropCalculator,
  busbarSizing,
  pfCorrection,
  motorStarterSizing,
  cableBreakerSelection,
  beamDesign,
  hvacCoolingLoad,
];

export function getPipeline(id: string): EngineeringPipeline | undefined {
  return ENGINEERING_PIPELINES.find((pipeline) => pipeline.id === id);
}

export * from "./types";
export type { PipelineInputBundle, PipelineInputValue } from "./pipeline-engine";
export {
  runPipeline,
  runPipelineStep,
  validateStepInputs,
  formatOutputValue,
  countPipelinesByDomain,
} from "./pipeline-engine";
