import { runAcRlcEngine } from "./ac-rlc-engine";
import { runPipeNetworkEngine } from "./pipe-network-engine";
import { type AcRlcInput, type LabParamSpec, type LabParams, type PipeInput } from "./types";

/**
 * Bilingual engine registry for the AC/RLC + Pipe Network Lab (S3-OPERA
 * MEGA-F): slider specs, KaTeX formula lists, defaults and run wrappers
 * mapping flat slider params onto the typed engine inputs. Loud getters.
 */

export const AC_PARAM_SPECS: readonly LabParamSpec[] = [
  { id: "mode", labelAr: "نمط الدائرة (1 = توالي، 2 = توازي)", labelEn: "Circuit mode (1 = series, 2 = parallel)", unitAr: "", unitEn: "", min: 1, max: 2, step: 1, default: 1 },
  { id: "r", labelAr: "المقاومة R", labelEn: "Resistance R", unitAr: "أوم", unitEn: "Ω", min: 0.5, max: 100, step: 0.5, default: 12 },
  { id: "lMilli", labelAr: "المحاثة L", labelEn: "Inductance L", unitAr: "ملي هنري", unitEn: "mH", min: 1, max: 500, step: 1, default: 80 },
  { id: "cMicro", labelAr: "السعة C", labelEn: "Capacitance C", unitAr: "ميكرو فاراد", unitEn: "µF", min: 1, max: 500, step: 1, default: 120 },
  { id: "freq", labelAr: "التردد f", labelEn: "Frequency f", unitAr: "هرتز", unitEn: "Hz", min: 10, max: 400, step: 1, default: 50 },
  { id: "vrms", labelAr: "الجهد الفعال V", labelEn: "RMS voltage V", unitAr: "فولت", unitEn: "V", min: 24, max: 400, step: 2, default: 220 },
  { id: "targetPf", labelAr: "معامل القدرة المستهدف", labelEn: "Target power factor", unitAr: "", unitEn: "", min: 0.7, max: 0.99, step: 0.01, default: 0.95 },
];

export const PIPE_PARAM_SPECS: readonly LabParamSpec[] = [
  { id: "pmode", labelAr: "نمط الشبكة (1 = توالي، 2 = توازي)", labelEn: "Network mode (1 = series, 2 = parallel)", unitAr: "", unitEn: "", min: 1, max: 2, step: 1, default: 1 },
  { id: "qTotal", labelAr: "التدفق الكلي", labelEn: "Total flow", unitAr: "لتر/ث", unitEn: "L/s", min: 5, max: 120, step: 1, default: 40 },
  { id: "roughness", labelAr: "خشونة الأنبوب ε", labelEn: "Pipe roughness ε", unitAr: "مم", unitEn: "mm", min: 0.01, max: 2, step: 0.01, default: 0.1 },
  { id: "inletHead", labelAr: "رأس الضغط عند الدخول", labelEn: "Inlet head", unitAr: "م", unitEn: "m", min: 5, max: 80, step: 1, default: 40 },
  { id: "l1", labelAr: "طول الخط/الفرع 1", labelEn: "Length pipe/branch 1", unitAr: "م", unitEn: "m", min: 10, max: 200, step: 5, default: 60 },
  { id: "d1", labelAr: "قطر الخط/الفرع 1", labelEn: "Diameter pipe/branch 1", unitAr: "مم", unitEn: "mm", min: 25, max: 200, step: 5, default: 80 },
  { id: "k1", labelAr: "الفواقد الموضعية K1", labelEn: "Minor losses K1", unitAr: "", unitEn: "", min: 0, max: 5, step: 0.1, default: 1.5 },
  { id: "l2", labelAr: "طول الخط/الفرع 2", labelEn: "Length pipe/branch 2", unitAr: "م", unitEn: "m", min: 10, max: 200, step: 5, default: 120 },
  { id: "d2", labelAr: "قطر الخط/الفرع 2", labelEn: "Diameter pipe/branch 2", unitAr: "مم", unitEn: "mm", min: 25, max: 200, step: 5, default: 100 },
  { id: "k2", labelAr: "الفواقد الموضعية K2", labelEn: "Minor losses K2", unitAr: "", unitEn: "", min: 0, max: 5, step: 0.1, default: 0.8 },
  { id: "seg3", labelAr: "إضافة خط ثالث (توالي)", labelEn: "Add 3rd segment (series)", unitAr: "", unitEn: "", min: 0, max: 1, step: 1, default: 0 },
  { id: "l3", labelAr: "طول الخط 3", labelEn: "Length pipe 3", unitAr: "م", unitEn: "m", min: 10, max: 200, step: 5, default: 80 },
  { id: "d3", labelAr: "قطر الخط 3", labelEn: "Diameter pipe 3", unitAr: "مم", unitEn: "mm", min: 25, max: 200, step: 5, default: 60 },
  { id: "k3", labelAr: "الفواقد الموضعية K3", labelEn: "Minor losses K3", unitAr: "", unitEn: "", min: 0, max: 5, step: 0.1, default: 1.2 },
];

export const AC_FORMULAS: readonly string[] = [
  "X_{L} = 2\\pi f L, \\quad X_{C} = \\dfrac{1}{2\\pi f C}",
  "Z_{series} = R + j\\,(X_{L} - X_{C}), \\quad Y_{parallel} = \\dfrac{1}{R} + j\\left(\\omega C - \\dfrac{1}{\\omega L}\\right)",
  "S^{2} = P^{2} + Q^{2}, \\quad \\cos\\varphi = \\dfrac{P}{S}",
  "f_{0} = \\dfrac{1}{2\\pi\\sqrt{LC}}",
  "Q_{C}\\,[\\text{kVAR}] = P\\,(\\tan\\varphi_{1} - \\tan\\varphi_{2})",
  "C\\,[\\mu F] = \\dfrac{Q_{C}}{2\\pi f\\,V^{2}} \\times 10^{6}",
];

export const PIPE_FORMULAS: readonly string[] = [
  "h_{f} = f\\,\\dfrac{L}{D}\\,\\dfrac{V^{2}}{2g} + K\\,\\dfrac{V^{2}}{2g}",
  "f_{turb} = \\dfrac{0.25}{\\left[\\log_{10}\\left(\\dfrac{\\varepsilon}{3.7D} + \\dfrac{5.74}{Re^{0.9}}\\right)\\right]^{2}}",
  "Re = \\dfrac{V D}{\\nu}, \\quad f_{lam} = \\dfrac{64}{Re}",
  "\\text{Parallel: } Q_{1} + Q_{2} = Q_{total}, \\quad h_{f1} = h_{f2}",
];

export function acDefaults(): LabParams {
  return { mode: 1, r: 12, lMilli: 80, cMicro: 120, freq: 50, vrms: 220, targetPf: 0.95 };
}

export function pipeDefaults(): LabParams {
  return { pmode: 1, qTotal: 40, roughness: 0.1, inletHead: 40, l1: 60, d1: 80, k1: 1.5, l2: 120, d2: 100, k2: 0.8, seg3: 0, l3: 80, d3: 60, k3: 1.2 };
}

export function runAcFromParams(params: LabParams) {
  const input: AcRlcInput = {
    mode: params.mode === 2 ? 2 : 1,
    rOhm: params.r,
    lHenry: params.lMilli / 1000,
    cMicro: params.cMicro,
    freqHz: params.freq,
    vrms: params.vrms,
    targetPf: params.targetPf,
  };
  return runAcRlcEngine(input);
}

export function runPipeFromParams(params: LabParams) {
  const input: PipeInput = {
    mode: params.pmode === 2 ? 2 : 1,
    qTotalLps: params.qTotal,
    roughnessMm: params.roughness,
    inletHeadM: params.inletHead,
    seg1: { lengthM: params.l1, diameterMm: params.d1, minorK: params.k1 },
    seg2: { lengthM: params.l2, diameterMm: params.d2, minorK: params.k2 },
    seg3Enabled: params.seg3 === 1,
    seg3: { lengthM: params.l3, diameterMm: params.d3, minorK: params.k3 },
  };
  return runPipeNetworkEngine(input);
}
