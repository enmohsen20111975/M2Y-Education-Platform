/**
 * Public surface of the canonical hydraulic simulator domain (Wave W8-C).
 */
export type {
  CylinderParams,
  DirectionalValveParams,
  HydraulicCircuitModel,
  HydraulicComponent,
  HydraulicComponentKind,
  HydraulicCylinderResult,
  HydraulicElementResult,
  HydraulicNodeResult,
  HydraulicSolveResult,
  HydraulicTerminal,
  HydraulicWire,
  PipeParams,
  PumpParams,
  ReliefValveParams,
  ThrottleValveParams,
} from "./types";
export { cylinderCapAreaM2, HYDRAULIC_KIND_LABELS_AR, terminalLabelAr } from "./types";
export {
  allowedTerminals,
  cylinderLoadPressureBar,
  hydraulicPowerKw,
  orificeDerivative,
  orificeFlowLMin,
  orificeGainLMinPerSqrtBar,
  pipeResistanceBarPerLMin,
} from "./network";
export { solveHydraulicCircuit, validateHydraulicCircuit } from "./solver";
export { parseHydraulicCircuit, serializeHydraulicCircuit } from "./io";
export { cloneHydraulicPreset, HYDRAULIC_PRESETS, type HydraulicPreset } from "./presets";
