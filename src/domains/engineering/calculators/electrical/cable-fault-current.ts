import type { CalculatorDefinition } from "../core/types";

/**
 * Cable short-circuit / bolted three-phase fault current at the end of a
 * feeder cable: I_sc = V_LL / (√3 · Z_total), where Z_total = source
 * impedance + cable loop impedance (ρ·L/A per phase). Canonical units:
 * V, m, mm², Ω·mm²/m, Ω, kA, MVA.
 */

const SQRT3 = Math.sqrt(3);

export const cableFaultCurrent: CalculatorDefinition = {
  slug: "cable-fault-current",
  discipline: "electrical",
  nameAr: "تيار القصر الكهربي للكابل",
  nameEn: "Cable Short-Circuit / Fault Current",
  descriptionAr:
    "حساب تيار القصر المتماثل عند نهاية الكابل ثلاثي الأطوار من مقاومة المصدر ومقاومة الكابل النوعية وطوله ومقطعه، مع مستوى القدرة عند نقطة القصر.",
  inputFields: [
    {
      key: "systemVoltageV",
      labelAr: "جهد النظام (بين الأطوار)",
      labelEn: "System line voltage",
      unit: "V",
      min: 100,
      max: 35000,
      defaultValue: 400,
      step: 10,
    },
    {
      key: "cableLengthM",
      labelAr: "طول الكابل",
      labelEn: "Cable length",
      unit: "m",
      min: 1,
      max: 2000,
      defaultValue: 50,
      step: 1,
    },
    {
      key: "crossSectionMm2",
      labelAr: "مقطع الكابل",
      labelEn: "Cable cross-section",
      unit: "mm²",
      min: 1,
      max: 630,
      defaultValue: 16,
      step: 1,
    },
    {
      key: "resistivityOhmMm2PerM",
      labelAr: "المقاومة النوعية للموصل",
      labelEn: "Conductor resistivity",
      unit: "Ω·mm²/m",
      min: 0.005,
      max: 0.1,
      defaultValue: 0.0175,
      step: 0.0005,
      descriptionAr: "النحاس ≈ 0.0175 والألمنيوم ≈ 0.0285 عند الدرجة التشغيلية.",
    },
    {
      key: "sourceImpedanceOhm",
      labelAr: "مقاومة المصدر لكل طور",
      labelEn: "Source impedance per phase",
      unit: "Ω",
      min: 0,
      max: 2,
      defaultValue: 0.01,
      step: 0.001,
    },
  ],
  outputFields: [
    { key: "cableImpedanceOhm", labelAr: "مقاومة الكابل لكل طور", labelEn: "Cable impedance per phase", unit: "Ω" },
    { key: "totalImpedanceOhm", labelAr: "المقاومة الكلية لكل طور", labelEn: "Total impedance per phase", unit: "Ω" },
    { key: "boltedFaultCurrentKA", labelAr: "تيار القصر المتماثل", labelEn: "Bolted fault current", unit: "kA" },
    { key: "faultLevelMVA", labelAr: "مستوى القدرة عند القصر", labelEn: "Fault level", unit: "MVA" },
  ],
  equations: [
    {
      id: "cable-impedance",
      latex: "Z_{cable} = \\frac{\\rho\\, L}{A}",
      descriptionAr: "مقاومة الطور الواحد للكابل.",
    },
    {
      id: "fault-current",
      latex: "I_{sc} = \\frac{V_{LL}}{\\sqrt{3}\\,(Z_{source} + Z_{cable})}",
      descriptionAr: "تيار القصر المتماثل ثلاثي الأطوار عند نهاية الكابل.",
    },
    {
      id: "fault-level",
      latex: "S_{sc} = \\sqrt{3}\\, V_{LL}\\, I_{sc}",
      descriptionAr: "القدرة الظاهرية عند نقطة القصر.",
    },
  ],
  referenceExamples: [
    {
      titleAr: "كابل نحاس 16 مم² بطول 50 م على شبكة 400 فولت",
      source: "مثال مقاس: Z = 0.0175×50/16 = 0.0547 Ω → I_sc ≈ 3.57 kA",
      inputs: {
        systemVoltageV: 400,
        cableLengthM: 50,
        crossSectionMm2: 16,
        resistivityOhmMm2PerM: 0.0175,
        sourceImpedanceOhm: 0.01,
      },
      expectedOutputs: {
        cableImpedanceOhm: { value: 0.054688, tolerance: 0.00001 },
        totalImpedanceOhm: { value: 0.064688, tolerance: 0.00001 },
        boltedFaultCurrentKA: { value: 3.570089, tolerance: 0.001 },
        faultLevelMVA: { value: 2.47343, tolerance: 0.001 },
      },
    },
    {
      titleAr: "كابل ألمنيوم 35 مم² بطول 120 م على شبكة 400 فولت",
      source: "مثال مقاس: Z = 0.0285×120/35 = 0.0977 Ω → I_sc ≈ 1.96 kA",
      inputs: {
        systemVoltageV: 400,
        cableLengthM: 120,
        crossSectionMm2: 35,
        resistivityOhmMm2PerM: 0.0285,
        sourceImpedanceOhm: 0.02,
      },
      expectedOutputs: {
        cableImpedanceOhm: { value: 0.097714, tolerance: 0.00001 },
        totalImpedanceOhm: { value: 0.117714, tolerance: 0.00001 },
        boltedFaultCurrentKA: { value: 1.96187, tolerance: 0.001 },
        faultLevelMVA: { value: 1.359223, tolerance: 0.001 },
      },
    },
  ],
  solve: (inputs) => {
    const cableImpedanceOhm = (inputs.resistivityOhmMm2PerM * inputs.cableLengthM) / inputs.crossSectionMm2;
    const totalImpedanceOhm = cableImpedanceOhm + inputs.sourceImpedanceOhm;
    if (totalImpedanceOhm <= 0) {
      throw new Error("المقاومة الكلية صفر — تعذر حساب تيار القصر (لا قيم وهمية).");
    }
    const faultCurrentA = inputs.systemVoltageV / (SQRT3 * totalImpedanceOhm);
    return {
      cableImpedanceOhm,
      totalImpedanceOhm,
      boltedFaultCurrentKA: faultCurrentA / 1000,
      faultLevelMVA: (SQRT3 * inputs.systemVoltageV * faultCurrentA) / 1e6,
    };
  },
};
