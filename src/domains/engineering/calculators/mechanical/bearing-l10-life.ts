import type { CalculatorDefinition } from "../core/types";

/**
 * Rolling-bearing basic rating life L10 (ISO 281): L10 = (C/P)^k in millions
 * of revolutions, with k = 3 for ball bearings and k = 10/3 for roller
 * bearings, converted to operating hours at a given speed.
 * Canonical units: kN, rpm, million revolutions, hours.
 */

const ROLLER_EXPONENT = 10 / 3;
/** bearingTypeCode: 1 = كروي (ball, k = 3) — 2 = أسطواني (roller, k = 10/3). */
const BALL_TYPE_CODE = 1;
const ROLLER_TYPE_CODE = 2;

function lifeExponent(bearingTypeCode: number): number {
  if (bearingTypeCode === BALL_TYPE_CODE) return 3;
  if (bearingTypeCode === ROLLER_TYPE_CODE) return ROLLER_EXPONENT;
  throw new Error("رمز نوع المحمل غير معروف: استخدم 1 للكروي أو 2 للأسطواني.");
}

export const bearingL10Life: CalculatorDefinition = {
  slug: "bearing-l10-life",
  discipline: "mechanical",
  nameAr: "عمر المحمل L10",
  nameEn: "Bearing L10 Life",
  descriptionAr:
    "حساب العمر الأساسي المقنن L10 للمحمل بالمليون دورة وبالساعات التشغيلية وفق ISO 281 من الحمل الديناميكي المقنن والحمل المكافئ ونوع المحمل وسرعة التشغيل.",
  inputFields: [
    {
      key: "dynamicLoadRatingKN",
      labelAr: "الحمل الديناميكي المقنن C",
      labelEn: "Dynamic load rating C",
      unit: "kN",
      min: 0.1,
      max: 2000,
      defaultValue: 25,
      step: 0.1,
    },
    {
      key: "equivalentLoadKN",
      labelAr: "الحمل المكافئ P",
      labelEn: "Equivalent dynamic load P",
      unit: "kN",
      min: 0.01,
      max: 2000,
      defaultValue: 5,
      step: 0.1,
    },
    {
      key: "bearingTypeCode",
      labelAr: "نوع المحمل (1=كروي، 2=أسطواني)",
      labelEn: "Bearing type (1=ball, 2=roller)",
      unit: "code",
      min: 1,
      max: 2,
      defaultValue: 1,
      step: 1,
      descriptionAr: "الكروي: الأس = 3، الأسطواني: الأس = 10/3.",
    },
    {
      key: "operatingSpeedRpm",
      labelAr: "سرعة التشغيل",
      labelEn: "Operating speed",
      unit: "rpm",
      min: 1,
      max: 20000,
      defaultValue: 1500,
      step: 10,
    },
  ],
  outputFields: [
    { key: "l10MillionRevolutions", labelAr: "العمر L10", labelEn: "L10 rating life", unit: "Mrev" },
    { key: "lifeExponentK", labelAr: "أس عمر الحياة k", labelEn: "Life exponent k", unit: "ratio" },
    { key: "l10Hours", labelAr: "العمر بالساعات", labelEn: "L10 in hours", unit: "h" },
  ],
  equations: [
    {
      id: "l10-revolutions",
      latex: "L_{10} = \\left(\\frac{C}{P}\\right)^{k}",
      descriptionAr: "العمر الأساسي بالمليون دورة (ISO 281).",
    },
    {
      id: "l10-hours",
      latex: "L_{10h} = \\frac{L_{10}\\times 10^{6}}{60\\, n}",
      descriptionAr: "تحويل العمر إلى ساعات عند سرعة تشغيل ثابتة.",
    },
  ],
  referenceExamples: [
    {
      titleAr: "محمل كروي C = 25 kN و P = 5 kN عند 1500 د/د",
      source: "مثال مقاس: L10 = 5³ = 125 مليون دورة = 1388.9 ساعة",
      inputs: { dynamicLoadRatingKN: 25, equivalentLoadKN: 5, bearingTypeCode: 1, operatingSpeedRpm: 1500 },
      expectedOutputs: {
        l10MillionRevolutions: { value: 125, tolerance: 0.001 },
        lifeExponentK: { value: 3, tolerance: 0.0001 },
        l10Hours: { value: 1388.888889, tolerance: 0.001 },
      },
    },
    {
      titleAr: "محمل أسطواني C = 62 kN و P = 8 kN عند 1200 د/د",
      source: "مثال مقاس: L10 = (62/8)^(10/3) ≈ 921.2 مليون دورة",
      inputs: { dynamicLoadRatingKN: 62, equivalentLoadKN: 8, bearingTypeCode: 2, operatingSpeedRpm: 1200 },
      expectedOutputs: {
        l10MillionRevolutions: { value: 921.168351, tolerance: 0.001 },
        lifeExponentK: { value: 3.333333, tolerance: 0.0001 },
        l10Hours: { value: 12794.004877, tolerance: 0.01 },
      },
    },
  ],
  solve: (inputs) => {
    const exponent = lifeExponent(inputs.bearingTypeCode);
    const l10MillionRevolutions = Math.pow(
      inputs.dynamicLoadRatingKN / inputs.equivalentLoadKN,
      exponent,
    );
    const l10Hours = (l10MillionRevolutions * 1e6) / (60 * inputs.operatingSpeedRpm);
    return { l10MillionRevolutions, lifeExponentK: exponent, l10Hours };
  },
};
