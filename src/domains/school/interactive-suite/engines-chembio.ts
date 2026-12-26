/**
 * Interactive Suite — deterministic chemistry & biology engines (S3-FOX Part 3).
 * Ported & cleaned from staging (PeriodicTable, AcidsBases, ChemicalEquilibrium,
 * Cell diffusion, DNA pairing, Photosynthesis limiting factors).
 */
// ─── Periodic table (first 36 elements = Grade-10 scope) ───
export interface ChemElement {
  z: number; symbol: string; nameAr: string; mass: number;
  group: number; period: number; categoryAr: string;
}
export const ELEMENTS_36: ChemElement[] = [
  { z: 1, symbol: "H", nameAr: "هيدروجين", mass: 1.008, group: 1, period: 1, categoryAr: "لا فلز" },
  { z: 2, symbol: "He", nameAr: "هيليوم", mass: 4.003, group: 18, period: 1, categoryAr: "غاز نبيل" },
  { z: 3, symbol: "Li", nameAr: "ليثيوم", mass: 6.94, group: 1, period: 2, categoryAr: "فلز قلوي" },
  { z: 4, symbol: "Be", nameAr: "بيريليوم", mass: 9.012, group: 2, period: 2, categoryAr: "فلز قلوي ترابي" },
  { z: 5, symbol: "B", nameAr: "بورون", mass: 10.81, group: 13, period: 2, categoryAr: "شبه فلز" },
  { z: 6, symbol: "C", nameAr: "كربون", mass: 12.011, group: 14, period: 2, categoryAr: "لا فلز" },
  { z: 7, symbol: "N", nameAr: "نيتروجين", mass: 14.007, group: 15, period: 2, categoryAr: "لا فلز" },
  { z: 8, symbol: "O", nameAr: "أكسجين", mass: 15.999, group: 16, period: 2, categoryAr: "لا فلز" },
  { z: 9, symbol: "F", nameAr: "فلور", mass: 18.998, group: 17, period: 2, categoryAr: "هالوجين" },
  { z: 10, symbol: "Ne", nameAr: "نيون", mass: 20.18, group: 18, period: 2, categoryAr: "غاز نبيل" },
  { z: 11, symbol: "Na", nameAr: "صوديوم", mass: 22.99, group: 1, period: 3, categoryAr: "فلز قلوي" },
  { z: 12, symbol: "Mg", nameAr: "مغنيسيوم", mass: 24.305, group: 2, period: 3, categoryAr: "فلز قلوي ترابي" },
  { z: 13, symbol: "Al", nameAr: "ألومنيوم", mass: 26.982, group: 13, period: 3, categoryAr: "فلز" },
  { z: 14, symbol: "Si", nameAr: "سيليكون", mass: 28.085, group: 14, period: 3, categoryAr: "شبه فلز" },
  { z: 15, symbol: "P", nameAr: "فسفور", mass: 30.974, group: 15, period: 3, categoryAr: "لا فلز" },
  { z: 16, symbol: "S", nameAr: "كبريت", mass: 32.06, group: 16, period: 3, categoryAr: "لا فلز" },
  { z: 17, symbol: "Cl", nameAr: "كلور", mass: 35.45, group: 17, period: 3, categoryAr: "هالوجين" },
  { z: 18, symbol: "Ar", nameAr: "أرجون", mass: 39.95, group: 18, period: 3, categoryAr: "غاز نبيل" },
  { z: 19, symbol: "K", nameAr: "بوتاسيوم", mass: 39.098, group: 1, period: 4, categoryAr: "فلز قلوي" },
  { z: 20, symbol: "Ca", nameAr: "كالسيوم", mass: 40.078, group: 2, period: 4, categoryAr: "فلز قلوي ترابي" },
  { z: 26, symbol: "Fe", nameAr: "حديد", mass: 55.845, group: 8, period: 4, categoryAr: "فلز انتقالي" },
  { z: 29, symbol: "Cu", nameAr: "نحاس", mass: 63.546, group: 11, period: 4, categoryAr: "فلز انتقالي" },
  { z: 30, symbol: "Zn", nameAr: "زنك", mass: 65.38, group: 12, period: 4, categoryAr: "فلز انتقالي" },
  { z: 35, symbol: "Br", nameAr: "بروم", mass: 79.904, group: 17, period: 4, categoryAr: "هالوجين" },
  { z: 47, symbol: "Ag", nameAr: "فضة", mass: 107.868, group: 11, period: 5, categoryAr: "فلز انتقالي" },
  { z: 53, symbol: "I", nameAr: "يود", mass: 126.904, group: 17, period: 5, categoryAr: "هالوجين" },
  { z: 79, symbol: "Au", nameAr: "ذهب", mass: 196.967, group: 11, period: 6, categoryAr: "فلز انتقالي" },
  { z: 80, symbol: "Hg", nameAr: "زئبق", mass: 200.592, group: 12, period: 6, categoryAr: "فلز انتقالي" },
  { z: 82, symbol: "Pb", nameAr: "رصاص", mass: 207.2, group: 14, period: 6, categoryAr: "فلز" },
];
export function elementBySymbol(symbol: string): ChemElement | undefined {
  return ELEMENTS_36.find((element) => element.symbol.toLowerCase() === symbol.toLowerCase());
}
/** Bohr-style shell occupancy for the first 20 elements (2, 8, 8, 2). */
export function shellOccupancy(z: number): number[] {
  const caps = [2, 8, 8, 2];
  const shells: number[] = [];
  let remaining = z;
  for (const cap of caps) {
    if (remaining <= 0) break;
    const fill = Math.min(cap, remaining);
    shells.push(fill);
    remaining -= fill;
  }
  return shells;
}

// ─── Acids & bases ───
export interface AcidsBasesInput { acidConcentrationM: number; acidVolumeMl: number; baseConcentrationM: number; baseVolumeMl: number }
export interface AcidsBasesOutput {
  acidMoles: number; baseMoles: number; excessMoles: number; neutralized: boolean;
  ph: number; stateAr: string;
}
export function acidsBasesEngine({ acidConcentrationM, acidVolumeMl, baseConcentrationM, baseVolumeMl }: AcidsBasesInput): AcidsBasesOutput {
  const acidMoles = acidConcentrationM * (acidVolumeMl / 1000);
  const baseMoles = baseConcentrationM * (baseVolumeMl / 1000);
  const excessMoles = acidMoles - baseMoles;
  const totalVolumeL = (acidVolumeMl + baseVolumeMl) / 1000;
  let ph: number;
  if (totalVolumeL <= 0) ph = 7;
  else if (excessMoles > 1e-12) ph = -Math.log10(excessMoles / totalVolumeL);
  else if (excessMoles < -1e-12) ph = 14 + Math.log10(-excessMoles / totalVolumeL);
  else ph = 7;
  const stateAr = ph < 6.9 ? "وسط حمضي (H⁺ زائد)" : ph > 7.1 ? "وسط قاعدي (OH⁻ زائد)" : "تعادل تام — محلول متعادل";
  return { acidMoles, baseMoles, excessMoles, neutralized: Math.abs(excessMoles) < 1e-12, ph, stateAr };
}

// ─── Chemical equilibrium (A ⇌ B + C style, Kc & Q) ───
export interface EquilibriumInput { initialAMol: number; initialBMol: number; kc: number; steps?: number }
export interface EquilibriumOutput {
  finalA: number; finalB: number; quotientQ: number;
  shiftAr: string; curve: Array<{ step: number; concA: number; concB: number }>;
}
export function equilibriumEngine({ initialAMol, initialBMol, kc, steps = 24 }: EquilibriumInput): EquilibriumOutput {
  const a0 = Math.max(0, initialAMol);
  const b0 = Math.max(0, initialBMol);
  // A ⇌ B : equilibrium when B/A = Kc → x = (Kc·a0 − b0)/(1 + Kc), clamped to [−b0, a0]
  const rawX = (kc * a0 - b0) / (1 + kc);
  const x = Math.max(-b0, Math.min(a0, rawX));
  const finalA = a0 - x;
  const finalB = b0 + x;
  const curve: Array<{ step: number; concA: number; concB: number }> = [];
  for (let step = 0; step <= steps; step++) {
    const t = step / steps;
    const ease = 1 - Math.pow(1 - t, 2); // smooth approach to equilibrium
    curve.push({ step, concA: a0 + (finalA - a0) * ease, concB: b0 + (finalB - b0) * ease });
  }
  const quotientQ = finalA > 1e-9 ? finalB / finalA : Infinity;
  const shiftAr = a0 + b0 === 0 ? "لا متفاعلات" : quotientQ < kc * 0.98 ? "التفاعل يتقدم إلى اليمين (تكوين النواتج)" : quotientQ > kc * 1.02 ? "التفاعل يرجع إلى اليسار (تفكك النواتج)" : "عند الاتزان — سرعة التفاعلين متساويتان";
  return { finalA, finalB, quotientQ, shiftAr, curve };
}

// ─── Cell: diffusion & osmosis across a membrane ───
export interface CellInput { outsideConcPct: number; cellConcPct: number; minutes: number }
export interface CellOutput {
  volumeChangePct: number; directionAr: string; outsideCurve: number[]; insideCurve: number[];
  equilibriumReached: boolean;
}
export function cellEngine({ outsideConcPct, cellConcPct, minutes }: CellInput): CellOutput {
  let outside = outsideConcPct;
  let inside = cellConcPct;
  const outsideCurve: number[] = [];
  const insideCurve: number[] = [];
  const steps = Math.max(4, minutes * 2);
  for (let i = 0; i <= steps; i++) {
    outsideCurve.push(outside);
    insideCurve.push(inside);
    const flow = 0.08 * (outside - inside); // water follows the solute gradient
    outside = Math.max(0, outside - flow * 0.5);
    inside = Math.max(0, inside + flow * 0.5);
  }
  const diff = outside - inside;
  const directionAr = outsideConcPct > cellConcPct
    ? "المحلول الخارج أكثف — خروج ماء من الخلية (انكماش/تحلل بلازمي)"
    : outsideConcPct < cellConcPct
      ? "الخلية أكثف — دخول ماء إليها (انتفاخ وقد تنفجر)"
      : "متساوٍ — لا انتقال صافي للـماء";
  return { volumeChangePct: diff, directionAr, outsideCurve, insideCurve, equilibriumReached: Math.abs(diff) < 0.2 };
}

// ─── DNA pairing & transcription ───
const DNA_COMPLEMENT: Record<string, string> = { A: "T", T: "A", C: "G", G: "C" };
const RNA_OF: Record<string, string> = { A: "U", T: "A", C: "G", G: "C" };
export function validateDna(sequence: string): boolean {
  return /^[ACGT]+$/i.test(sequence) && sequence.length > 0;
}
export interface DnaOutput {
  complement: string; mrna: string; gcPercent: number; pairs: Array<{ base: string; pair: string }>; valid: boolean;
}
export function dnaEngine(sequence: string): DnaOutput {
  const clean = sequence.toUpperCase().replace(/[^ACGT]/g, "");
  const pairs = clean.split("").map((base) => ({ base, pair: DNA_COMPLEMENT[base] ?? "?" }));
  const complement = pairs.map((entry) => entry.pair).join("");
  const mrna = clean.split("").map((base) => RNA_OF[base] ?? "?").join("");
  const gc = clean.length ? (clean.match(/[GC]/g)?.length ?? 0) / clean.length : 0;
  return { complement, mrna, gcPercent: gc * 100, pairs, valid: validateDna(sequence) };
}

// ─── Photosynthesis: limiting factors ───
export interface PhotosynthesisInput { lightIntensityPct: number; co2Pct: number; temperatureC: number }
export interface PhotosynthesisOutput {
  ratePercent: number; limitingAr: string; curve: Array<{ light: number; rate: number }>;
}
export function photosynthesisEngine({ lightIntensityPct, co2Pct, temperatureC }: PhotosynthesisInput): PhotosynthesisOutput {
  const lightFactor = 1 - Math.exp(-lightIntensityPct / 35);
  const co2Factor = Math.min(1, co2Pct / 0.2);
  const tempFactor = Math.exp(-Math.pow((temperatureC - 30) / 14, 2));
  const ratePercent = 100 * lightFactor * co2Factor * tempFactor;
  const factors: Array<[string, number]> = [
    ["الإضاءة", Math.min(1, lightIntensityPct / 100) - lightFactor],
    ["ثاني أكسيد الكربون", 1 - co2Factor],
    ["الحرارة", 1 - tempFactor],
  ];
  factors.sort((x, y) => y[1] - x[1]);
  const limitingAr = `العامل المحدد حاليًا: ${factors[0][0]} — حسّنه أولًا لترفع المعدل`;
  const curve = Array.from({ length: 21 }, (_, i) => {
    const light = i * 5;
    return { light, rate: 100 * (1 - Math.exp(-light / 35)) * co2Factor * tempFactor };
  });
  return { ratePercent, limitingAr, curve };
}
