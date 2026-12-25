import type { CalculatorDefinition } from "../core/types";

/**
 * Orifice-plate volumetric flow (incompressible): Q = Cd · A · √(2ΔP/ρ).
 * Canonical units: mm, mm², bar, kg/m³, m/s, L/min.
 */

export const orificeFlow: CalculatorDefinition = {
  slug: "orifice-flow",
  discipline: "hydraulic",
  nameAr: "التدفق عبر صمام اللوحة (الأوريفيس)",
  nameEn: "Orifice Plate Flow Rate",
  descriptionAr:
    "حساب معدل التدفق الحجمي خلال فتحة لوحة الأوريفيس من قطر الفتحة وفروق الضغط ومعامل التصريف وكثافة المائع، مع سرعة المرور ومساحة الفتحة.",
  inputFields: [
    {
      key: "orificeDiameterMm",
      labelAr: "قطر الفتحة",
      labelEn: "Orifice diameter",
      unit: "mm",
      min: 0.5,
      max: 200,
      defaultValue: 10,
      step: 0.5,
    },
    {
      key: "differentialPressureBar",
      labelAr: "فروق الضغط عبر الفتحة",
      labelEn: "Differential pressure",
      unit: "bar",
      min: 0.01,
      max: 100,
      defaultValue: 1,
      step: 0.1,
    },
    {
      key: "dischargeCoefficient",
      labelAr: "معامل التصريف Cd",
      labelEn: "Discharge coefficient",
      unit: "ratio",
      min: 0.1,
      max: 1,
      defaultValue: 0.61,
      step: 0.01,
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
  ],
  outputFields: [
    { key: "orificeAreaMm2", labelAr: "مساحة الفتحة", labelEn: "Orifice area", unit: "mm²" },
    { key: "orificeVelocityMs", labelAr: "سرعة المرور عند الفتحة", labelEn: "Orifice velocity", unit: "m/s" },
    { key: "flowRateLMin", labelAr: "معدل التدفق", labelEn: "Flow rate", unit: "L/min" },
  ],
  equations: [
    {
      id: "orifice-area",
      latex: "A_0 = \\frac{\\pi\\, d_0^{2}}{4}",
      descriptionAr: "مساحة فتحة الأوريفيس الدائرية.",
    },
    {
      id: "orifice-velocity",
      latex: "v_0 = \\sqrt{\\frac{2\\, \\Delta P}{\\rho}}",
      descriptionAr: "سرعة المرور النظرية من فروق الضغط.",
    },
    {
      id: "orifice-flow",
      latex: "Q = C_d\\, A_0\\, v_0",
      descriptionAr: "التدفق الحجمي الفعلي بعد معامل التصريف.",
    },
  ],
  referenceExamples: [
    {
      titleAr: "فتحة 10 مم عند فروق ضغط 1 bar على ماء (Cd = 0.61)",
      source: "مثال مقاس: Q = 0.61 × 7.854e-5 × √200 ≈ 40.65 ل/دقيقة",
      inputs: { orificeDiameterMm: 10, differentialPressureBar: 1, dischargeCoefficient: 0.61, fluidDensityKgM3: 1000 },
      expectedOutputs: {
        orificeAreaMm2: { value: 78.539816, tolerance: 0.001 },
        orificeVelocityMs: { value: 14.142136, tolerance: 0.001 },
        flowRateLMin: { value: 40.652379, tolerance: 0.001 },
      },
    },
    {
      titleAr: "فتحة 6 مم عند فروق ضغط 2.5 bar على زيت بكثافة 870 (Cd = 0.65)",
      source: "مثال مقاس: Q ≈ 26.44 ل/دقيقة",
      inputs: { orificeDiameterMm: 6, differentialPressureBar: 2.5, dischargeCoefficient: 0.65, fluidDensityKgM3: 870 },
      expectedOutputs: {
        orificeAreaMm2: { value: 28.274334, tolerance: 0.001 },
        orificeVelocityMs: { value: 23.973165, tolerance: 0.001 },
        flowRateLMin: { value: 26.435186, tolerance: 0.001 },
      },
    },
  ],
  solve: (inputs) => {
    const areaM2 = (Math.PI * Math.pow(inputs.orificeDiameterMm / 1000, 2)) / 4;
    const velocityMs = Math.sqrt((2 * inputs.differentialPressureBar * 1e5) / inputs.fluidDensityKgM3);
    const flowM3S = inputs.dischargeCoefficient * areaM2 * velocityMs;
    return {
      orificeAreaMm2: areaM2 * 1e6,
      orificeVelocityMs: velocityMs,
      flowRateLMin: flowM3S * 60000,
    };
  },
};
