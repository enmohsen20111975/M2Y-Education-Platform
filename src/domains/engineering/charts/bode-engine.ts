import { type ChartEngineResult, type ChartParams, fmt } from "./types";

/**
 * Control-systems Bode magnitude & phase engine (S3-OPERA). 1st order
 * H(s) = K/(1+τs) and 2nd order H(s) = K·ωn²/(s²+2ζωn·s+ωn²), evaluated on a
 * logarithmic frequency grid in CLOSED form. Resonance peak for ζ < 1/√2 is
 * exact: ωr = ωn√(1−2ζ²), Mr = 1/(2ζ√(1−ζ²)).
 */

const GRID_POINTS = 160;
const DECADES_LOW = 2;
const DECADES_HIGH = 2;

export function runBodeEngine(params: ChartParams): ChartEngineResult {
  const order = Math.round(params.order);
  const gain = params.gain;
  const tau = params.tau;
  const wn = params.wn;
  const zeta = params.zeta;

  if (order !== 1 && order !== 2) throw new Error("Bode order must be 1 or 2.");
  if (order === 1 && tau <= 0) throw new Error("Time constant τ must be positive.");
  if (order === 2 && zeta <= 0) throw new Error("Damping ratio ζ must be positive.");

  const wc = order === 1 ? 1 / tau : wn;
  const wLow = wc / 10 ** DECADES_LOW;
  const wHigh = wc * 10 ** DECADES_HIGH;
  const logStep = (Math.log10(wHigh) - Math.log10(wLow)) / GRID_POINTS;

  const magnitude: { x: number; y: number }[] = [];
  const phase: { x: number; y: number }[] = [];
  for (let i = 0; i <= GRID_POINTS; i += 1) {
    const w = 10 ** (Math.log10(wLow) + i * logStep);
    let mag: number;
    let ph: number;
    if (order === 1) {
      const wt = w * tau;
      mag = 20 * Math.log10(gain) - 10 * Math.log10(1 + wt * wt);
      ph = (-Math.atan(wt) * 180) / Math.PI;
    } else {
      const r = w / wn;
      const denom = (1 - r * r) ** 2 + (2 * zeta * r) ** 2;
      mag = 20 * Math.log10(gain) - 10 * Math.log10(denom);
      ph = (-Math.atan2(2 * zeta * r, 1 - r * r) * 180) / Math.PI;
    }
    magnitude.push({ x: w, y: mag });
    phase.push({ x: w, y: ph });
  }

  const cornerDb = order === 1 ? -3.0103 : 20 * Math.log10(1 / (2 * zeta));
  const markers: { key: string; nameAr: string; nameEn: string; x: number; y: number; yAxisIndex: 0 | 1 }[] = [
    { key: "corner", nameAr: "التردد الحاسم", nameEn: "Corner frequency", x: wc, y: 20 * Math.log10(gain) + cornerDb, yAxisIndex: 0 },
  ];
  const summary: { key: string; labelAr: string; labelEn: string; value: string }[] = [
    { key: "wc", labelAr: order === 1 ? "تردد القطع 1/τ" : "التردد الطبيعي ωn", labelEn: order === 1 ? "Cutoff 1/τ" : "Natural freq ωn", value: `${fmt(wc, 2)} rad/s` },
    { key: "dc", labelAr: "الكسب عند ω→0", labelEn: "DC gain", value: `${fmt(gain, 2)} (${fmt(20 * Math.log10(gain), 1)} dB)` },
    { key: "phaseCorner", labelAr: "الطور عند التردد الحاسم", labelEn: "Phase at corner", value: order === 1 ? "−45°" : `${fmt((-Math.atan2(2 * zeta, 1 - 1) * 180) / Math.PI, 1)}°` },
  ];
  if (order === 2 && zeta < Math.SQRT1_2) {
    const wr = wn * Math.sqrt(1 - 2 * zeta * zeta);
    const mr = 1 / (2 * zeta * Math.sqrt(1 - zeta * zeta));
    markers.push({ key: "resonance", nameAr: "قمة الرنين", nameEn: "Resonance peak", x: wr, y: 20 * Math.log10(gain * mr), yAxisIndex: 0 });
    summary.push({ key: "mr", labelAr: "ارتفاع الرنين Mr", labelEn: "Resonance Mr", value: `${fmt(mr, 3)} (${fmt(20 * Math.log10(mr), 1)} dB)` });
  }

  return {
    series: [
      { spec: { key: "mag", nameAr: "المقدار dB", nameEn: "Magnitude dB", yAxisIndex: 0, smooth: true }, points: magnitude },
      { spec: { key: "phase", nameAr: "الطور درجة", nameEn: "Phase deg", yAxisIndex: 1, smooth: true }, points: phase },
    ],
    markers,
    summary,
  };
}

export const BODE_FORMULAS: readonly string[] = [
  "H_{1}(s) = \\dfrac{K}{1 + \\tau s}",
  "|H_{1}(j\\omega)|_{dB} = 20\\log_{10}K - 10\\log_{10}\\left(1 + \\omega^{2}\\tau^{2}\\right)",
  "H_{2}(s) = \\dfrac{K\\,\\omega_{n}^{2}}{s^{2} + 2\\zeta\\omega_{n} s + \\omega_{n}^{2}}",
  "\\omega_{r} = \\omega_{n}\\sqrt{1 - 2\\zeta^{2}}, \\quad M_{r} = \\dfrac{1}{2\\zeta\\sqrt{1 - \\zeta^{2}}}",
];
