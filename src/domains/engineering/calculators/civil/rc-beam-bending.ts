import type { CalculatorDefinition } from "../core/types";

/**
 * Simply supported RC beam under uniform load: max bending moment
 * M = wL²/8, max shear V = wL/2, and the required tension steel area
 * As = M / (0.87·fy·z) with lever arm z = 0.9d (limit-state approximation).
 * Canonical units: m, kN/m, kNm, kN, MPa, mm, mm².
 */

export const rcBeamBending: CalculatorDefinition = {
  slug: "rc-beam-bending",
  discipline: "civil",
  nameAr: "عزم وانزلاق كمرة خرسانة المسلحة",
  nameEn: "RC Beam Bending Moment & Shear",
  descriptionAr:
    "حساب العزم الأقصى وقوة القص الأقصى لكمرة بسيطة الارتكاز تحت حمل موحد، ومساحة حديد الشد المطلوبة من العزم ومقاومة الخرسانة والسند الفعال.",
  inputFields: [
    {
      key: "spanLengthM",
      labelAr: "طول البحر بين الارتكازات",
      labelEn: "Span length",
      unit: "m",
      min: 1,
      max: 30,
      defaultValue: 4,
      step: 0.1,
    },
    {
      key: "uniformLoadKNM",
      labelAr: "الحمل الموحد المصمم (شامل الوزن الذاتي)",
      labelEn: "Factored uniform load",
      unit: "kN/m",
      min: 1,
      max: 200,
      defaultValue: 20,
      step: 0.5,
    },
    {
      key: "steelYieldMPa",
      labelAr: "مقاومة سند الحديد fy",
      labelEn: "Steel yield strength",
      unit: "MPa",
      min: 250,
      max: 600,
      defaultValue: 415,
      step: 5,
    },
    {
      key: "effectiveDepthMm",
      labelAr: "السند الفعال d",
      labelEn: "Effective depth",
      unit: "mm",
      min: 100,
      max: 2000,
      defaultValue: 450,
      step: 5,
    },
    {
      key: "beamWidthMm",
      labelAr: "عرض الكمرة b",
      labelEn: "Beam width",
      unit: "mm",
      min: 100,
      max: 1200,
      defaultValue: 230,
      step: 10,
    },
  ],
  outputFields: [
    { key: "maxBendingMomentKNm", labelAr: "العزم الأقصى في المنتصف", labelEn: "Max bending moment", unit: "kNm" },
    { key: "maxShearForceKN", labelAr: "القص الأقصى عند الارتكاز", labelEn: "Max shear force", unit: "kN" },
    { key: "leverArmZMm", labelAr: "ذراع العزم z ≈ 0.9d", labelEn: "Lever arm z", unit: "mm" },
    { key: "requiredTensionSteelMm2", labelAr: "مساحة حديد الشد المطلوبة", labelEn: "Required tension steel", unit: "mm²" },
  ],
  equations: [
    {
      id: "max-moment",
      latex: "M_{max} = \\frac{w L^{2}}{8}",
      descriptionAr: "العزم الأقصى لكمرة بسيطة بحمل موحد.",
    },
    {
      id: "max-shear",
      latex: "V_{max} = \\frac{w L}{2}",
      descriptionAr: "قوة القص القصوى عند وجه الارتكاز.",
    },
    {
      id: "tension-steel",
      latex: "A_s = \\frac{M}{0.87\\, f_y\\, z},\\quad z \\approx 0.9d",
      descriptionAr: "تقريب الحالة الحدية لمساحة حديد الشد.",
    },
  ],
  referenceExamples: [
    {
      titleAr: "بحر 4 م بحمل 20 كيلونيوتن/م وحديد fy = 415",
      source: "مثال مقاس: M = 20×16/8 = 40 kNm و V = 40 kN و As ≈ 273.6 مم²",
      inputs: { spanLengthM: 4, uniformLoadKNM: 20, steelYieldMPa: 415, effectiveDepthMm: 450, beamWidthMm: 230 },
      expectedOutputs: {
        maxBendingMomentKNm: { value: 40, tolerance: 0.001 },
        maxShearForceKN: { value: 40, tolerance: 0.001 },
        leverArmZMm: { value: 405, tolerance: 0.001 },
        requiredTensionSteelMm2: { value: 273.550567, tolerance: 0.01 },
      },
    },
    {
      titleAr: "بحر 6 م بحمل 15 كيلونيوتن/م وحديد fy = 500 و d = 540",
      source: "مثال مقاس: M = 67.5 kNm و V = 45 kN و As ≈ 319.3 مم²",
      inputs: { spanLengthM: 6, uniformLoadKNM: 15, steelYieldMPa: 500, effectiveDepthMm: 540, beamWidthMm: 300 },
      expectedOutputs: {
        maxBendingMomentKNm: { value: 67.5, tolerance: 0.001 },
        maxShearForceKN: { value: 45, tolerance: 0.001 },
        leverArmZMm: { value: 486, tolerance: 0.001 },
        requiredTensionSteelMm2: { value: 319.284802, tolerance: 0.01 },
      },
    },
  ],
  solve: (inputs) => {
    const maxBendingMomentKNm = (inputs.uniformLoadKNM * inputs.spanLengthM ** 2) / 8;
    const maxShearForceKN = (inputs.uniformLoadKNM * inputs.spanLengthM) / 2;
    const leverArmZMm = 0.9 * inputs.effectiveDepthMm;
    const momentNmm = maxBendingMomentKNm * 1e6;
    const requiredTensionSteelMm2 = momentNmm / (0.87 * inputs.steelYieldMPa * leverArmZMm);
    return {
      maxBendingMomentKNm,
      maxShearForceKN,
      leverArmZMm,
      requiredTensionSteelMm2,
    };
  },
};
