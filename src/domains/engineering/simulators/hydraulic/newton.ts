/**
 * Damped-Newton case solver for the hydraulic network (Wave W8-C).
 * Each complementarity case (relief open/closed × cylinder moving/stalled)
 * is a smooth nonlinear system: KCL rows for every non-tank pressure node,
 * with moving cylinders pinning their node to the load pressure and adding
 * a flow unknown. Deterministic: fixed seed, fixed iteration cap, fixed
 * damping rule — no randomness (Constitution §11.6).
 */
import { LinearSystemError, solveLinearSystem } from "../shared/linalg";
import {
  cylinderLoadPressureBar,
  orificeDerivative,
  orificeFlowLMin,
  orificeGainLMinPerSqrtBar,
  pipeResistanceBarPerLMin,
  type PreparedNetwork,
} from "./network";

export interface CaseChoice {
  reliefOpen: boolean[];
  cylinderMoving: boolean[];
}

export interface CaseSolution {
  pressures: Map<string, number>;
  cylinderFlows: number[];
  reliefFlows: number[];
  twoTerminalFlows: number[];
}

/** Spool-valve discharge coefficient (equivalent orifice model). */
const DIRECTIONAL_VALVE_CD = 0.8;
const NEWTON_TOLERANCE_LMIN = 1e-10;
const NEWTON_MAX_ITERATIONS = 200;
const NEWTON_MAX_HALVINGS = 20;

export function enumerateCases(reliefCount: number, cylinderCount: number): CaseChoice[] {
  const cases: CaseChoice[] = [];
  const total = reliefCount + cylinderCount;
  for (let mask = 0; mask < 1 << total; mask += 1) {
    cases.push({
      reliefOpen: Array.from({ length: reliefCount }, (_, index) => ((mask >> index) & 1) === 1),
      cylinderMoving: Array.from({ length: cylinderCount }, (_, index) => ((mask >> (reliefCount + index)) & 1) === 1),
    });
  }
  return cases;
}

interface ElementLaw {
  type: "linear" | "orifice";
  value: number;
}

/**
 * Solves one case. Returns null when the case is infeasible (singular,
 * diverging, or structurally contradictory) — the orchestrator then tries
 * the next case, keeping the first physically consistent solution.
 */
export function solveCase(network: PreparedNetwork, choice: CaseChoice): CaseSolution | null {
  const { model } = network;

  // Moving cylinders pin their node to the load pressure (deterministic:
  // the first cylinder by id wins if two share a node).
  const pins = new Map<string, number>();
  network.cylinderGroups.forEach((entry, index) => {
    if (!choice.cylinderMoving[index]) return;
    const required = cylinderLoadPressureBar(entry.component.params.loadForceN, entry.component.params.boreMm);
    if (!pins.has(entry.group)) pins.set(entry.group, required);
  });

  // One KCL row per non-tank node; one pressure column per unpinned node;
  // one flow column per moving cylinder. Nodes with zero active attachments
  // in the current case (e.g. a branch isolated by a blocked valve and a
  // stalled cylinder) are floating — excluded from the system, pressure 0.
  const activeGroups = new Set<string>();
  for (const { component, fromGroup, toGroup } of network.twoTerminal) {
    if (component.kind === "directional-valve" && !component.params.open) continue;
    activeGroups.add(fromGroup);
    activeGroups.add(toGroup);
  }
  network.reliefGroups.forEach((entry, index) => {
    if (choice.reliefOpen[index]) activeGroups.add(entry.group);
  });
  network.cylinderGroups.forEach((entry, index) => {
    if (choice.cylinderMoving[index]) activeGroups.add(entry.group);
  });

  const rowIndex = new Map<string, number>();
  network.groups.filter((group) => activeGroups.has(group)).forEach((group, index) => rowIndex.set(group, index));
  const pressureCol = new Map<string, number>();
  let freeCount = 0;
  for (const group of network.groups) {
    if (!pins.has(group) && activeGroups.has(group)) {
      pressureCol.set(group, freeCount);
      freeCount += 1;
    }
  }
  const movingCylinders = network.cylinderGroups
    .map((entry, index) => ({ entry, moving: choice.cylinderMoving[index] }))
    .filter((item) => item.moving);
  const unknownCount = freeCount + movingCylinders.length;
  if (unknownCount === 0 || unknownCount !== rowIndex.size) return null;

  const lawData: (ElementLaw | null)[] = network.twoTerminal.map(({ component }) => {
    if (component.kind === "pipe") {
      return { type: "linear", value: pipeResistanceBarPerLMin(component.params.lengthM, component.params.diameterMm, model.viscosityPaS) };
    }
    if (component.kind === "throttle-valve") {
      return { type: "orifice", value: orificeGainLMinPerSqrtBar(component.params.areaMm2, component.params.dischargeCoefficient, model.densityKgM3) };
    }
    if (component.kind === "directional-valve" && component.params.open) {
      return { type: "orifice", value: orificeGainLMinPerSqrtBar(component.params.areaMm2, DIRECTIONAL_VALVE_CD, model.densityKgM3) };
    }
    return null;
  });

  const pressureOf = (group: string, state: readonly number[]): number => {
    const column = pressureCol.get(group);
    if (column !== undefined) return state[column];
    const pin = pins.get(group);
    return pin === undefined ? 0 : pin;
  };

  const assemble = (state: readonly number[]): { f: number[]; j: number[][] } => {
    const f = new Array<number>(unknownCount).fill(0);
    const j: number[][] = Array.from({ length: unknownCount }, () => new Array<number>(unknownCount).fill(0));

    for (let elementIndex = 0; elementIndex < network.twoTerminal.length; elementIndex += 1) {
      const data = lawData[elementIndex];
      if (!data) continue;
      const { fromGroup, toGroup } = network.twoTerminal[elementIndex];
      const delta = pressureOf(fromGroup, state) - pressureOf(toGroup, state);
      let flow: number;
      let dFrom: number;
      let dTo: number;
      if (data.type === "orifice") {
        flow = orificeFlowLMin(data.value, delta);
        const derivative = orificeDerivative(data.value, delta);
        dFrom = derivative;
        dTo = -derivative;
      } else {
        flow = delta / data.value;
        dFrom = 1 / data.value;
        dTo = -1 / data.value;
      }
      const fromRow = rowIndex.get(fromGroup);
      const toRow = rowIndex.get(toGroup);
      const fromCol = pressureCol.get(fromGroup);
      const toCol = pressureCol.get(toGroup);
      if (fromRow !== undefined) {
        f[fromRow] += flow;
        if (fromCol !== undefined) j[fromRow][fromCol] += dFrom;
        if (toCol !== undefined) j[fromRow][toCol] += dTo;
      }
      if (toRow !== undefined) {
        f[toRow] -= flow;
        if (fromCol !== undefined) j[toRow][fromCol] -= dFrom;
        if (toCol !== undefined) j[toRow][toCol] -= dTo;
      }
    }

    network.reliefGroups.forEach((entry, index) => {
      if (!choice.reliefOpen[index]) return;
      const row = rowIndex.get(entry.group);
      if (row === undefined) return;
      const params = entry.component.params;
      const pressure = pressureOf(entry.group, state);
      f[row] += (pressure - params.setPressureBar) / params.resistanceBarPerLMin;
      const column = pressureCol.get(entry.group);
      if (column !== undefined) j[row][column] += 1 / params.resistanceBarPerLMin;
    });

    movingCylinders.forEach((item, slot) => {
      const column = freeCount + slot;
      const row = rowIndex.get(item.entry.group);
      if (row === undefined) return;
      f[row] += state[column];
      j[row][column] += 1;
    });

    for (const { component, group } of network.pumpGroups) {
      const row = rowIndex.get(group);
      if (row === undefined) continue;
      f[row] -= component.params.flowRateLMin;
    }
    return { f, j };
  };

  const residualOf = (state: readonly number[]): number => {
    const { f } = assemble(state);
    return f.reduce((max, value) => Math.max(max, Math.abs(value)), 0);
  };

  let state = new Array<number>(unknownCount).fill(0);
  const seed = pins.size > 0 ? Math.min(...pins.values()) : 0;
  for (const [, column] of pressureCol) state[column] = seed;
  let residual = residualOf(state);

  for (let iteration = 0; iteration < NEWTON_MAX_ITERATIONS && residual > NEWTON_TOLERANCE_LMIN; iteration += 1) {
    const { f, j } = assemble(state);
    let step: number[];
    try {
      step = solveLinearSystem(j, f.map((value) => -value));
    } catch (error) {
      if (error instanceof LinearSystemError) return null;
      throw error;
    }
    let improved = false;
    let damping = 1;
    for (let attempt = 0; attempt < NEWTON_MAX_HALVINGS; attempt += 1) {
      const candidate = state.map((value, index) => value + damping * step[index]);
      const candidateResidual = residualOf(candidate);
      if (candidateResidual < residual) {
        state = candidate;
        residual = candidateResidual;
        improved = true;
        break;
      }
      damping /= 2;
    }
    if (!improved) return null;
  }
  if (residual > NEWTON_TOLERANCE_LMIN) return null;

  const pressures = new Map<string, number>();
  for (const group of network.groups) pressures.set(group, pressureOf(group, state));

  const cylinderFlows = network.cylinderGroups.map((entry, index) => {
    if (!choice.cylinderMoving[index]) return 0;
    const slot = movingCylinders.findIndex((item) => item.entry.component.id === entry.component.id);
    return state[freeCount + slot];
  });
  const reliefFlows = network.reliefGroups.map((entry, index) => {
    if (!choice.reliefOpen[index]) return 0;
    const pressure = pressures.get(entry.group) ?? 0;
    return (pressure - entry.component.params.setPressureBar) / entry.component.params.resistanceBarPerLMin;
  });
  const twoTerminalFlows = network.twoTerminal.map((_, elementIndex) => {
    const data = lawData[elementIndex];
    if (!data) return 0;
    const { fromGroup, toGroup } = network.twoTerminal[elementIndex];
    const delta = (pressures.get(fromGroup) ?? 0) - (pressures.get(toGroup) ?? 0);
    return data.type === "orifice" ? orificeFlowLMin(data.value, delta) : delta / data.value;
  });

  return { pressures, cylinderFlows, reliefFlows, twoTerminalFlows };
}
