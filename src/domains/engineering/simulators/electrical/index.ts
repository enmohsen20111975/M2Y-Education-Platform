/**
 * Public surface of the canonical electrical simulator domain (Wave W8-C).
 */
export type {
  ElectricalCircuitModel,
  ElectricalComponent,
  ElectricalComponentKind,
  ElectricalElementResult,
  ElectricalNodeResult,
  ElectricalSolveResult,
  ElectricalTerminal,
  ElectricalWire,
  LoadParams,
  ResistorParams,
  SwitchParams,
  VoltageSourceParams,
} from "./types";
export { ELECTRICAL_KIND_LABELS_AR, terminalLabelAr } from "./types";
export { loadMaxCurrentA, loadResistanceOhms, solveElectricalCircuit, validateElectricalCircuit } from "./solver";
export { parseElectricalCircuit, serializeElectricalCircuit } from "./io";
export { cloneElectricalPreset, ELECTRICAL_PRESETS, type ElectricalPreset } from "./presets";
