import { type ChartEngineResult, type ChartParams, fmt } from "./types";

/**
 * 3-phase induction motor torque-speed & current engine (S3-OPERA).
 * Simplified stator-referred model (stator resistance neglected, leakage X
 * total): T(s) = K·(R₂/s) / ((R₂/s)² + X²) with K = 3·V_ph²/ωs, and
 * I(s) = V_ph / √((R₂/s)² + X²). Breakdown slip is CLOSED FORM: s_max = R₂/X
 * and T_max = K/(2X) — exact, deterministic.
 */

const GRID_POINTS = 120;

export function runMotorEngine(params: ChartParams): ChartEngineResult {
  const freq = params.freq;
  const poles = params.poles;
  const vLine = params.vLine;
  const r2 = params.r2;
  const x = params.x;
  const ratedSlip = params.ratedSlip;

  if (r2 <= 0 || x <= 0) throw new Error("Rotor resistance and leakage reactance must be positive.");

  const vPhase = vLine / Math.sqrt(3);
  const nSync = (120 * freq) / poles; // rpm
  const omegaSync = (4 * Math.PI * freq) / poles; // mechanical rad/s
  const k = (3 * vPhase * vPhase) / omegaSync;

  const torque = (s: number): number => {
    const u = r2 / s;
    return (k * u) / (u * u + x * x);
  };
  const current = (s: number): number => vPhase / Math.sqrt((r2 / s) ** 2 + x * x);

  const sMax = r2 / x;
  const tMax = k / (2 * x);
  const tStart = torque(1);
  const iStart = current(1);
  const tRated = torque(ratedSlip);
  const iRated = current(ratedSlip);
  const nRated = nSync * (1 - ratedSlip);
  const nBreakdown = nSync * (1 - sMax);

  const torquePoints: { x: number; y: number }[] = [];
  const currentPoints: { x: number; y: number }[] = [];
  for (let i = GRID_POINTS; i >= 0; i -= 1) {
    const s = Math.max(0.001, i / GRID_POINTS); // s = 1 → ~0 (sync)
    const n = nSync * (1 - s);
    torquePoints.push({ x: n, y: torque(s) });
    currentPoints.push({ x: n, y: current(s) });
  }

  return {
    series: [
      { spec: { key: "T", nameAr: "العزم T", nameEn: "Torque T", yAxisIndex: 0, smooth: true }, points: torquePoints },
      { spec: { key: "I", nameAr: "تيار السطر I", nameEn: "Line current I", yAxisIndex: 1, smooth: true }, points: currentPoints },
    ],
    markers: [
      { key: "start", nameAr: "عزم البدء", nameEn: "Starting torque", x: 0, y: tStart, yAxisIndex: 0 },
      { key: "breakdown", nameAr: "العزم الانهياري", nameEn: "Breakdown torque", x: nBreakdown, y: tMax, yAxisIndex: 0 },
      { key: "rated", nameAr: "نقطة الحمل المقنن", nameEn: "Rated point", x: nRated, y: tRated, yAxisIndex: 0 },
    ],
    summary: [
      { key: "ns", labelAr: "السرعة المتزامنة", labelEn: "Synchronous speed", value: `${fmt(nSync, 0)} rpm` },
      { key: "smax", labelAr: "انزلاق الانهيار (R₂/X)", labelEn: "Breakdown slip (R₂/X)", value: fmt(sMax, 3) },
      { key: "tmax", labelAr: "العزم الانهياري", labelEn: "Breakdown torque", value: `${fmt(tMax, 1)} N·m` },
      { key: "tstart", labelAr: "عزم البدء", labelEn: "Starting torque", value: `${fmt(tStart, 1)} N·m` },
      { key: "istart", labelAr: "تيار البدء / المقنن", labelEn: "Start / rated current", value: `${fmt(iStart / iRated, 1)} ×` },
    ],
  };
}

export const MOTOR_FORMULAS: readonly string[] = [
  "N_{s} = \\dfrac{120 f}{P}",
  "T(s) = \\dfrac{3\\,V_{ph}^{2}}{\\omega_{s}} \\cdot \\dfrac{R_{2}/s}{\\left(R_{2}/s\\right)^{2} + X^{2}}",
  "s_{max} = \\dfrac{R_{2}}{X}, \\quad T_{max} = \\dfrac{3\\,V_{ph}^{2}}{2\\,\\omega_{s}\\,X}",
  "I(s) = \\dfrac{V_{ph}}{\\sqrt{\\left(R_{2}/s\\right)^{2} + X^{2}}}",
];
