import type { CalculatorDefinition } from "../core/types";

/**
 * Duct sizing: required cross-section for a target velocity, the equivalent
 * round diameter, and the actual velocity / ASHRAE equivalent diameter of an
 * existing rectangular duct. Canonical units: m³/h, m/s, mm, m².
 */

export const ductSizing: CalculatorDefinition = {
  slug: "duct-sizing",
  discipline: "hvac",
  nameAr: "مقاسات الدكت (السرعة والقطر المكافئ)",
  nameEn: "Duct Sizing (Velocity & Equivalent Diameter)",
  descriptionAr:
    "حساب المقطع المطلوب للدكت من معدل الهواء والسرعة المستهدفة والقطر الدائري المكافئ، مع التحقق من السرعة الفعلية والقطر المكافئ لدكت مستطيل موجود وفق معادلة ASHRAE.",
  inputFields: [
    {
      key: "airflowM3h",
      labelAr: "معدل تدفق الهواء",
      labelEn: "Airflow",
      unit: "m³/h",
      min: 10,
      max: 100000,
      defaultValue: 2000,
      step: 50,
    },
    {
      key: "targetVelocityMs",
      labelAr: "السرعة المستهدفة",
      labelEn: "Target velocity",
      unit: "m/s",
      min: 1,
      max: 20,
      defaultValue: 6,
      step: 0.5,
      descriptionAr: "المجانات المعتادة: مخارج 3–5، مجاري رئيسية 5–8 م/ث.",
    },
    {
      key: "existingWidthMm",
      labelAr: "عرض الدكت الموجود (للتحقق)",
      labelEn: "Existing duct width",
      unit: "mm",
      min: 50,
      max: 2000,
      defaultValue: 500,
      step: 10,
    },
    {
      key: "existingHeightMm",
      labelAr: "ارتفاع الدكت الموجود (للتحقق)",
      labelEn: "Existing duct height",
      unit: "mm",
      min: 50,
      max: 2000,
      defaultValue: 400,
      step: 10,
    },
  ],
  outputFields: [
    { key: "requiredAreaM2", labelAr: "المقطع المطلوب", labelEn: "Required area", unit: "m²" },
    { key: "equivalentRoundDiameterMm", labelAr: "القطر الدائري المكافئ للمقطع المطلوب", labelEn: "Equivalent round diameter", unit: "mm" },
    { key: "existingAreaM2", labelAr: "مقطع الدكت الموجود", labelEn: "Existing duct area", unit: "m²" },
    { key: "existingVelocityMs", labelAr: "السرعة الفعلية في الدكت الموجود", labelEn: "Actual velocity in existing duct", unit: "m/s" },
    { key: "rectangularEquivalentDiameterMm", labelAr: "القطر المكافئ للدكت المستطيل", labelEn: "Rectangular equivalent diameter", unit: "mm" },
  ],
  equations: [
    {
      id: "required-area",
      latex: "A_{req} = \\frac{Q}{3600\\, v}",
      descriptionAr: "المقطع المطلوب من معدل الهواء والسرعة.",
    },
    {
      id: "round-diameter",
      latex: "D = \\sqrt{\\frac{4 A_{req}}{\\pi}}",
      descriptionAr: "القطر الدائري المكافئ للمقطع المطلوب.",
    },
    {
      id: "ashrae-equivalent",
      latex: "D_e = 1.30\\,\\frac{(a\\,b)^{0.625}}{(a+b)^{0.25}}",
      descriptionAr: "القطر المكافئ للدكت المستطيل (ASHRAE Handbook — Fundamentals).",
    },
  ],
  referenceExamples: [
    {
      titleAr: "تدفق 2000 م³/ه عند سرعة 6 م/د وتحقق لدكت 500×400",
      source: "مثال مقاس: A_req = 0.0926 م² و D ≈ 343.4 مم والسرعة الفعلية ≈ 2.78 م/د",
      inputs: { airflowM3h: 2000, targetVelocityMs: 6, existingWidthMm: 500, existingHeightMm: 400 },
      expectedOutputs: {
        requiredAreaM2: { value: 0.092593, tolerance: 0.000001 },
        equivalentRoundDiameterMm: { value: 343.354846, tolerance: 0.001 },
        existingAreaM2: { value: 0.2, tolerance: 0.000001 },
        existingVelocityMs: { value: 2.777778, tolerance: 0.001 },
        rectangularEquivalentDiameterMm: { value: 488.119853, tolerance: 0.001 },
      },
    },
    {
      titleAr: "تدفق 5000 م³/ه عند سرعة 8 م/د وتحقق لدكت 600×350",
      source: "مثال مقاس: A_req = 0.1736 م² و D ≈ 470.2 مم و De ≈ 496.5 مم",
      inputs: { airflowM3h: 5000, targetVelocityMs: 8, existingWidthMm: 600, existingHeightMm: 350 },
      expectedOutputs: {
        requiredAreaM2: { value: 0.173611, tolerance: 0.000001 },
        equivalentRoundDiameterMm: { value: 470.157986, tolerance: 0.001 },
        existingAreaM2: { value: 0.21, tolerance: 0.000001 },
        existingVelocityMs: { value: 6.613757, tolerance: 0.001 },
        rectangularEquivalentDiameterMm: { value: 496.47743, tolerance: 0.001 },
      },
    },
  ],
  solve: (inputs) => {
    if (inputs.airflowM3h <= 0 || inputs.targetVelocityMs <= 0) {
      throw new Error("معدل الهواء والسرعة يجب أن تكون موجبة.");
    }
    const requiredAreaM2 = inputs.airflowM3h / 3600 / inputs.targetVelocityMs;
    const equivalentRoundDiameterMm = Math.sqrt((4 * requiredAreaM2) / Math.PI) * 1000;
    const existingAreaM2 = (inputs.existingWidthMm / 1000) * (inputs.existingHeightMm / 1000);
    const existingVelocityMs = inputs.airflowM3h / 3600 / existingAreaM2;
    const rectangularEquivalentDiameterMm =
      (1.3 * Math.pow(inputs.existingWidthMm * inputs.existingHeightMm, 0.625)) /
      Math.pow(inputs.existingWidthMm + inputs.existingHeightMm, 0.25);
    return {
      requiredAreaM2,
      equivalentRoundDiameterMm,
      existingAreaM2,
      existingVelocityMs,
      rectangularEquivalentDiameterMm,
    };
  },
};
