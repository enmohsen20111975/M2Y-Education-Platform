/**
 * Canonical hydraulic circuit model (Wave W8-C, docs/04: @xyflow/react
 * canvas + clean TypeScript solver). Gauge pressures with an implicit tank
 * at 0 bar: pump/relief/cylinder are single-terminal elements, pipes/valves
 * are two-terminal series elements.
 */
import type { SimulatorIssue } from "../shared/issues";

export type HydraulicComponentKind = "pump" | "relief-valve" | "directional-valve" | "throttle-valve" | "pipe" | "cylinder";
export type HydraulicTerminal = "a" | "b";

export interface HydraulicWire {
  id: string;
  fromComponentId: string;
  fromTerminal: HydraulicTerminal;
  toComponentId: string;
  toTerminal: HydraulicTerminal;
}

export interface PumpParams {
  /** Delivered flow (L/min) — positive-displacement flow source. */
  flowRateLMin: number;
  /** Maximum outlet pressure before internal relief (bar). */
  maxPressureBar: number;
}

export interface ReliefValveParams {
  /** Cracking pressure (bar). */
  setPressureBar: number;
  /** Post-cracking slope (bar per L/min) — textbook linearization. */
  resistanceBarPerLMin: number;
}

export interface DirectionalValveParams {
  /** open = flow path, blocked = closed center. */
  open: boolean;
  /** Equivalent orifice area when open (mm²). */
  areaMm2: number;
}

export interface ThrottleValveParams {
  /** Orifice area (mm²). */
  areaMm2: number;
  /** Discharge coefficient (0.1–1). */
  dischargeCoefficient: number;
}

export interface PipeParams {
  lengthM: number;
  diameterMm: number;
}

export interface CylinderParams {
  /** Piston bore (mm) — cap-side area is the working area. */
  boreMm: number;
  /** External load force on the rod (N). */
  loadForceN: number;
}

export type HydraulicComponent =
  | { id: string; label: string; kind: "pump"; x: number; y: number; params: PumpParams }
  | { id: string; label: string; kind: "relief-valve"; x: number; y: number; params: ReliefValveParams }
  | { id: string; label: string; kind: "directional-valve"; x: number; y: number; params: DirectionalValveParams }
  | { id: string; label: string; kind: "throttle-valve"; x: number; y: number; params: ThrottleValveParams }
  | { id: string; label: string; kind: "pipe"; x: number; y: number; params: PipeParams }
  | { id: string; label: string; kind: "cylinder"; x: number; y: number; params: CylinderParams };

export interface HydraulicCircuitModel {
  title: string;
  /** Fluid density (kg/m³), default ISO VG46 oil ≈ 870. */
  densityKgM3: number;
  /** Dynamic viscosity (Pa·s), default ≈ 0.03 at 40°C. */
  viscosityPaS: number;
  components: HydraulicComponent[];
  wires: HydraulicWire[];
}

export interface HydraulicNodeResult {
  label: string;
  pressureBar: number;
}

export interface HydraulicElementResult {
  id: string;
  label: string;
  kind: HydraulicComponentKind;
  /** Flow through the element (L/min, direction a→b where applicable). */
  flowLMin: number;
  pressureDropBar: number;
  detailAr: string;
}

export interface HydraulicCylinderResult {
  id: string;
  label: string;
  state: "moving" | "stalled";
  /** Flow entering the cap side (L/min). */
  flowLMin: number;
  /** Available/developed force (N) = pressure × cap area. */
  forceN: number;
  /** Rod extension speed (mm/s). */
  velocityMmS: number;
  /** Pressure required to lift the load (bar). */
  requiredPressureBar: number;
  /** Pressure actually applied to the piston (bar). */
  achievedPressureBar: number;
}

export interface HydraulicSolveResult {
  status: "solved" | "blocked";
  pumpOutletPressureBar: number;
  totalPumpFlowLMin: number;
  totalHydraulicPowerKw: number;
  nodes: HydraulicNodeResult[];
  elements: HydraulicElementResult[];
  cylinders: HydraulicCylinderResult[];
  issues: SimulatorIssue[];
}

/** Terminal label used in junction names ("أ" left, "ب" right). */
export function terminalLabelAr(terminal: HydraulicTerminal): string {
  return terminal === "a" ? "أ" : "ب";
}

export const HYDRAULIC_KIND_LABELS_AR: Record<HydraulicComponentKind, string> = {
  pump: "مضخة",
  "relief-valve": "صمام أمان",
  "directional-valve": "صمام توجيه",
  "throttle-valve": "صمام خنق",
  pipe: "أنبوب",
  cylinder: "أسطوانة",
};

/** Piston cap-side area in m² (imported by solver and tests). */
export function cylinderCapAreaM2(boreMm: number): number {
  return (Math.PI * Math.pow(boreMm / 1000, 2)) / 4;
}
