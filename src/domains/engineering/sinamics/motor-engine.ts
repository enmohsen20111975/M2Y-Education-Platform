/**
 * Deterministic SINAMICS induction-motor lab engine (Wave S3-BRAVE) — ported
 * & upgraded from `staging-sources/s3-sims-harvest/sinamics/SinamicsMotorLab.jsx`.
 *
 * Model chain (pure discrete step — the UI supplies dt, engine never reads
 * the wall clock; identical inputs always produce identical trajectories):
 *   ramp p1120/p1121 → V/f volts (with p1310 boost < 25 Hz)
 *   → sync speed 120·f/p (4 poles) → slip model with p1333 compensation
 *   → current phasor √(Imag² + Itq²) limited by p0640
 *   → power √3·V·I·cosφ / 1000 → thermal balance toward the trip ceiling.
 */
import { round, type MotorParams, type MotorSample, type MotorState } from "./types";

export const MOTOR_POLE_COUNT = 4;
export const BASE_FREQUENCY_HZ = 50;
export const BASE_VOLTAGE_V = 400;
export const MAGNETIZING_CURRENT_A = 2;
export const TORQUE_CURRENT_PER_LOAD_A = 4.5;
export const RATED_TORQUE_NM = 25.5;
export const RATED_SLIP_RPM = 60;
export const TEMP_TRIP_C = 90;
export const TEMP_AMBIENT_C = 25;

export function createMotorState(): MotorState {
  return {
    running: false,
    frequencyHz: 0,
    voltageV: 0,
    rpm: 0,
    currentA: 0,
    temperatureC: TEMP_AMBIENT_C,
    torqueNm: 0,
    powerKw: 0,
    cosPhi: 0,
    elapsedS: 0,
  };
}

/** Synchronous speed of the 4-pole machine: n = 120·f/p. */
export function syncSpeedRpm(frequencyHz: number): number {
  return (120 * frequencyHz) / MOTOR_POLE_COUNT;
}

/**
 * Output voltage on the V/f characteristic with p1310 boost below 25 Hz.
 * SLVC regulates voltage by its own model, so the boost term is dropped.
 */
export function motorVoltage(frequencyHz: number, params: MotorParams): number {
  const voltsPerHz = BASE_VOLTAGE_V / BASE_FREQUENCY_HZ;
  let volts = Math.min(BASE_VOLTAGE_V, frequencyHz * voltsPerHz);
  if (params.controlMode === "VF" && frequencyHz < 25 && frequencyHz > 0.1) {
    volts += (params.boostPct / 100) * BASE_VOLTAGE_V * (1 - frequencyHz / 25);
  }
  return round(Math.max(0, volts), 1);
}

/** Slip seen by the drive: SLVC closes the loop, V/f compensates by p1333. */
export function motorSlipRpm(frequencyHz: number, params: MotorParams): number {
  const baseSlip = RATED_SLIP_RPM * (params.loadPct / 100);
  if (params.controlMode === "SLVC") return baseSlip * 0.05;
  const compensation = baseSlip * (params.slipCompPct / 100);
  return Math.max(0, baseSlip - compensation);
}

/** Stator current phasor with the p0640 ceiling applied. */
export function motorCurrent(params: MotorParams, running: boolean, frequencyHz: number): number {
  if (!running || frequencyHz <= 0.1) return 0;
  const inefficiencyFactor = params.controlMode === "VF" && params.loadPct > 90 ? 1.3 : 1;
  const torqueCurrent = (params.loadPct / 100) * TORQUE_CURRENT_PER_LOAD_A * inefficiencyFactor;
  const current = Math.sqrt(MAGNETIZING_CURRENT_A ** 2 + torqueCurrent ** 2);
  return round(Math.min(current, params.currentLimitA), 2);
}

/** Power-factor teaching model: drops sharply under light load. */
export function motorCosPhi(loadPct: number): number {
  if (loadPct < 20) return round(0.3, 2);
  return round(0.85 * Math.min(1, loadPct / 80), 2);
}

/** Three-phase input power in kW. */
export function motorPowerKw(voltageV: number, currentA: number, cosPhi: number): number {
  return round((Math.sqrt(3) * voltageV * currentA * cosPhi) / 1000, 2);
}

/**
 * Advances the drive by `dt` seconds (pure function — returns a NEW state and
 * never mutates the input, so callers can replay trajectories safely).
 */
export function stepMotor(state: MotorState, params: MotorParams, dt: number): { state: MotorState; sample: MotorSample } {
  const next: MotorState = { ...state, elapsedS: round(state.elapsedS + dt, 2) };
  const clampedSetpoint = Math.max(params.minFreqHz, Math.min(params.maxFreqHz, params.setpointHz));
  const rampUpStep = (BASE_FREQUENCY_HZ / Math.max(0.1, params.rampUpS)) * dt;
  const rampDownStep = (BASE_FREQUENCY_HZ / Math.max(0.1, params.rampDownS)) * dt;

  if (next.running) {
    if (next.frequencyHz < clampedSetpoint) {
      next.frequencyHz = round(Math.min(clampedSetpoint, next.frequencyHz + rampUpStep), 2);
    } else if (next.frequencyHz > clampedSetpoint) {
      next.frequencyHz = round(Math.max(clampedSetpoint, next.frequencyHz - rampDownStep), 2);
    }
    const heatRise = 0.05 + (params.loadPct / 100) ** 2 * 0.2;
    const coolingFactor = Math.max(0.2, next.frequencyHz / BASE_FREQUENCY_HZ);
    next.temperatureC = round(Math.min(TEMP_TRIP_C, next.temperatureC + (heatRise - 0.1 * coolingFactor) * dt * 10), 2);
  } else {
    next.frequencyHz = round(Math.max(0, next.frequencyHz - rampDownStep), 2);
    next.temperatureC = round(Math.max(TEMP_AMBIENT_C, next.temperatureC - 0.2 * dt * 10), 2);
  }

  next.voltageV = motorVoltage(next.frequencyHz, params);
  const slip = motorSlipRpm(next.frequencyHz, params);
  next.rpm = Math.max(0, round(syncSpeedRpm(next.frequencyHz) - slip, 1));
  next.currentA = motorCurrent(params, next.running, next.frequencyHz);
  next.torqueNm = next.running ? round((params.loadPct / 100) * RATED_TORQUE_NM, 1) : 0;
  next.cosPhi = next.running && next.frequencyHz > 0.1 ? motorCosPhi(params.loadPct) : 0;
  next.powerKw = motorPowerKw(next.voltageV, next.currentA, next.cosPhi);

  const sample: MotorSample = {
    timeS: next.elapsedS,
    rpm: Math.round(next.rpm),
    currentA: next.currentA,
    torqueNm: next.torqueNm,
  };
  return { state: next, sample };
}
