/**
 * Deterministic SINAMICS inverter engine (Wave S3-BRAVE) — ported & upgraded
 * from `staging-sources/s3-sims-harvest/sinamics/SinamicsInverterFlow.jsx`.
 *
 * Physics chain (all pure functions — zero wall-clock, zero randomness):
 *   1. GRID    : three-phase sine bank, phases shifted by 2π/3
 *   2. RECTIFIER: 6-pulse envelope = max(|sin|) of the three phases
 *   3. DC LINK : capacitor smoothing — the bus decays toward the envelope
 *                trough with a discharge factor driven by capacitance
 *   4. INVERTER: sine-triangle PWM comparison → levels {−1, 0, +1}
 *
 * The teaching V/f law is 400 V @ 50 Hz  →  8 V/Hz (matching the staged
 * reference and the G120 default characteristic).
 */
import { round, type InverterScopeFrame, type InverterScopeParams } from "./types";

export const VF_CONSTANT_V_PER_HZ = 8;
export const GRID_PEAK_PU = 1;
export const PWM_LEVELS = [-1, 0, 1] as const;

/** Auto V/f output voltage for a given frequency (clamped at 400 V). */
export function vfVoltage(frequencyHz: number): number {
  return round(Math.min(400, Math.max(0, frequencyHz * VF_CONSTANT_V_PER_HZ)), 1);
}

/** Three-phase sine bank: phase k sampled at t (t and phase in pu units). */
export function gridPhase(t: number, phaseIndex: 0 | 1 | 2): number {
  const shift = (2 * Math.PI * phaseIndex) / 3;
  return Math.sin(t + shift);
}

/**
 * DC-link retention per scope step: high capacitance keeps the charge between
 * envelope humps (flat bus), low capacitance bleeds toward the trough
 * (rippled bus). The staged reference had this mapping inverted — corrected
 * here to real capacitor physics.
 */
export function dcRetention(capacitancePct: number): number {
  const clamped = Math.max(0, Math.min(capacitancePct, 100));
  return 0.75 + 0.25 * Math.sqrt(clamped / 100);
}

/**
 * DC-link value at one x-position given the rectified envelope and the last
 * discharge state. High capacitance → flat bus; low capacitance → the bus
 * collapses toward the 6-pulse trough.
 */
export function dcLinkDischarge(rawP: number, lastDc: number, capacitancePct: number): number {
  if (rawP >= lastDc) return rawP;
  return rawP + (lastDc - rawP) * dcRetention(capacitancePct);
}

/**
 * Sine-triangle PWM comparator: returns +1 when the modulated reference
 * exceeds the carrier, −1 below its mirror, else 0 (deterministic levels).
 */
export function pwmLevel(refP: number, modIndex: number, carrier: number): -1 | 0 | 1 {
  const modulated = refP * modIndex;
  if (modulated > carrier) return 1;
  if (modulated < -carrier) return -1;
  return 0;
}

/**
 * Samples one full oscilloscope frame of width `steps` points.
 *
 * Deterministic: `t0` is the caller's phase accumulator (advanced by the UI
 * loop, never read from the clock inside the engine).
 */
export function sampleInverterScope(params: InverterScopeParams, steps: number, t0: number): InverterScopeFrame {
  const gridFreq = 0.05; // visual frequency of the grid bank per scope step
  const outFreq = params.frequencyHz * 0.005;
  const modIndex = params.voltageV / 400;
  const time: number[] = [];
  const grid: number[][] = [[], [], []];
  const dc: number[] = [];
  const pwm: number[] = [];
  const refSine: number[] = [];
  let lastDc = 0;
  for (let x = 0; x < steps; x += 1) {
    const t = x + t0;
    time.push(x);
    for (let k = 0; k < 3; k += 1) {
      grid[k].push(round(gridPhase(t * gridFreq, k as 0 | 1 | 2) * GRID_PEAK_PU, 4));
    }
    const rectified = Math.max(
      Math.abs(gridPhase(t * gridFreq, 0)),
      Math.abs(gridPhase(t * gridFreq, 1)),
      Math.abs(gridPhase(t * gridFreq, 2)),
    );
    lastDc = dcLinkDischarge(round(rectified, 4), lastDc, params.capacitancePct);
    dc.push(round(lastDc, 4));
    const ref = Math.sin((t * 2) * outFreq);
    refSine.push(round(ref, 4));
    const carrier = Math.sin(x * (params.carrierHz / 10));
    pwm.push(pwmLevel(ref, modIndex, carrier));
  }
  return { time, grid: grid.map((g) => g as readonly number[]), dc, pwm, refSine };
}

/** Mean of the DC link over the frame — readout for the ripple comparison. */
export function dcMean(frame: InverterScopeFrame): number {
  if (frame.dc.length === 0) return 0;
  const sum = frame.dc.reduce((acc, v) => acc + v, 0);
  return round(sum / frame.dc.length, 4);
}

const GRID_STEPS_PER_PERIOD = Math.round((2 * Math.PI) / 0.05);

/** Peak-to-trough ripple of the DC link, measured on a steady-state window
 * (one full grid period after the initial capture, so the bus start-up ramp
 * never pollutes the reading). */
export function dcRipple(frame: InverterScopeFrame): number {
  if (frame.dc.length === 0) return 0;
  const tail = frame.dc.length > GRID_STEPS_PER_PERIOD ? frame.dc.slice(GRID_STEPS_PER_PERIOD) : frame.dc;
  return round(Math.max(...tail) - Math.min(...tail), 4);
}

/** Share of PWM steps that are non-zero (0..1) — pulse-width utilisation. */
export function pwmDutyShare(frame: InverterScopeFrame): number {
  if (frame.pwm.length === 0) return 0;
  const active = frame.pwm.filter((level) => level !== 0).length;
  return round(active / frame.pwm.length, 3);
}
