import {
  type AcPfCorrection, type AcRlcInput, type AcRlcResult, type LabSummaryItem,
} from "./types";
import { fmt } from "./ac-pipe-fmt";

/**
 * AC/RLC impedance, resonance & power-factor-correction engine (S3-OPERA
 * MEGA-F). Series: Z = R + j(XL−XC). Parallel: Y = 1/R + j(ωC − 1/ωL).
 * All quantities in closed form — |Z|, φ, I, P/Q/S triangle, PF, resonance
 * f₀ = 1/(2π√(LC)), quality factor, bandwidth, and the exact capacitor-bank
 * kVAR/µF needed to raise the power factor to a target.
 */

const SWEEP_POINTS = 80;

function acSweepPoint(input: AcRlcInput, freq: number): { z: number; phi: number } {
  const omega = 2 * Math.PI * freq;
  if (input.mode === 1) {
    const x = omega * input.lHenry - 1 / (omega * input.cMicro * 1e-6);
    return { z: Math.hypot(input.rOhm, x), phi: Math.atan2(x, input.rOhm) };
  }
  const yReal = 1 / input.rOhm;
  const yImag = omega * input.cMicro * 1e-6 - 1 / (omega * input.lHenry);
  return { z: 1 / Math.hypot(yReal, yImag), phi: -Math.atan2(yImag, yReal) };
}

export function runAcRlcEngine(input: AcRlcInput): AcRlcResult {
  if (input.rOhm <= 0 || input.lHenry <= 0 || input.cMicro <= 0) {
    throw new Error("R, L and C must be strictly positive.");
  }
  if (input.freqHz <= 0 || input.vrms <= 0) {
    throw new Error("Frequency and RMS voltage must be strictly positive.");
  }
  const omega = 2 * Math.PI * input.freqHz;
  const cFarad = input.cMicro * 1e-6;
  const xl = omega * input.lHenry;
  const xc = 1 / (omega * cFarad);

  const { z, phi } = acSweepPoint(input, input.freqHz);
  const irms = input.vrms / z;
  let p: number;
  let q: number;
  if (input.mode === 1) {
    p = irms * irms * input.rOhm;
    q = irms * irms * (xl - xc);
  } else {
    p = input.vrms * input.vrms / input.rOhm;
    q = input.vrms * input.vrms * (1 / (omega * input.lHenry) - omega * cFarad);
  }
  const s = input.vrms * irms;
  const pf = p / s;

  const f0 = 1 / (2 * Math.PI * Math.sqrt(input.lHenry * cFarad));
  const qFactor = input.mode === 1
    ? (1 / input.rOhm) * Math.sqrt(input.lHenry / cFarad)
    : input.rOhm * Math.sqrt(cFarad / input.lHenry);
  const bandwidth = f0 / qFactor;

  // Power-factor correction from the operating point (P, Q) to the target.
  let correction: AcPfCorrection | null = null;
  const phi1 = Math.atan2(q, p);
  const pfBefore = Math.cos(phi1);
  if (input.targetPf > pfBefore && input.targetPf < 1) {
    const phi2 = Math.acos(input.targetPf);
    const qCapacitor = p * (Math.tan(phi1) - Math.tan(phi2));
    const cBank = qCapacitor / (omega * input.vrms * input.vrms) * 1e6;
    correction = {
      pfBefore,
      pfAfter: input.targetPf,
      phi1Deg: (phi1 * 180) / Math.PI,
      phi2Deg: (phi2 * 180) / Math.PI,
      qKvar: qCapacitor / 1000,
      cMicro: cBank,
    };
  }

  // Frequency sweep f₀/10 → 10·f₀ (log grid): |Z| primary, φ secondary.
  const impedance: { x: number; y: number }[] = [];
  const phase: { x: number; y: number }[] = [];
  const logLow = Math.log10(f0 / 10);
  const logStep = (Math.log10(f0 * 10) - logLow) / SWEEP_POINTS;
  for (let i = 0; i <= SWEEP_POINTS; i += 1) {
    const freq = 10 ** (logLow + i * logStep);
    const point = acSweepPoint(input, freq);
    impedance.push({ x: freq, y: point.z });
    phase.push({ x: freq, y: (point.phi * 180) / Math.PI });
  }

  // Phasors: V at 0°, I at −φ (lags for inductive loads).
  const phasorVoltage = { x: input.vrms, y: 0 };
  const phasorCurrent = { x: irms * Math.cos(phi), y: -irms * Math.sin(phi) };

  const summary: LabSummaryItem[] = [
    { key: "xl", labelAr: "الممانعة الحاثة XL", labelEn: "Inductive reactance XL", value: `${fmt(xl, 2)} Ω` },
    { key: "xc", labelAr: "الممانعة السعوية XC", labelEn: "Capacitive reactance XC", value: `${fmt(xc, 2)} Ω` },
    { key: "z", labelAr: "الممانعة الكلية |Z|", labelEn: "Impedance |Z|", value: `${fmt(z, 3)} Ω` },
    { key: "phi", labelAr: "زاوية الطور φ", labelEn: "Phase angle φ", value: `${fmt((phi * 180) / Math.PI, 2)}°` },
    { key: "i", labelAr: "تيار RMS", labelEn: "RMS current", value: `${fmt(irms, 3)} A` },
    { key: "p", labelAr: "القدرة الفعالة P", labelEn: "Active power P", value: `${fmt(p / 1000, 3)} kW` },
    { key: "q", labelAr: "القدرة غير الفعالة Q", labelEn: "Reactive power Q", value: `${fmt(q / 1000, 3)} kVAR` },
    { key: "s", labelAr: "القدرة الظاهرية S", labelEn: "Apparent power S", value: `${fmt(s / 1000, 3)} kVA` },
    { key: "pf", labelAr: "معامل القدرة cosφ", labelEn: "Power factor cosφ", value: fmt(pf, 4) },
    { key: "f0", labelAr: "تردد الرنين f₀", labelEn: "Resonance f₀", value: `${fmt(f0, 2)} Hz` },
    { key: "qf", labelAr: "عامل الجودة Q", labelEn: "Quality factor Q", value: fmt(qFactor, 3) },
    { key: "bw", labelAr: "عرض النطاق", labelEn: "Bandwidth", value: `${fmt(bandwidth, 2)} Hz` },
  ];
  if (correction) {
    summary.push(
      { key: "qcap", labelAr: "بنك مكثفات مطلوب", labelEn: "Capacitor bank needed", value: `${fmt(correction.qKvar, 2)} kVAR` },
      { key: "ccap", labelAr: "سعة بنك المكثفات", labelEn: "Bank capacitance", value: `${fmt(correction.cMicro, 1)} µF` },
    );
  } else {
    summary.push({ key: "qcap", labelAr: "معامل القدرة عند الهدف أو أعلى — لا حاجة لتصحيح", labelEn: "PF already at/above target — no correction needed", value: fmt(pf, 4) });
  }

  return {
    mode: input.mode,
    rOhm: input.rOhm,
    freqHz: input.freqHz,
    xlOhm: xl,
    xcOhm: xc,
    zOhm: z,
    phiDeg: (phi * 180) / Math.PI,
    irmsA: irms,
    pW: p,
    qVar: q,
    sVa: s,
    pf,
    f0Hz: f0,
    qFactor,
    bandwidthHz: bandwidth,
    correction,
    phasorVoltage,
    phasorCurrent,
    series: [
      { key: "z", nameAr: "|Z| أوم", nameEn: "|Z| ohm", yAxisIndex: 0, points: impedance },
      { key: "phi", nameAr: "الطور درجة", nameEn: "Phase deg", yAxisIndex: 1, points: phase },
    ],
    summary,
  };
}
