/**
 * Deterministic SINAMICS speed-controller (PI) tuning engine (Wave S3-BRAVE) —
 * ported & upgraded from `staging-sources/s3-sims-harvest/sinamics/SinamicsPIDLab.jsx`.
 *
 * Loop model (pure discrete step, caller supplies dt):
 *   e      = setpoint − actual
 *   I     += trapezoidal integral of e scaled by dt/Tn  (p1462)
 *   Mout   = Kp·(e + I)        with anti-windup clamp on I (p1460)
 *   dω/dt  = (Mout − friction − load) / inertia
 *
 * Kp maps to SINAMICS p1460 and Tn to p1462 exactly as the masterclass text.
 */
import { round, type PidParams, type PidSample, type PidState } from "./types";

export const PID_DEFAULTS: Pick<PidParams, "inertiaKgM2" | "frictionCoeff" | "maxTorqueNm"> = {
  inertiaKgM2: 0.8,
  frictionCoeff: 0.15,
  maxTorqueNm: 2000,
};

export function createPidState(): PidState {
  return { actualRpm: 0, integral: 0, lastErrorRpm: 0, elapsedS: 0, lastTorqueNm: 0 };
}

/** Proportional term Kp·e (p1460). */
export function pidProportional(kp: number, error: number): number {
  return kp * error;
}

/** Integral term Kp·I with the anti-windup ceiling = maxTorque/Kp. */
export function pidIntegralCeiling(kp: number, maxTorqueNm: number): number {
  return maxTorqueNm / Math.max(kp, 0.001);
}

/**
 * Advances the closed loop by `dt` seconds and returns the NEXT state plus a
 * telemetry sample (pure — never mutates the input state).
 */
export function stepPid(state: PidState, params: PidParams, dt: number): { state: PidState; sample: PidSample } {
  const next: PidState = { ...state, elapsedS: round(state.elapsedS + dt, 2) };
  const error = params.setpointRpm - next.actualRpm;

  const tnSeconds = params.tnMs / 1000;
  const integralFactor = tnSeconds > 0 ? dt / tnSeconds : 0;
  next.integral += ((error + next.lastErrorRpm) / 2) * integralFactor;

  const ceiling = pidIntegralCeiling(params.kp, params.maxTorqueNm);
  next.integral = Math.max(-ceiling, Math.min(ceiling, next.integral));

  let torque = pidProportional(params.kp, error) + params.kp * next.integral;
  torque = Math.max(-params.maxTorqueNm, Math.min(params.maxTorqueNm, torque));
  next.lastTorqueNm = round(torque, 1);

  const friction = next.actualRpm * params.frictionCoeff;
  const totalLoad = friction + params.loadNm;
  const acceleration = (torque - totalLoad) / params.inertiaKgM2;
  next.actualRpm = Math.max(0, round(next.actualRpm + acceleration * dt, 1));
  next.lastErrorRpm = error;

  const sample: PidSample = {
    timeS: next.elapsedS,
    actualRpm: Math.round(next.actualRpm),
    setpointRpm: params.setpointRpm,
    torqueNm: Math.round(torque),
  };
  return { state: next, sample };
}

/** Percent overshoot of the response relative to the setpoint (positive only). */
export function overshootPct(samples: readonly PidSample[], setpointRpm: number): number {
  if (setpointRpm <= 0 || samples.length === 0) return 0;
  const peak = Math.max(...samples.map((s) => s.actualRpm));
  return round(Math.max(0, ((peak - setpointRpm) / setpointRpm) * 100), 1);
}

/** Steady-state error of the tail window (mean of last 10 samples). */
export function steadyStateError(samples: readonly PidSample[], setpointRpm: number): number {
  if (samples.length === 0) return setpointRpm;
  const tail = samples.slice(-10);
  const mean = tail.reduce((acc, s) => acc + s.actualRpm, 0) / tail.length;
  return round(Math.abs(setpointRpm - mean), 1);
}
