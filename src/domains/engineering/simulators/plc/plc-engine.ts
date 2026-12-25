/**
 * Pure PLC scan-cycle engine (Wave SIM-PLC-ARMY) — ported & type-hardened from
 * `staging-sources/sim-plc-ref/electrical/PLCSimulator.js`.
 *
 * Standard scan sequence per `scanCycle` call:
 *   1. READ INPUTS  — snapshot the provided input map into memory
 *   2. EXECUTE      — evaluate every rung left→right (branch = parallel OR)
 *   3. WRITE OUTPUTS — outputs already written through coils during execution
 *
 * Timers accumulate by the passed scan period `dtMs` (deterministic — no wall
 * clock), counters count rising edges, OTL/OTU latch/unlatch bits, and an
 * OTU on a timer/counter address resets it. Zero dependencies, no I/O —
 * fully testable (Constitution §4).
 */
import {
  isValidAddress,
  type CounterState,
  type LadderElement,
  type LadderProgram,
  type LadderRung,
  type PlcMemory,
  type TimerState,
} from "./types";

export function createPlcMemory(): PlcMemory {
  const outputs: Record<string, boolean> = {};
  const memoryBits: Record<string, boolean> = {};
  for (let slot = 0; slot < 8; slot += 1) {
    outputs[`Q0.${slot}`] = false;
    memoryBits[`M0.${slot}`] = false;
  }
  return {
    inputs: {},
    outputs,
    memory: memoryBits,
    timers: {},
    counters: {},
    edge: {},
  };
}

function ensureTimer(memory: PlcMemory, address: string): TimerState {
  return (memory.timers[address] ??= { accumulatedMs: 0, done: false });
}

function ensureCounter(memory: PlcMemory, address: string): CounterState {
  return (memory.counters[address] ??= { accumulated: 0, done: false });
}

/** Reads any examined bit: I / Q / M / T(done) / C(done). */
export function readBit(memory: PlcMemory, address: string): boolean {
  if (!isValidAddress(address)) return false;
  const head = address.charAt(0);
  switch (head) {
    case "I":
      return memory.inputs[address] === true;
    case "Q":
      return memory.outputs[address] === true;
    case "M":
      return memory.memory[address] === true;
    case "T":
      return memory.timers[address]?.done === true;
    case "C":
      return memory.counters[address]?.done === true;
    default:
      return false;
  }
}

function evaluateContact(memory: PlcMemory, address: string, mode: "xic" | "xio", powerFlow: boolean): boolean {
  if (!powerFlow) return false;
  const value = readBit(memory, address);
  return mode === "xic" ? value : !value;
}

/** Evaluates parallel OR paths of contacts (seal-in branches). */
function evaluateBranch(
  memory: PlcMemory,
  paths: readonly (readonly { mode: "xic" | "xio"; address: string }[])[],
  powerFlow: boolean,
): boolean {
  if (!powerFlow) return false;
  return paths.some((path) =>
    path.every((contact) => evaluateContact(memory, contact.address, contact.mode, true)),
  );
}

/** Writes a coil; OTL/OTU latch, OTU also resets timers/counters. */
function writeCoil(memory: PlcMemory, address: string, mode: "ote" | "otl" | "otu", powerFlow: boolean): void {
  if (!isValidAddress(address)) return;
  const head = address.charAt(0);
  if (head === "Q") {
    if (mode === "ote") memory.outputs[address] = powerFlow;
    else if (mode === "otl" && powerFlow) memory.outputs[address] = true;
    else if (mode === "otu" && powerFlow) memory.outputs[address] = false;
    return;
  }
  if (head === "M") {
    if (mode === "ote") memory.memory[address] = powerFlow;
    else if (mode === "otl" && powerFlow) memory.memory[address] = true;
    else if (mode === "otu" && powerFlow) memory.memory[address] = false;
    return;
  }
  // Reset coils on timer/counter instances.
  if (mode === "otu" && powerFlow) {
    if (head === "T") memory.timers[address] = { accumulatedMs: 0, done: false };
    if (head === "C") memory.counters[address] = { accumulated: 0, done: false };
  }
}

function evaluateTimer(
  memory: PlcMemory,
  state: TimerState,
  mode: "ton" | "tof",
  presetMs: number,
  powerFlow: boolean,
  dtMs: number,
): boolean {
  if (mode === "ton") {
    if (powerFlow) {
      state.accumulatedMs = Math.min(state.accumulatedMs + dtMs, presetMs);
      state.done = state.accumulatedMs >= presetMs;
    } else {
      state.accumulatedMs = 0;
      state.done = false;
    }
    return state.done;
  }
  // TOF: done while rung is powered; counts down delay after power drop.
  if (powerFlow) {
    state.accumulatedMs = 0;
    state.done = true;
    return state.done;
  }
  if (state.done) {
    state.accumulatedMs = Math.min(state.accumulatedMs + dtMs, presetMs);
    state.done = state.accumulatedMs < presetMs;
  }
  return state.done;
}

/** Evaluates one rung against memory for this scan tick. */
export function evaluateRung(
  memory: PlcMemory,
  rung: LadderRung,
  dtMs: number,
): void {
  // Every instruction executes each scan (like real ladder execution): a
  // blocked contact keeps power false downstream, which correctly resets OTE
  // coils and TON timers instead of freezing them.
  let powerFlow = true;
  for (const element of rung.elements) {
    powerFlow = applyElement(memory, element, powerFlow, dtMs);
  }
}

function applyElement(
  memory: PlcMemory,
  element: LadderElement,
  powerFlow: boolean,
  dtMs: number,
): boolean {
  switch (element.kind) {
    case "contact":
      return evaluateContact(memory, element.address, element.mode, powerFlow);
    case "branch":
      return evaluateBranch(memory, element.paths, powerFlow);
    case "coil": {
      writeCoil(memory, element.address, element.mode, powerFlow);
      return powerFlow;
    }
    case "timer": {
      const state = ensureTimer(memory, element.address);
      return evaluateTimer(memory, state, element.mode, element.presetMs, powerFlow, dtMs);
    }
    case "counter": {
      const state = ensureCounter(memory, element.address);
      const edgeKey = `ctuprev:${element.address}`;
      const previous = memory.edge[edgeKey] === true;
      const rising = powerFlow && !previous;
      if (rising) {
        state.accumulated = Math.min(state.accumulated + 1, element.preset);
        state.done = state.accumulated >= element.preset;
      }
      memory.edge[edgeKey] = powerFlow;
      return state.done;
    }
  }
}

/**
 * One full scan cycle: read inputs → execute rungs → return outputs snapshot.
 * Mutates `memory`. The input map is a FULL field snapshot (a real PLC reads
 * every input each scan): stale bits from previous scans are cleared first,
 * then the snapshot is applied — unreported inputs read false, matching
 * hardware behavior.
 */
export function scanCycle(
  program: LadderProgram,
  memory: PlcMemory,
  inputs: Readonly<Record<string, boolean>>,
  dtMs: number,
): Readonly<Record<string, boolean>> {
  for (const key of Object.keys(memory.inputs)) {
    delete memory.inputs[key];
  }
  for (const [address, value] of Object.entries(inputs)) {
    if (address.startsWith("I") && isValidAddress(address)) {
      memory.inputs[address] = value;
    }
  }
  for (const rung of program.rungs) {
    evaluateRung(memory, rung, dtMs);
  }
  return { ...memory.outputs };
}
