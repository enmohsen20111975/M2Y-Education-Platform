import { type ChartEngineResult, type ChartParams, fmt } from "./types";

/**
 * Centrifugal pump performance & system-curve engine (S3-OPERA). Classic
 * H-Q pump model H(Q) = H₀ − a·Q² against the system curve H(Q) = Hs + c·Q²,
 * with a parabolic efficiency hill around the BEP and a quadratic NPSHr
 * rise. The operating point is solved in CLOSED FORM: Q* = √((H₀−Hs)/(a+c))
 * — exact, deterministic, no iteration.
 */

const Q_MIN = 0;
const Q_MAX = 100;
const Q_STEP = 2;
const NPSHR_BASE = 2; // m — datum NPSH required at zero flow
const NPSHR_K = 0.0008; // m/(m³/h)² — quadratic suction-loss coefficient
const G = 9.81; // m/s²
const RHO = 1000; // kg/m³

export function runPumpEngine(params: ChartParams): ChartEngineResult {
  const h0 = params.shutoffHead;
  const a = params.pumpDrop;
  const hs = params.staticHead;
  const c = params.systemLoss;
  const etaMax = params.etaMax;
  const qBep = params.qBep;
  const wBep = params.wBep;

  if (h0 <= hs) {
    throw new Error("Pump shutoff head must exceed the static system head for an operating point to exist.");
  }

  const qOp = Math.sqrt((h0 - hs) / (a + c));
  const hOp = h0 - a * qOp * qOp;
  const etaOp = Math.max(0, etaMax * (1 - ((qOp - qBep) / wBep) ** 2));
  const npshrOp = NPSHR_BASE + NPSHR_K * qOp * qOp;
  const powerKw = (RHO * G * (qOp / 3600) * hOp) / (etaOp * 1000);

  const pump: { x: number; y: number }[] = [];
  const system: { x: number; y: number }[] = [];
  const efficiency: { x: number; y: number }[] = [];
  const npshr: { x: number; y: number }[] = [];
  for (let q = Q_MIN; q <= Q_MAX + 1e-9; q += Q_STEP) {
    pump.push({ x: q, y: Math.max(0, h0 - a * q * q) });
    system.push({ x: q, y: hs + c * q * q });
    const eta = etaMax * (1 - ((q - qBep) / wBep) ** 2);
    efficiency.push({ x: q, y: Math.max(0, eta * 100) });
    npshr.push({ x: q, y: NPSHR_BASE + NPSHR_K * q * q });
  }

  return {
    series: [
      { spec: { key: "pump", nameAr: "منحنى المضخة H-Q", nameEn: "Pump H-Q", yAxisIndex: 0, smooth: true }, points: pump },
      { spec: { key: "system", nameAr: "منحنى المنظومة", nameEn: "System curve", yAxisIndex: 0, smooth: true }, points: system },
      { spec: { key: "eta", nameAr: "الكفاءة %", nameEn: "Efficiency %", yAxisIndex: 1, smooth: true }, points: efficiency },
      { spec: { key: "npshr", nameAr: "NPSH مطلوب", nameEn: "NPSH required", yAxisIndex: 1, smooth: true }, points: npshr },
    ],
    markers: [
      { key: "op", nameAr: "نقطة التشغيل", nameEn: "Operating point", x: qOp, y: hOp, yAxisIndex: 0 },
      { key: "bep", nameAr: "أفضل كفاءة", nameEn: "BEP", x: qBep, y: etaMax * 100, yAxisIndex: 1 },
    ],
    summary: [
      { key: "q", labelAr: "التدفق عند التشغيل", labelEn: "Operating flow", value: `${fmt(qOp, 1)} m³/h` },
      { key: "h", labelAr: "الضغط عند التشغيل", labelEn: "Operating head", value: `${fmt(hOp, 1)} m` },
      { key: "eta", labelAr: "الكفاءة عند التشغيل", labelEn: "Operating efficiency", value: `${fmt(etaOp * 100, 1)} %` },
      { key: "p", labelAr: "القدرة على العمود", labelEn: "Shaft power", value: `${fmt(powerKw, 2)} kW` },
      { key: "npshr", labelAr: "NPSH مطلوب", labelEn: "NPSH required", value: `${fmt(npshrOp, 2)} m` },
    ],
  };
}

export const PUMP_FORMULAS: readonly string[] = [
  "H_{pump}(Q) = H_{0} - a\\,Q^{2}",
  "H_{sys}(Q) = H_{s} + c\\,Q^{2}",
  "Q^{*} = \\sqrt{\\dfrac{H_{0} - H_{s}}{a + c}}",
  "\\eta(Q) = \\eta_{max}\\left[1 - \\left(\\dfrac{Q - Q_{BEP}}{w_{BEP}}\\right)^{2}\\right]",
  "P_{shaft} = \\dfrac{\\rho\\,g\\,Q\\,H}{\\eta}",
];
