import type { CalculatorDefinition } from "../core/types";

/**
 * Pump suction side: NPSH available (NPSHa) from atmosphere, vapour
 * pressure, static suction head and suction friction losses, with the
 * cavitation margin against the pump's required NPSH (NPSHr).
 * NPSHa = (P_atm − P_vap)/(ρg) + h_s − h_f. Canonical units: bar, m, kg/m³, m/s².
 */

const STANDARD_GRAVITY = 9.81;

export const pumpNpsha: CalculatorDefinition = {
  slug: "pump-npsha",
  discipline: "hydraulic",
  nameAr: "ضغط الشفط المتاح NPSHa وحد الكفحة",
  nameEn: "Pump NPSHa & Cavitation Margin",
  descriptionAr:
    "حساب ضغط الشفط الصافي المتاح NPSHa من الضغط الجوي وضغط البخار والفرق في المنسوب وخسائر الاحتكاك في خط الشفط، وحساب هامش الأمان ضد الكفحة مقارنة بضغط الشفط المطلوب للطلمبة.",
  inputFields: [
    {
      key: "atmosphericPressureBar",
      labelAr: "الضغط الجوي",
      labelEn: "Atmospheric pressure",
      unit: "bar",
      min: 0.1,
      max: 2,
      defaultValue: 1.013,
      step: 0.001,
    },
    {
      key: "vaporPressureBar",
      labelAr: "ضغط بخار المائع عند درجة التشغيل",
      labelEn: "Vapour pressure",
      unit: "bar",
      min: 0.001,
      max: 5,
      defaultValue: 0.023,
      step: 0.001,
      descriptionAr: "الماء عند 20°م ≈ 0.023 bar.",
    },
    {
      key: "staticSuctionHeadM",
      labelAr: "الفرق المنسوبي في الشفط (سالب للسحب من أسفل)",
      labelEn: "Static suction head",
      unit: "m",
      min: -10,
      max: 20,
      defaultValue: 2,
      step: 0.1,
    },
    {
      key: "suctionFrictionLossM",
      labelAr: "خسائر الاحتكاك في خط الشفط",
      labelEn: "Suction friction losses",
      unit: "m",
      min: 0,
      max: 20,
      defaultValue: 0.5,
      step: 0.1,
    },
    {
      key: "fluidDensityKgM3",
      labelAr: "كثافة المائع",
      labelEn: "Fluid density",
      unit: "kg/m³",
      min: 500,
      max: 1500,
      defaultValue: 1000,
      step: 10,
    },
    {
      key: "npshRequiredM",
      labelAr: "ضغط الشفط المطلوب NPSHr (بيانات الطلمبة)",
      labelEn: "NPSH required",
      unit: "m",
      min: 0.1,
      max: 20,
      defaultValue: 3,
      step: 0.1,
    },
  ],
  outputFields: [
    { key: "atmosphericHeadM", labelAr: "عمود الضغط الجوي المكافئ", labelEn: "Atmospheric head", unit: "m" },
    { key: "vaporHeadM", labelAr: "عمود ضغط البخار المكافئ", labelEn: "Vapour-pressure head", unit: "m" },
    { key: "npshaM", labelAr: "ضغط الشفط المتاح NPSHa", labelEn: "NPSH available", unit: "m" },
    { key: "cavitationMarginM", labelAr: "هامش الكفحة (NPSHa − NPSHr)", labelEn: "Cavitation margin", unit: "m" },
  ],
  equations: [
    {
      id: "pressure-head",
      latex: "H = \\frac{\\Delta P}{\\rho\\, g}",
      descriptionAr: "تحويل فروق الضغط إلى عمود مكافئ.",
    },
    {
      id: "npsha",
      latex: "NPSHa = \\frac{P_{atm} - P_{vap}}{\\rho g} + h_s - h_f",
      descriptionAr: "ضغط الشفط الصافي المتاح عند عين الطلمبة.",
    },
    {
      id: "cavitation-margin",
      latex: "\\Delta_{cav} = NPSHa - NPSHr",
      descriptionAr: "الهامش الإيجابي يمنع الكفحة (المطلوب ≥ 0.5 م عمليًا).",
    },
  ],
  referenceExamples: [
    {
      titleAr: "ماء عند 20°م شفط موجب 2 م وخسائر 0.5 م",
      source: "مثال مقاس: NPSHa = (1.013−0.023)e5/(1000×9.81) + 2 − 0.5 ≈ 11.59 م",
      inputs: {
        atmosphericPressureBar: 1.013,
        vaporPressureBar: 0.023,
        staticSuctionHeadM: 2,
        suctionFrictionLossM: 0.5,
        fluidDensityKgM3: 1000,
        npshRequiredM: 3,
      },
      expectedOutputs: {
        atmosphericHeadM: { value: 10.326198, tolerance: 0.001 },
        vaporHeadM: { value: 0.234455, tolerance: 0.001 },
        npshaM: { value: 11.591743, tolerance: 0.001 },
        cavitationMarginM: { value: 8.591743, tolerance: 0.001 },
      },
    },
    {
      titleAr: "زيت ساخن بكثافة 870 مع سحب من أسفل وخسائر 0.8 م",
      source: "مثال مقاس: NPSHa ≈ 5.77 م وهامش ≈ 1.77 م فوق NPSHr = 4 م",
      inputs: {
        atmosphericPressureBar: 1.013,
        vaporPressureBar: 0.35,
        staticSuctionHeadM: -1.2,
        suctionFrictionLossM: 0.8,
        fluidDensityKgM3: 870,
        npshRequiredM: 4,
      },
      expectedOutputs: {
        atmosphericHeadM: { value: 11.869193, tolerance: 0.001 },
        vaporHeadM: { value: 4.100906, tolerance: 0.001 },
        npshaM: { value: 5.768287, tolerance: 0.001 },
        cavitationMarginM: { value: 1.768287, tolerance: 0.001 },
      },
    },
  ],
  solve: (inputs) => {
    const atmosphericHeadM =
      (inputs.atmosphericPressureBar * 1e5) / (inputs.fluidDensityKgM3 * STANDARD_GRAVITY);
    const vaporHeadM =
      (inputs.vaporPressureBar * 1e5) / (inputs.fluidDensityKgM3 * STANDARD_GRAVITY);
    const npshaM = atmosphericHeadM - vaporHeadM + inputs.staticSuctionHeadM - inputs.suctionFrictionLossM;
    return {
      atmosphericHeadM,
      vaporHeadM,
      npshaM,
      cavitationMarginM: npshaM - inputs.npshRequiredM,
    };
  },
};
