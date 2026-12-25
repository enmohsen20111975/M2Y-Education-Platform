/**
 * Canonical hydraulic element physics (Wave W8-C). Pure functions only —
 * the Newton solver and the tests both consume these exact laws:
 *  - Hagen–Poiseuille laminar pipe resistance (linear in flow);
 *  - turbulent orifice law for throttles / open directional valves;
 *  - textbook linearized relief valve (post-cracking slope);
 *  - cylinder load pressure from force / cap area.
 */
import type { HydraulicCircuitModel, HydraulicComponent, HydraulicWire } from "./types";
import { cylinderCapAreaM2 } from "./types";
import { DisjointSet } from "../shared/graph";

/** Regularization constant (bar) keeping the orifice derivative finite at Δp = 0. */
export const ORIFICE_EPSILON_BAR = 1e-8;

/** Turbulent orifice gain: Q [L/min] = K · √(Δp [bar]). */
export function orificeGainLMinPerSqrtBar(areaMm2: number, dischargeCoefficient: number, densityKgM3: number): number {
  const areaM2 = areaMm2 * 1e-6;
  return 60000 * dischargeCoefficient * areaM2 * Math.sqrt((2 * 1e5) / densityKgM3);
}

/** Orifice flow (L/min) from Δp in bar — smooth, sign-preserving. */
export function orificeFlowLMin(gain: number, deltaPBar: number): number {
  return (gain * deltaPBar) / Math.sqrt(Math.abs(deltaPBar) + ORIFICE_EPSILON_BAR);
}

/** dQ/dΔp of the regularized orifice law (analytic). */
export function orificeDerivative(gain: number, deltaPBar: number): number {
  const u = Math.abs(deltaPBar) + ORIFICE_EPSILON_BAR;
  return (gain / Math.sqrt(u)) * (1 - Math.abs(deltaPBar) / (2 * u));
}

/** Hagen–Poiseuille resistance: Δp [bar] = R · Q [L/min]. */
export function pipeResistanceBarPerLMin(lengthM: number, diameterMm: number, viscosityPaS: number): number {
  const diameterM = diameterMm / 1000;
  return (128 * viscosityPaS * lengthM) / (Math.PI * Math.pow(diameterM, 4) * 1e5 * 60000);
}

/** Load pressure a cylinder must reach before moving (bar). */
export function cylinderLoadPressureBar(loadForceN: number, boreMm: number): number {
  return (loadForceN / cylinderCapAreaM2(boreMm)) / 1e5;
}

/** Hydraulic power [kW] from pressure [bar] and flow [L/min]. */
export function hydraulicPowerKw(pressureBar: number, flowLMin: number): number {
  return (pressureBar * flowLMin) / 600;
}

export interface PreparedNetwork {
  model: HydraulicCircuitModel;
  /** Sorted wire groups (electrical-node analogue). */
  groups: string[];
  /** Representative → sorted member terminal keys ("compId#terminal"). */
  members: Map<string, string[]>;
  groupOf(componentId: string, terminal: "a" | "b"): string;
  /** Groups holding a relief or cylinder inlet (tank-attached branches). */
  reliefGroups: { component: HydraulicComponent & { kind: "relief-valve" }; group: string }[];
  cylinderGroups: { component: HydraulicComponent & { kind: "cylinder" }; group: string }[];
  pumpGroups: { component: HydraulicComponent & { kind: "pump" }; group: string }[];
  twoTerminal: {
    component: HydraulicComponent;
    fromGroup: string;
    toGroup: string;
  }[];
}

/** Terminal each kind exposes on the canvas ("b" = source handle, "a" = target handle). */
export function allowedTerminals(kind: HydraulicComponent["kind"]): ("a" | "b")[] {
  switch (kind) {
    case "pump":
      return ["b"];
    case "relief-valve":
    case "cylinder":
      return ["a"];
    default:
      return ["a", "b"];
  }
}

function wireEndpoint(wire: HydraulicWire, side: "from" | "to"): { componentId: string; terminal: "a" | "b" } {
  const prefix = side === "from" ? "from" : "to";
  const record = wire as unknown as Record<string, string>;
  return { componentId: record[`${prefix}ComponentId`], terminal: record[`${prefix}Terminal`] as "a" | "b" };
}

/**
 * Groups the model's terminals via wires and classifies every component by
 * its attachment points. Validation of endpoints happens in solver.ts.
 */
export function prepareNetwork(model: HydraulicCircuitModel): PreparedNetwork {
  const keys = new Set<string>();
  for (const component of model.components) {
    for (const terminal of allowedTerminals(component.kind)) keys.add(`${component.id}#${terminal}`);
  }
  const sets = new DisjointSet();
  for (const key of keys) sets.find(key);
  for (const wire of model.wires) {
    const from = wireEndpoint(wire, "from");
    const to = wireEndpoint(wire, "to");
    sets.union(`${from.componentId}#${from.terminal}`, `${to.componentId}#${to.terminal}`);
  }
  const groupOf = (componentId: string, terminal: "a" | "b") => sets.find(`${componentId}#${terminal}`);
  const members = sets.groups();

  const byKind = <K extends HydraulicComponent["kind"]>(kind: K, terminal: "a" | "b") =>
    (model.components
      .filter((component) => component.kind === kind) as (HydraulicComponent & { kind: K })[])
      .sort((a, b) => a.id.localeCompare(b.id))
      .map((component) => ({ component, group: groupOf(component.id, terminal) }));

  return {
    model,
    groups: [...new Set([...keys].map((key) => sets.find(key)))].sort(),
    members,
    groupOf,
    reliefGroups: byKind("relief-valve", "a"),
    cylinderGroups: byKind("cylinder", "a"),
    pumpGroups: byKind("pump", "b"),
    twoTerminal: model.components
      .filter((component) => component.kind === "pipe" || component.kind === "throttle-valve" || component.kind === "directional-valve")
      .sort((a, b) => a.id.localeCompare(b.id))
      .map((component) => ({ component, fromGroup: groupOf(component.id, "a"), toGroup: groupOf(component.id, "b") })),
  };
}
