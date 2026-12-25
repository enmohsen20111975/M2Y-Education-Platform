/**
 * Canonical electrical DC circuit model (Wave W8-C, docs/04: @xyflow/react
 * canvas + clean TypeScript solver). Every displayable default label goes
 * through these Arabic literals once — the UI never redefines physics text.
 */
import type { SimulatorIssue } from "../shared/issues";

export type ElectricalComponentKind = "voltage-source" | "resistor" | "load" | "switch";
export type ElectricalTerminal = "a" | "b";

/** Wire drawn on the canvas: from terminal (right side "b") into terminal (left side "a"). */
export interface ElectricalWire {
  id: string;
  fromComponentId: string;
  fromTerminal: ElectricalTerminal;
  toComponentId: string;
  toTerminal: ElectricalTerminal;
}

export interface VoltageSourceParams {
  /** EMF in volts (V). */
  voltage: number;
  /** Current limit for the overcurrent warning (A). */
  maxCurrent: number;
}

export interface ResistorParams {
  /** Resistance in ohms (Ω). */
  resistance: number;
  /** Current limit for the overcurrent warning (A). */
  maxCurrent: number;
}

/** Physical load (motor / lamp): resistance derived from rated V & W. */
export interface LoadParams {
  ratedVoltage: number;
  ratedPower: number;
}

export interface SwitchParams {
  closed: boolean;
}

export type ElectricalComponent =
  | { id: string; label: string; kind: "voltage-source"; x: number; y: number; params: VoltageSourceParams }
  | { id: string; label: string; kind: "resistor"; x: number; y: number; params: ResistorParams }
  | { id: string; label: string; kind: "load"; x: number; y: number; params: LoadParams }
  | { id: string; label: string; kind: "switch"; x: number; y: number; params: SwitchParams };

export interface ElectricalCircuitModel {
  title: string;
  components: ElectricalComponent[];
  wires: ElectricalWire[];
}

/** One solved wire junction (electrical node). */
export interface ElectricalNodeResult {
  label: string;
  /** Potential in volts relative to the circuit reference (ground). */
  voltageV: number;
}

export interface ElectricalElementResult {
  id: string;
  label: string;
  kind: ElectricalComponentKind;
  /** Signed current from terminal a → b (A). */
  currentA: number;
  voltageDropV: number;
  /** Dissipated (resistive) or delivered (source) power (W). */
  powerW: number;
  detailAr: string;
}

export interface ElectricalSolveResult {
  status: "solved" | "open-circuit";
  /** V/I for single-source circuits; null when undefined (multi-source or open). */
  equivalentResistanceOhms: number | null;
  /** Total power delivered by all sources (W). */
  totalDeliveredPowerW: number;
  nodes: ElectricalNodeResult[];
  elements: ElectricalElementResult[];
  issues: SimulatorIssue[];
}

/** Terminal label used in junction names ("أ" left, "ب" right). */
export function terminalLabelAr(terminal: ElectricalTerminal): string {
  return terminal === "a" ? "أ" : "ب";
}

export const ELECTRICAL_KIND_LABELS_AR: Record<ElectricalComponentKind, string> = {
  "voltage-source": "مصدر جهد",
  resistor: "مقاومة",
  load: "حمل",
  switch: "مفتاح",
};
