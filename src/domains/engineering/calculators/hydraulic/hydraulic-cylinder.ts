import type { CalculatorDefinition } from "../core/types";

/**
 * Hydraulic cylinder calculator: bore/annulus areas, extension & retraction
 * forces from system pressure, extension & retraction speeds from supply
 * flow, and the flow required for a target speed. Pressure entered in bar.
 */

export const hydraulicCylinder: CalculatorDefinition = {
  slug: "hydraulic-cylinder",
  discipline: "hydraulic",
  nameAr: "الأسطوانة الهيدروليكية",
  nameEn: "Hydraulic Cylinder",
  descriptionAr:
    "حساب مساحة المكبس والحلقة، قوى الزفير والسحب من ضغط النظام، سرعات الزفير والسحب من تدفق التغذية، والتدفق اللازم لسرعة هدف محددة.",
  inputFields: [
    {
      key: "boreDiameter",
      labelAr: "قطر المكبس (البور)",
      labelEn: "Bore diameter",
      unit: "mm",
      min: 10,
      max: 500,
      defaultValue: 100,
      step: 1,
    },
    {
      key: "rodDiameter",
      labelAr: "قطر الساق (الرود)",
      labelEn: "Rod diameter",
      unit: "mm",
      min: 0,
      max: 480,
      defaultValue: 56,
      step: 1,
      descriptionAr: "0 يعني أسطوانة بدون ساق ظاهرة من جهة الزفير.",
    },
    {
      key: "pressure",
      labelAr: "ضغط النظام",
      labelEn: "System pressure",
      unit: "bar",
      min: 1,
      max: 700,
      defaultValue: 140,
      step: 5,
    },
    {
      key: "supplyFlow",
      labelAr: "تدفق التغذية",
      labelEn: "Supply flow",
      unit: "L/min",
      min: 0.1,
      max: 2000,
      defaultValue: 40,
      step: 1,
    },
    {
      key: "targetSpeed",
      labelAr: "سرعة الهدف لحساب التدفق اللازم",
      labelEn: "Target speed",
      unit: "m/s",
      min: 0.005,
      max: 2,
      defaultValue: 0.1,
      step: 0.01,
    },
  ],
  outputFields: [
    { key: "boreAreaCm2", labelAr: "مساحة المكبس", labelEn: "Bore area", unit: "cm2" },
    { key: "annulusAreaCm2", labelAr: "مساحة الحلقة (سحب)", labelEn: "Annulus area", unit: "cm2" },
    { key: "extensionForceKN", labelAr: "قوة الزفير", labelEn: "Extension force", unit: "kN" },
    { key: "retractionForceKN", labelAr: "قوة السحب", labelEn: "Retraction force", unit: "kN" },
    { key: "extensionSpeedMS", labelAr: "سرعة الزفير", labelEn: "Extension speed", unit: "m/s" },
    { key: "retractionSpeedMS", labelAr: "سرعة السحب", labelEn: "Retraction speed", unit: "m/s" },
    { key: "requiredFlowLMin", labelAr: "التدفق اللازم لسرعة الهدف", labelEn: "Required flow", unit: "L/min" },
  ],
  equations: [
    { id: "bore-area", latex: "A_b = \\dfrac{\\pi D^{2}}{4}", descriptionAr: "مساحة جانب الزفير." },
    {
      id: "annulus-area",
      latex: "A_a = \\dfrac{\\pi (D^{2}-d^{2})}{4}",
      descriptionAr: "مساحة الحلقة الفعالة في جانب السحب.",
    },
    { id: "force", latex: "F = p\\,A", descriptionAr: "القوة = الضغط (Pa) × المساحة (m²)." },
    { id: "speed", latex: "v = \\dfrac{Q}{60000\\,A}", descriptionAr: "السرعة من التدفق (L/min) والمساحة (m²)." },
  ],
  referenceExamples: [
    {
      titleAr: "أسطوانة 100/56 مم عند 140 بار وتدفق 40 لتر/دقيقة",
      source: "مثال مقاس: A_b = 78.54 cm²؛ F_ext = 1.4e7×0.007854 = 109.96 kN",
      inputs: { boreDiameter: 100, rodDiameter: 56, pressure: 140, supplyFlow: 40, targetSpeed: 0.1 },
      expectedOutputs: {
        boreAreaCm2: { value: 78.539816, tolerance: 0.001 },
        annulusAreaCm2: { value: 53.90973, tolerance: 0.001 },
        extensionForceKN: { value: 109.955743, tolerance: 0.01 },
        retractionForceKN: { value: 75.473622, tolerance: 0.01 },
        extensionSpeedMS: { value: 0.084883, tolerance: 0.0002 },
        retractionSpeedMS: { value: 0.123664, tolerance: 0.0002 },
        requiredFlowLMin: { value: 47.12389, tolerance: 0.001 },
      },
    },
    {
      titleAr: "أسطوانة 63/36 مم عند 160 بار وتدفق 25 لتر/دقيقة",
      source: "مثال مقاس: A_b = 31.17 cm²؛ F_ext = 1.6e7×0.003117 = 49.88 kN",
      inputs: { boreDiameter: 63, rodDiameter: 36, pressure: 160, supplyFlow: 25, targetSpeed: 0.1 },
      expectedOutputs: {
        boreAreaCm2: { value: 31.172454, tolerance: 0.001 },
        annulusAreaCm2: { value: 20.993694, tolerance: 0.001 },
        extensionForceKN: { value: 49.875926, tolerance: 0.01 },
        retractionForceKN: { value: 33.58991, tolerance: 0.01 },
        extensionSpeedMS: { value: 0.133665, tolerance: 0.0005 },
        retractionSpeedMS: { value: 0.198472, tolerance: 0.0005 },
        requiredFlowLMin: { value: 18.703472, tolerance: 0.001 },
      },
    },
  ],
  solve: (inputs) => {
    if (inputs.rodDiameter >= inputs.boreDiameter) {
      throw new Error("قطر الساق يجب أن يكون أقل من قطر المكبس.");
    }
    const boreM2 = (Math.PI / 4) * (inputs.boreDiameter / 1000) ** 2;
    const rodM2 = (Math.PI / 4) * (inputs.rodDiameter / 1000) ** 2;
    const annulusM2 = boreM2 - rodM2;
    const pressurePa = inputs.pressure * 1e5;
    const flowM3s = inputs.supplyFlow / 60000;

    return {
      boreAreaCm2: boreM2 * 10000,
      annulusAreaCm2: annulusM2 * 10000,
      extensionForceKN: (pressurePa * boreM2) / 1000,
      retractionForceKN: (pressurePa * annulusM2) / 1000,
      extensionSpeedMS: flowM3s / boreM2,
      retractionSpeedMS: flowM3s / annulusM2,
      requiredFlowLMin: inputs.targetSpeed * boreM2 * 60000,
    };
  },
};
