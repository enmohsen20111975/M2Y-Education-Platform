/**
 * Live compute dispatcher (Wave SCHOOL-SIMS-ARMY): maps each simulation id to
 * its pure calculation helpers and formats Arabic readouts. Deterministic and
 * reusable by tests; the UI layer only renders what this returns.
 */
import {
  argand,
  definiteIntegral,
  derivativeAt,
  evalSimFunction,
  faradayEmf,
  kirchhoffTwoLoop,
  logicGate,
  ohmLaw,
  photoelectric,
  resistorNetwork,
  rlcSeries,
  spaceVector,
  WORK_FUNCTIONS_EV,
  type GateName,
} from "./calc-helpers";
import { findSimulation } from "./simulations";
import type { InteractiveSimulation, SimReadout } from "./types";

const METAL_LABELS: Record<string, string> = {
  sodium: "الصوديوم",
  potassium: "البوتاسيوم",
  calcium: "الكالسيوم",
  zinc: "الزنك",
  copper: "النحاس",
};

const GATES: readonly GateName[] = ["AND", "OR", "NOT", "NAND", "NOR", "XOR"];

function fmt(value: number, digits = 2): string {
  return Number.isFinite(value) ? value.toFixed(digits) : "—";
}

/**
 * Computes the live readouts of one simulation for a parameter snapshot.
 * `choices` maps choice-key → option value (e.g. mode=series, metal=zinc).
 */
export function computeSimulation(
  sim: InteractiveSimulation,
  values: Readonly<Record<string, number>>,
  choices: Readonly<Record<string, string>> = {},
): SimReadout[] {
  switch (sim.id) {
    case "sim-physics-electricity-1": {
      const mode = choices.mode === "parallel" ? "parallel" : "series";
      const network = resistorNetwork(mode, [values.r1 ?? 10, values.r2 ?? 20], values.voltageV ?? 12);
      const ohm = ohmLaw(values.voltageV ?? 12, network.totalOhm);
      return [
        { labelAr: `المقاومة الكلية (${mode === "series" ? "تسلسلي" : "توازي"})`, valueAr: `${fmt(network.totalOhm)} أوم`, highlight: true },
        { labelAr: "التيار الكلي I", valueAr: `${fmt(ohm.currentA, 3)} أمبير` },
        { labelAr: "الاستهلاك P", valueAr: `${fmt(ohm.powerW)} واط` },
      ];
    }
    case "sim-physics-circuit-2": {
      const { currents, steps } = kirchhoffTwoLoop(
        values.emf1V ?? 10,
        values.emf2V ?? 6,
        values.r1 ?? 4,
        values.r2 ?? 6,
        values.r3 ?? 2,
      );
      if (!currents) return [{ labelAr: "الحل", valueAr: "تعذر الحل — راجع القيم", highlight: true }];
      void steps;
      return [
        { labelAr: "التيار i₁ (فرع E₁)", valueAr: `${fmt(currents.i1, 3)} أمبير` },
        { labelAr: "التيار i₂ (فرع E₂)", valueAr: `${fmt(currents.i2, 3)} أمبير` },
        { labelAr: "التيار i₃ (الفرع المشترك)", valueAr: `${fmt(currents.i3, 3)} أمبير`, highlight: true },
      ];
    }
    case "sim-physics-electromagnetism-3": {
      const faraday = faradayEmf(
        values.turnsN ?? 100,
        values.fluxBT ?? 0.5,
        values.areaM2 ?? 0.2,
        values.omega ?? 50,
        values.angleDeg ?? 0,
      );
      return [
        { labelAr: "شدّة الفيض Φ", valueAr: `${fmt(faraday.fluxWb, 3)} ويبر` },
        { labelAr: "القمة المستحثة ε_peak", valueAr: `${fmt(faraday.peakEmfV)} فولت`, highlight: true },
        { labelAr: "ما يعادل تيارًا متناوبًا", valueAr: `ε(t) = ${fmt(faraday.peakEmfV)}·sin(ωt)` },
      ];
    }
    case "sim-physics-electricity-4": {
      const rlc = rlcSeries(values.rOhm ?? 10, values.lH ?? 0.1, values.cF ?? 10e-6, values.freqHz ?? 100);
      return [
        { labelAr: "المفاعلة الحاثة X_L", valueAr: `${fmt(rlc.xlOhm)} أوم` },
        { labelAr: "المفاعلة السعوية X_C", valueAr: `${fmt(rlc.xcOhm)} أوم` },
        { labelAr: "الممانعة Z", valueAr: `${fmt(rlc.zOhm)} أوم`, highlight: true },
        { labelAr: "زاوية الطور φ", valueAr: `${fmt(rlc.phaseDeg, 1)}°` },
        { labelAr: "تردد الرنين f₀", valueAr: `${fmt(rlc.resonanceHz, 1)} هرتز` },
        { labelAr: "معامل الجودة Q", valueAr: fmt(rlc.qFactor, 2) },
      ];
    }
    case "sim-physics-modern-1": {
      const metal = choices.metal ?? "sodium";
      const photo = photoelectric(values.wavelengthNm ?? 400, metal);
      return [
        { labelAr: `دالة الشغل φ (${METAL_LABELS[metal] ?? metal})`, valueAr: `${fmt(WORK_FUNCTIONS_EV[metal] ?? 2.28)} إلكترون فولت` },
        { labelAr: "طاقة الفوتون E = hc/λ", valueAr: `${fmt(photo.photonEv)} إلكترون فولت`, highlight: true },
        { labelAr: "طاقة الإلكترون القصوى KE_max", valueAr: photo.emitted ? `${fmt((photo.keMaxJ / 1.602176634e-19))} إلكترون فولت` : "لا انبعاث — E < φ" },
        { labelAr: "التردد العتبة f₀", valueAr: `${photo.thresholdFreqHz.toExponential(2)} هرتز` },
      ];
    }
    case "sim-physics-digital-1": {
      const a = choices.inputA === "1";
      const b = choices.inputB === "1";
      return GATES.map((gate) => ({
        labelAr: gate,
        valueAr: logicGate(gate, a, b) ? "1" : "0",
        highlight: gate === "XOR",
      }));
    }
    case "sim-math-calculus-1": {
      const kind = (choices.kind ?? "square") as "square" | "cubic" | "sine" | "inverse";
      const x0 = values.x0 ?? 1;
      return [
        { labelAr: `f(${fmt(x0, 1)})`, valueAr: fmt(evalSimFunction(kind, x0), 3) },
        { labelAr: `المشتقة f′(${fmt(x0, 1)})`, valueAr: fmt(derivativeAt(kind, x0), 3), highlight: true },
        { labelAr: "ميل المماس", valueAr: fmt(derivativeAt(kind, x0), 3) },
      ];
    }
    case "sim-math-calculus-5": {
      const kind = (choices.kind ?? "square") as "square" | "cubic" | "sine" | "inverse";
      const a = values.a ?? 0;
      const b = Math.max(values.b ?? 2, a);
      return [
        { labelAr: `∫ من ${fmt(a)} إلى ${fmt(b)}`, valueAr: fmt(definiteIntegral(kind, a, b), 4), highlight: true },
        { labelAr: "عدد مجالات سيمبسون", valueAr: "1000 مجال زوجي" },
      ];
    }
    case "sim-math-complex-1": {
      const z = argand(values.real ?? 3, values.imag ?? 4);
      return [
        { labelAr: "المقياس |z|", valueAr: fmt(z.modulus, 3), highlight: true },
        { labelAr: "السعة θ", valueAr: `${fmt(z.argumentDeg, 1)}°` },
        { labelAr: "المترافق z̄", valueAr: `${fmt(z.conjugate[0])} ${z.conjugate[1] >= 0 ? "+" : "−"} ${fmt(Math.abs(z.conjugate[1]))}i` },
      ];
    }
    case "sim-math-vectors-1": {
      const u: [number, number, number] = [values.ux ?? 1, values.uy ?? 2, values.uz ?? 2];
      const v: [number, number, number] = [values.vx ?? 2, values.vy ?? 1, values.vz ?? -1];
      const vec = spaceVector(u, v);
      return [
        { labelAr: "|u| و |v|", valueAr: `${fmt(vec.magnitude)} و ${fmt(Math.hypot(...v))}` },
        { labelAr: "الضرب القياسي u·v", valueAr: fmt(vec.dotProduct, 3), highlight: true },
        { labelAr: "الزاوية بينهما", valueAr: `${fmt(vec.angleDeg, 1)}°${Math.abs(vec.dotProduct) < 1e-9 ? " (عموديان!)" : ""}` },
      ];
    }
    default:
      return [];
  }
}

/** Convenience for the UI: resolve a sim by id and compute at once. */
export function computeById(id: string, values: Record<string, number>, choices: Record<string, string> = {}): SimReadout[] {
  const sim = findSimulation(id);
  return sim ? computeSimulation(sim, values, choices) : [];
}
