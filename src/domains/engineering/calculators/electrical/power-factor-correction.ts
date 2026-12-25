import type { CalculatorDefinition } from "../core/types";

/**
 * Power-factor correction: computes the reactive power before/after
 * correction and the required three-phase capacitor-bank size (kVAR) plus
 * its line current. Canonical units: kW, kVAR, V, A.
 */

const SQRT3 = Math.sqrt(3);

function reactiveKW(activeKW: number, powerFactor: number): number {
  return activeKW * Math.tan(Math.acos(powerFactor));
}

export const powerFactorCorrection: CalculatorDefinition = {
  slug: "power-factor-correction",
  discipline: "electrical",
  nameAr: "تصحيح معامل القدرة (بنك مكثفات)",
  nameEn: "Power Factor Correction (Capacitor Bank)",
  descriptionAr:
    "حساب القدرة غير الفعالة قبل وبعد التصحيح وحجم بنك المكثفات المطلوب بالـ kVAR والتيار المكافئ له عند تصحيح معامل القدرة من قيمة حالية إلى قيمة مستهدفة.",
  inputFields: [
    {
      key: "activePowerKW",
      labelAr: "القدرة الفعالة",
      labelEn: "Active power",
      unit: "kW",
      min: 1,
      max: 10000,
      defaultValue: 250,
      step: 1,
    },
    {
      key: "currentPowerFactor",
      labelAr: "معامل القدرة الحالي",
      labelEn: "Current power factor",
      unit: "ratio",
      min: 0.05,
      max: 1,
      defaultValue: 0.75,
      step: 0.01,
    },
    {
      key: "targetPowerFactor",
      labelAr: "معامل القدرة المستهدف",
      labelEn: "Target power factor",
      unit: "ratio",
      min: 0.05,
      max: 1,
      defaultValue: 0.95,
      step: 0.01,
    },
    {
      key: "lineVoltage",
      labelAr: "جهد الخط (بين الأطوار)",
      labelEn: "Line voltage",
      unit: "V",
      min: 100,
      max: 35000,
      defaultValue: 400,
      step: 10,
    },
  ],
  outputFields: [
    { key: "initialReactiveKVAR", labelAr: "القدرة غير الفعالة الحالية", labelEn: "Initial reactive power", unit: "kVAR" },
    { key: "finalReactiveKVAR", labelAr: "القدرة غير الفعالة بعد التصحيح", labelEn: "Final reactive power", unit: "kVAR" },
    { key: "requiredCapacitorKVAR", labelAr: "بنك المكثفات المطلوب", labelEn: "Required capacitor bank", unit: "kVAR" },
    { key: "capacitorCurrentA", labelAr: "تيار المكثفات", labelEn: "Capacitor line current", unit: "A" },
  ],
  equations: [
    {
      id: "reactive-power",
      latex: "Q = P\\,\\tan(\\arccos\\varphi)",
      descriptionAr: "القدرة غير الفعالة عند معامل قدرة معين.",
    },
    {
      id: "capacitor-kvar",
      latex: "Q_c = Q_1 - Q_2 = P\\left(\\tan\\varphi_1 - \\tan\\varphi_2\\right)",
      descriptionAr: "قدرة المكثفات = الفرق بين القدرتين غير الفعالتين.",
    },
    {
      id: "capacitor-current",
      latex: "I_c = \\frac{Q_c\\times 1000}{\\sqrt{3}\\, V_L}",
      descriptionAr: "تيار بنك المكثفات ثلاثي الأطوار.",
    },
  ],
  referenceExamples: [
    {
      titleAr: "أحمال 250 كيلوواط من 0.75 إلى 0.95 عند 400 فولت",
      source: "مثال مقاس: Q₁ = 220.48 kVAR و Q₂ = 82.17 kVAR → المكثفات 138.31 kVAR",
      inputs: { activePowerKW: 250, currentPowerFactor: 0.75, targetPowerFactor: 0.95, lineVoltage: 400 },
      expectedOutputs: {
        initialReactiveKVAR: { value: 220.479276, tolerance: 0.001 },
        finalReactiveKVAR: { value: 82.171026, tolerance: 0.001 },
        requiredCapacitorKVAR: { value: 138.30825, tolerance: 0.001 },
        capacitorCurrentA: { value: 199.630763, tolerance: 0.001 },
      },
    },
    {
      titleAr: "أحمال 80 كيلوواط من 0.70 إلى 0.90 عند 380 فولت",
      source: "مثال مقاس: Q₁ = 81.62 kVAR و Q₂ = 38.75 kVAR → المكثفات 42.87 kVAR",
      inputs: { activePowerKW: 80, currentPowerFactor: 0.7, targetPowerFactor: 0.9, lineVoltage: 380 },
      expectedOutputs: {
        initialReactiveKVAR: { value: 81.616325, tolerance: 0.001 },
        finalReactiveKVAR: { value: 38.745768, tolerance: 0.001 },
        requiredCapacitorKVAR: { value: 42.870557, tolerance: 0.001 },
        capacitorCurrentA: { value: 65.135072, tolerance: 0.001 },
      },
    },
  ],
  solve: (inputs) => {
    const initialReactiveKVAR = reactiveKW(inputs.activePowerKW, inputs.currentPowerFactor);
    const finalReactiveKVAR = reactiveKW(inputs.activePowerKW, inputs.targetPowerFactor);
    const requiredCapacitorKVAR = initialReactiveKVAR - finalReactiveKVAR;
    const capacitorCurrentA = (requiredCapacitorKVAR * 1000) / (SQRT3 * inputs.lineVoltage);
    return { initialReactiveKVAR, finalReactiveKVAR, requiredCapacitorKVAR, capacitorCurrentA };
  },
};
