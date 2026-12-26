import { type ChartEngineResult, type ChartParams, fmt } from "./types";

/**
 * Weibull reliability & hazard-rate engine (S3-OPERA, CMRP/CRE oriented).
 * R(t) = exp(−(t/η)^β), F(t) = 1 − R(t), h(t) = (β/η)(t/η)^(β−1) — all in
 * closed form. MTTF uses the exact gamma function via Lanczos approximation
 * (deterministic, no lookup tables, no eval).
 */

const GRID_POINTS = 90;

/** ln Γ(z) for z > 0 — Lanczos approximation (g=7, n=9 coefficients). */
function lnGamma(z: number): number {
  const g = 7;
  const coefficients = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6,
    1.5056327351493116e-7,
  ];
  if (z < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * z)) - lnGamma(1 - z);
  }
  const shifted = z - 1;
  let x = coefficients[0];
  for (let i = 1; i < g + 2; i += 1) {
    x += coefficients[i] / (shifted + i);
  }
  const t = shifted + g + 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (shifted + 0.5) * Math.log(t) - t + Math.log(x);
}

function gamma(z: number): number {
  return Math.exp(lnGamma(z));
}

export function weibullReliability(t: number, beta: number, eta: number): number {
  return Math.exp(-((t / eta) ** beta));
}

export function weibullHazard(t: number, beta: number, eta: number): number {
  return (beta / eta) * (t / eta) ** (beta - 1);
}

/** B10 life — time at which 10 % of the population has failed. */
export function weibullB10(beta: number, eta: number): number {
  return eta * (-Math.log(0.9)) ** (1 / beta);
}

export function runWeibullEngine(params: ChartParams): ChartEngineResult {
  const beta = params.beta;
  const eta = params.eta;
  const tMax = params.tMax;

  if (beta <= 0 || eta <= 0) throw new Error("Weibull β and η must be strictly positive.");

  const reliability: { x: number; y: number }[] = [];
  const cdf: { x: number; y: number }[] = [];
  const hazard: { x: number; y: number }[] = [];
  const step = tMax / GRID_POINTS;
  for (let i = 0; i <= GRID_POINTS; i += 1) {
    const t = i * step;
    const r = weibullReliability(t, beta, eta);
    reliability.push({ x: t, y: r * 100 });
    cdf.push({ x: t, y: (1 - r) * 100 });
    if (i > 0) hazard.push({ x: t, y: weibullHazard(t, beta, eta) });
  }

  const mttf = eta * gamma(1 + 1 / beta);
  const b10 = weibullB10(beta, eta);
  const median = eta * Math.LN2 ** (1 / beta);

  return {
    series: [
      { spec: { key: "R", nameAr: "الموثوقية R(t)", nameEn: "Reliability R(t)", yAxisIndex: 0, smooth: true }, points: reliability },
      { spec: { key: "F", nameAr: "الاحتمال التراكمي F(t)", nameEn: "CDF F(t)", yAxisIndex: 0, smooth: true }, points: cdf },
      { spec: { key: "h", nameAr: "معدل الخطر h(t) ×10⁻⁴/h", nameEn: "Hazard h(t) ×10⁻⁴/h", yAxisIndex: 1, smooth: true }, points: hazard.map((p) => ({ x: p.x, y: p.y * 1e4 })) },
    ],
    markers: [
      { key: "b10", nameAr: "عمر B10", nameEn: "B10 life", x: b10, y: 10, yAxisIndex: 0 },
      { key: "mttf", nameAr: "متوسط العمر", nameEn: "MTTF", x: mttf, y: (1 - weibullReliability(mttf, beta, eta)) * 100, yAxisIndex: 0 },
    ],
    summary: [
      { key: "mttf", labelAr: "متوسط الزمن حتى الفشل", labelEn: "MTTF", value: `${fmt(mttf, 0)} h` },
      { key: "b10", labelAr: "عمر B10 (فشل 10%)", labelEn: "B10 life (10% failed)", value: `${fmt(b10, 0)} h` },
      { key: "median", labelAr: "العمر الوسيط", labelEn: "Median life", value: `${fmt(median, 0)} h` },
      { key: "hazardEta", labelAr: "الخطر عند t = η", labelEn: "Hazard at t = η", value: `${fmt(weibullHazard(eta, beta, eta), 6)} /h` },
      { key: "shape", labelAr: "نمط الفشل (β)", labelEn: "Failure mode (β)", value: beta < 1 ? "Infant mortality (β<1)" : beta > 1 ? "Wear-out (β>1)" : "Random (β=1)" },
    ],
  };
}

export const WEIBULL_FORMULAS: readonly string[] = [
  "R(t) = e^{-\\left(\\frac{t}{\\eta}\\right)^{\\beta}}",
  "F(t) = 1 - R(t)",
  "h(t) = \\dfrac{\\beta}{\\eta}\\left(\\dfrac{t}{\\eta}\\right)^{\\beta-1}",
  "MTTF = \\eta\\,\\Gamma\\!\\left(1 + \\dfrac{1}{\\beta}\\right)",
  "B_{10} = \\eta\\left(\\ln\\tfrac{10}{9}\\right)^{1/\\beta}",
];
