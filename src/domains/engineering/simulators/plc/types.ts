/**
 * Typed ladder-logic model for the PLC & Ladder Logic simulator (Wave
 * SIM-PLC-ARMY). Ported and type-hardened from the reference
 * `staging-sources/sim-plc-ref/electrical/PLCSimulator.js` — pure TypeScript,
 * zero dependencies (Constitution §4/§5).
 *
 * Addressing (single bank, 8 bits each as per the lab panels):
 *  - Inputs  `I0.0..I0.7`  - digital inputs from field devices
 *  - Outputs `Q0.0..Q0.7`  - digital outputs to actuators/LEDs
 *  - Memory  `M0.0..M0.7`  - internal seal-in / interlock bits
 *  - Timers  `T0..T7`      - TON / TOF done bits (T0..T7)
 *  - Counters `C0..C7`     - CTU done bits (C0..C7)
 */

export type ContactMode = "xic" | "xio";
export type CoilMode = "ote" | "otl" | "otu";
export type TimerMode = "ton" | "tof";
export type CounterMode = "ctu";

export interface ContactElement {
  readonly kind: "contact";
  readonly mode: ContactMode;
  /** Examined bit: `I0.0`, `Q0.1`, `M0.2`, `T0`, `C0`. */
  readonly address: string;
  readonly labelAr?: string;
}

export interface CoilElement {
  readonly kind: "coil";
  readonly mode: CoilMode;
  /** Driven bit: `Q0.x` / `M0.x` (OTU also resets `C0`/`T0`). */
  readonly address: string;
  readonly labelAr?: string;
}

export interface TimerElement {
  readonly kind: "timer";
  readonly mode: TimerMode;
  /** Timer instance key, e.g. `T0`. */
  readonly address: string;
  readonly presetMs: number;
  readonly labelAr?: string;
}

export interface CounterElement {
  readonly kind: "counter";
  readonly mode: CounterMode;
  /** Counter instance key, e.g. `C0`. */
  readonly address: string;
  readonly preset: number;
  readonly labelAr?: string;
}

/** Parallel OR paths (used for seal-in branches). Paths hold contacts only. */
export interface BranchElement {
  readonly kind: "branch";
  readonly paths: readonly (readonly ContactElement[])[];
}

export type LadderElement =
  | ContactElement
  | CoilElement
  | BranchElement
  | TimerElement
  | CounterElement;

export interface LadderRung {
  readonly id: string;
  readonly commentAr?: string;
  /** Evaluated left→right; branch passes when ANY path passes. */
  readonly elements: readonly LadderElement[];
}

export interface LadderProgram {
  readonly id: string;
  readonly nameAr: string;
  readonly descriptionAr: string;
  readonly rungs: readonly LadderRung[];
}

export interface TimerState {
  accumulatedMs: number;
  done: boolean;
}

export interface CounterState {
  accumulated: number;
  done: boolean;
}

export interface PlcMemory {
  readonly inputs: Record<string, boolean>;
  readonly outputs: Record<string, boolean>;
  readonly memory: Record<string, boolean>;
  readonly timers: Record<string, TimerState>;
  readonly counters: Record<string, CounterState>;
  /** Internal previous-scan bits (counter rising-edge detection). */
  readonly edge: Record<string, boolean>;
}

/** Physical I/O meaning declared by a preset (drives the lab panels). */
export interface IoLegendEntry {
  readonly address: string;
  readonly labelAr: string;
}

export interface PlcPreset {
  readonly id: string;
  readonly nameAr: string;
  readonly descriptionAr: string;
  readonly program: LadderProgram;
  readonly inputs: readonly IoLegendEntry[];
  readonly outputs: readonly IoLegendEntry[];
}

export const INPUT_LIMIT = 8;
export const OUTPUT_LIMIT = 8;
export const MEMORY_LIMIT = 8;
export const TIMER_LIMIT = 8;
export const COUNTER_LIMIT = 8;

const ADDRESS_PATTERN = /^([IQM])([01])\.([0-7])$/;
const TIMER_PATTERN = /^T([0-7])$/;
const COUNTER_PATTERN = /^C([0-7])$/;

/** Validates a bit address (`I0.0`, `Q0.7`, `M1.3`, `T0`, `C5`). */
export function isValidAddress(address: string): boolean {
  return ADDRESS_PATTERN.test(address) || TIMER_PATTERN.test(address) || COUNTER_PATTERN.test(address);
}

/** Normalizes an address key (currently identity — kept for future banks). */
export function normalizeAddress(address: string): string {
  if (!isValidAddress(address)) {
    throw new Error(`plc: عنوان غير صالح «${address}» — استخدم I/Q/M0.0..0.7 أو T0..T7 أو C0..C7`);
  }
  return address;
}
