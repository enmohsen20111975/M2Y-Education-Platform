/**
 * Pure interactive-evaluation helpers for the training lessons (Wave
 * SIM-PLC-ARMY) — the formulas behind the lesson cards, ported from the staged
 * interactive lessons (Pascal's Law, CylinderAnimation, PressureValves,
 * Pneumatics101, HydraulicPumpPrinciples). Deterministic and testable.
 */
import type { LessonInteractiveKind } from "./training-data";

export interface InteractiveValue {
  labelAr: string;
  valueAr: string;
}

function fmt(value: number, digits = 1): string {
  return value.toFixed(digits);
}

/**
 * Evaluates a lesson's interactive model. Keys per kind:
 *  - pascal:        force1, area1, area2        → P, F2 (Pascal's law)
 *  - cylinder:      flowLpm, boreCm, strokeCm   → area, speed, stroke time
 *  - relief:        setBar, systemBar           → cracking state + lost power proxy
 *  - pneumatics:    pressureBar, boreCm         → force (N)
 *  - pump-efficiency: inputKw, efficiency       → hydraulic output + losses
 */
export function evaluateLessonInteractive(
  kind: LessonInteractiveKind,
  values: Readonly<Record<string, number>>,
): InteractiveValue[] {
  const get = (key: string, fallback = 0) => {
    const value = values[key];
    return Number.isFinite(value) ? (value as number) : fallback;
  };
  switch (kind) {
    case "pascal": {
      const force1 = get("force1", 1);
      const area1 = Math.max(get("area1", 1), 0.01);
      const area2 = Math.max(get("area2", 1), 0.01);
      const pressure = force1 / area1;
      const force2 = pressure * area2;
      return [
        { labelAr: "الضغط في السائل P", valueAr: `${fmt(pressure, 2)} نيوتن/سم²` },
        { labelAr: "قوة الخرج F₂", valueAr: `${fmt(force2, 1)} نيوتن` },
        { labelAr: "مكسب القوة", valueAr: `× ${fmt(area2 / area1, 2)}` },
      ];
    }
    case "cylinder": {
      const flowLpm = get("flowLpm", 1);
      const boreCm = Math.max(get("boreCm", 1), 0.1);
      const strokeCm = Math.max(get("strokeCm", 1), 1);
      const areaCm2 = Math.PI * (boreCm / 2) ** 2;
      const flowCm3s = (flowLpm * 1000) / 60;
      const speed = flowCm3s / areaCm2;
      return [
        { labelAr: "مساحة المكبس الفعّالة", valueAr: `${fmt(areaCm2, 1)} سم²` },
        { labelAr: "سرعة المكبس", valueAr: `${fmt(speed, 1)} سم/ث` },
        { labelAr: "زمن الشوط الكامل", valueAr: `${fmt(strokeCm / speed, 1)} ثانية` },
      ];
    }
    case "relief": {
      const setBar = get("setBar", 1);
      const systemBar = get("systemBar", 0);
      const open = systemBar >= setBar;
      const spillDelta = open ? systemBar - setBar : 0;
      return [
        { labelAr: "حالة الصمام", valueAr: open ? "مفتوح — يصرف للخزان" : "مغلق — لا تدفق ضائع" },
        { labelAr: "الفارق فوق الضبط", valueAr: `${fmt(spillDelta, 0)} بار` },
        { labelAr: "قدرة مهدرة عند التصريف", valueAr: `${fmt(spillDelta * 12 / 100, 2)} كيلوواط (عند 12 ل/د)` },
      ];
    }
    case "pneumatics": {
      const pressureBar = get("pressureBar", 1);
      const boreCm = Math.max(get("boreCm", 1), 0.1);
      const areaCm2 = Math.PI * (boreCm / 2) ** 2;
      // 1 bar = 0.1 N/mm² ; area cm² → mm² = ×100
      const forceN = pressureBar * 0.1 * areaCm2 * 100;
      return [
        { labelAr: "مساحة المكبس", valueAr: `${fmt(areaCm2, 1)} سم²` },
        { labelAr: "قوة الدفع النظرية", valueAr: `${fmt(forceN, 0)} نيوتن` },
        { labelAr: "ما يعادل رفع كتلة", valueAr: `${fmt(forceN / 9.81 / 1000, 2)} طن تقريبًا` },
      ];
    }
    case "pump-efficiency": {
      const inputKw = get("inputKw", 1);
      const efficiency = Math.min(Math.max(get("efficiency", 80), 1), 99) / 100;
      const outputKw = inputKw * efficiency;
      return [
        { labelAr: "القدرة الهيدروليكية النافعة", valueAr: `${fmt(outputKw, 2)} كيلوواط` },
        { labelAr: "الفواقد (حرارة وملائمات)", valueAr: `${fmt(inputKw - outputKw, 2)} كيلوواط` },
        { labelAr: "التدفق المكافئ عند 150 بار", valueAr: `${fmt((outputKw * 60000) / (150 * 10), 1)} لتر/دقيقة` },
      ];
    }
    case null:
    case undefined:
      return [];
    default:
      return [];
  }
}
