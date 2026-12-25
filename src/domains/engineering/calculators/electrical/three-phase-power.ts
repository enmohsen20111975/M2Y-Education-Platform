import type { CalculatorDefinition } from "../core/types";

/**
 * Three-phase power calculator: apparent (S), active (P), reactive (Q) power
 * and the power-factor angle from line voltage and line current.
 * Canonical units: V, A, kVA, kW, kVAR.
 */

const SQRT3 = Math.sqrt(3);

export const threePhasePower: CalculatorDefinition = {
  slug: "three-phase-power",
  discipline: "electrical",
  nameAr: "قدرة ثلاثية الأطوار (P, Q, S)",
  nameEn: "Three-Phase Power (P, Q, S)",
  descriptionAr:
    "حساب القدرة الظاهرية والفعالة وغير الفعالة والتيار الخطي لحمولة ثلاثية الأطوار من جهد الخط وتيار الخط ومعامل القدرة.",
  inputFields: [
    {
      key: "lineVoltage",
      labelAr: "جهد الخط (بين الأطوار)",
      labelEn: "Line voltage",
      unit: "V",
      min: 100,
      max: 35000,
      defaultValue: 400,
      step: 10,
      descriptionAr: "الجهد بين أي طورين (V_L).",
    },
    {
      key: "lineCurrent",
      labelAr: "تيار الخط",
      labelEn: "Line current",
      unit: "A",
      min: 0.1,
      max: 5000,
      defaultValue: 10,
      step: 0.1,
    },
    {
      key: "powerFactor",
      labelAr: "معامل القدرة cos φ",
      labelEn: "Power factor",
      unit: "ratio",
      min: 0.05,
      max: 1,
      defaultValue: 0.85,
      step: 0.01,
    },
  ],
  outputFields: [
    { key: "apparentPowerKVA", labelAr: "القدرة الظاهرية S", labelEn: "Apparent power S", unit: "kVA" },
    { key: "activePowerKW", labelAr: "القدرة الفعالة P", labelEn: "Active power P", unit: "kW" },
    { key: "reactivePowerKVAR", labelAr: "القدرة غير الفعالة Q", labelEn: "Reactive power Q", unit: "kVAR" },
    { key: "sinPhi", labelAr: "جيب زاوية الطور sin φ", labelEn: "Sine of phase angle", unit: "ratio" },
  ],
  equations: [
    {
      id: "apparent-power",
      latex: "S = \\sqrt{3}\\, V_L I_L",
      descriptionAr: "القدرة الظاهرية للنظام ثلاثي الأطوار.",
    },
    {
      id: "active-power",
      latex: "P = S \\cos\\varphi",
      descriptionAr: "القدرة الفعالة المسحوبة فعلياً.",
    },
    {
      id: "reactive-power",
      latex: "Q = S \\sqrt{1-\\cos^2\\varphi}",
      descriptionAr: "القدرة غير الفعالة (المُفاعِلة).",
    },
  ],
  referenceExamples: [
    {
      titleAr: "لوحة توزيع 400 فولت — 10 أمبير، معامل قدرة 0.85",
      source: "مثال مقاس: S = √3×400×10 = 6928.2 VA (قيمة جدولية قياسية)",
      inputs: { lineVoltage: 400, lineCurrent: 10, powerFactor: 0.85 },
      expectedOutputs: {
        apparentPowerKVA: { value: 6.928203, tolerance: 0.001 },
        activePowerKW: { value: 5.888973, tolerance: 0.001 },
        reactivePowerKVAR: { value: 3.649659, tolerance: 0.001 },
        sinPhi: { value: 0.526783, tolerance: 0.0001 },
      },
    },
    {
      titleAr: "محرك 380 فولت — 25 أمبير، معامل قدرة 0.92",
      source: "مثال مقاس: S = √3×380×25 = 16454.5 VA",
      inputs: { lineVoltage: 380, lineCurrent: 25, powerFactor: 0.92 },
      expectedOutputs: {
        apparentPowerKVA: { value: 16.454483, tolerance: 0.001 },
        activePowerKW: { value: 15.138124, tolerance: 0.001 },
        reactivePowerKVAR: { value: 6.448814, tolerance: 0.001 },
        sinPhi: { value: 0.391918, tolerance: 0.0001 },
      },
    },
  ],
  solve: (inputs) => {
    const apparentKVA = (SQRT3 * inputs.lineVoltage * inputs.lineCurrent) / 1000;
    const cosPhi = inputs.powerFactor;
    const sinPhi = Math.sqrt(1 - cosPhi * cosPhi);
    return {
      apparentPowerKVA: apparentKVA,
      activePowerKW: apparentKVA * cosPhi,
      reactivePowerKVAR: apparentKVA * sinPhi,
      sinPhi,
    };
  },
};
