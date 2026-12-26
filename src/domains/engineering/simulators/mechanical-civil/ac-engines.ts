/**
 * AC & power-signal engines (Wave S3-BRAVE) — ported and upgraded from
 * `staging-sources/s3-sims-harvest/eng-sims/`:
 *   - `SineWave.jsx`         → v(t) = Vp·sin(2πft), RMS = Vp/√2, T = 1/f
 *   - `Transformer3D.jsx`    → deterministic electrical model of the E-I core
 *     transformer (the staged three.js mesh is replaced by an engine + SVG:
 *     Ns/Np = Vs/Vp = Ip/Is, rated flux Φ = V/(4.44·f·N), zero new deps)
 *   - `LissajousFigures.jsx` → parametric X-Y figures with closed-curve gcd check
 *
 * All math deterministic (no randomness).
 */
import { round, type SimRunResult, type SimStatus } from "./types";

// ─────────────────────────── AC sine wave ───────────────────────────

export interface SineWaveParams {
  /** Peak voltage [V]. */
  peakV: number;
  /** Frequency [Hz]. */
  frequencyHz: number;
  /** Number of cycles to sample (default 2 per staged reference). */
  cycles: number;
}

/**
 * `data`: `samples` — {t ms, v} pairs flattened [t0,v0,t1,v1,…], `rms`,
 * `period` ms, `peak`, `average` (0 for symmetric sine).
 */
export function simulateSineWave(params: SineWaveParams): SimRunResult {
  const points = 200;
  const period = 1000 / params.frequencyHz;
  const samples: number[] = [];
  for (let i = 0; i <= points; i += 1) {
    const t = (i / points) * params.cycles * period;
    const v = params.peakV * Math.sin((i / points) * params.cycles * 2 * Math.PI);
    samples.push(round(t, 2), round(v, 1));
  }
  const rms = params.peakV / Math.SQRT2;
  const status: SimStatus = params.peakV > 325 ? "warning" : "ok"; // 230 V grid → ±325 V peak
  return {
    status,
    readouts: [
      { key: "vp", label: { ar: "الجهذ القمي", en: "Peak voltage" }, value: params.peakV, unit: "V", digits: 0 },
      { key: "vrms", label: { ar: "الجهذ الفعّال RMS", en: "RMS voltage" }, value: round(rms, 1), unit: "V", digits: 1 },
      { key: "f", label: { ar: "التردد", en: "Frequency" }, value: params.frequencyHz, unit: "Hz", digits: 0 },
      { key: "t", label: { ar: "الزمن الدوري", en: "Period" }, value: round(period, 2), unit: "ms", digits: 2 },
    ],
    data: { samples, rms: round(rms, 2), period: round(period, 2) },
  };
}

// ─────────────────────────── Transformer (E-I core) ───────────────────────────

export interface TransformerParams {
  /** Primary turns Np. */
  turnsPrimary: number;
  /** Secondary turns Ns. */
  turnsSecondary: number;
  /** Primary applied voltage [V] (RMS). */
  voltagePrimaryV: number;
  /** Load current on the secondary [A]. */
  loadCurrentA: number;
  /** Grid frequency [Hz]. */
  frequencyHz: number;
}

/** Teaching efficiency ladder of the E-I laminated core (deterministic). */
export function transformerEfficiency(powerVa: number): number {
  if (powerVa <= 0) return 0;
  if (powerVa < 50) return 0.82;
  if (powerVa < 200) return 0.88;
  if (powerVa < 1000) return 0.93;
  return 0.96;
}

/**
 * Ideal turns-ratio model with teaching efficiency:
 *   Vs = Vp·Ns/Np, Is = Ip·Np/Ns / η… solved from power balance
 *   Pin = Vs·Is / η. `data`: `ratio`, `vs`, `ip`, `flux` mWb (Φ = Vp/(4.44·f·Np)).
 */
export function simulateTransformer(params: TransformerParams): SimRunResult {
  const ratio = params.turnsSecondary / params.turnsPrimary;
  const vs = params.voltagePrimaryV * ratio;
  const powerVa = vs * params.loadCurrentA;
  const efficiency = transformerEfficiency(powerVa);
  const ip = efficiency > 0 ? powerVa / (efficiency * params.voltagePrimaryV) : 0;
  const fluxWb = params.voltagePrimaryV / (4.44 * params.frequencyHz * params.turnsPrimary);
  const status: SimStatus = params.voltagePrimaryV > 0 && params.turnsPrimary <= 0 ? "failure" : params.loadCurrentA > 20 ? "warning" : "ok";
  return {
    status,
    readouts: [
      { key: "a", label: { ar: "نسبة التحويل a = Ns/Np", en: "Turns ratio a = Ns/Np" }, value: round(ratio, 3), unit: "", digits: 3 },
      { key: "vs", label: { ar: "الجهذ الثانوي", en: "Secondary voltage" }, value: round(vs, 1), unit: "V", digits: 1 },
      { key: "ip", label: { ar: "تيار الابتدائي", en: "Primary current" }, value: round(ip, 2), unit: "A", digits: 2 },
      { key: "s", label: { ar: "القدرة الظاهرية", en: "Apparent power" }, value: round(powerVa, 1), unit: "VA", digits: 1 },
      { key: "eta", label: { ar: "الكفاءة التعليمية", en: "Teaching efficiency" }, value: round(efficiency * 100, 0), unit: "%", digits: 0 },
      { key: "flux", label: { ar: "الفيض المغناطيسي", en: "Core flux" }, value: round(fluxWb * 1000, 3), unit: "mWb", digits: 3 },
    ],
    data: { ratio: round(ratio, 4), vs: round(vs, 1), ip: round(ip, 2) },
  };
}

// ─────────────────────────── Lissajous figures ───────────────────────────

export interface LissajousParams {
  /** X frequency a (1..10). */
  freqA: number;
  /** Y frequency b (1..10). */
  freqB: number;
  /** Phase shift φ [deg]. */
  phaseDeg: number;
  /** X amplitude A (0.1..1.5). */
  ampA: number;
  /** Y amplitude B (0.1..1.5). */
  ampB: number;
}

/** Greatest common divisor for the closed-curve test (iterative, deterministic). */
export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const r = x % y;
    x = y;
    y = r;
  }
  return x;
}

/**
 * `data`: `curve` — [x,y] pairs over one full parametric sweep
 * (x = A·sin(a·t + φ), y = B·sin(b·t)), `closed` 0/1, `ratioA`, `ratioB`.
 */
export function simulateLissajous(params: LissajousParams): SimRunResult {
  const phase = (params.phaseDeg * Math.PI) / 180;
  const points = 500;
  const curve: number[] = [];
  for (let i = 0; i <= points; i += 1) {
    const t = (i / points) * 2 * Math.PI;
    const x = params.ampA * Math.sin(params.freqA * t + phase);
    const y = params.ampB * Math.sin(params.freqB * t);
    curve.push(round(x, 4), round(y, 4));
  }
  const closed = gcd(params.freqA, params.freqB) === 1 ? 1 : 0;
  const status: SimStatus = "ok";
  return {
    status,
    readouts: [
      { key: "ratio", label: { ar: "نسبة الترددات a:b", en: "Frequency ratio a:b" }, value: round(params.freqA / params.freqB, 3), unit: "", digits: 3 },
      { key: "phase", label: { ar: "فرق الطور", en: "Phase shift" }, value: params.phaseDeg, unit: "°", digits: 0 },
      { key: "closed", label: { ar: "منحنى مغلق (gcd = 1)", en: "Closed curve (gcd = 1)" }, value: closed, unit: "", digits: 0 },
    ],
    data: { curve, closed, freqA: params.freqA, freqB: params.freqB },
  };
}
