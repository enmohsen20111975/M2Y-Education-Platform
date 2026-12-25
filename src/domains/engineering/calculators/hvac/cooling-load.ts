import type { CalculatorDefinition } from "../core/types";

/**
 * Simplified cooling-load estimator (component method, ASHRAE-style rules of
 * thumb): envelope conduction (U·A·ΔT), solar gain through glazing, people
 * (175 W each, sensible + latent), equipment and lighting, converted to
 * BTU/h and tons of refrigeration with a standard unit recommendation.
 * Canonical units: m², W/m²·K, °C, W, BTU/h, TR.
 */

const BTU_PER_WATT = 3.41214;
const BTU_PER_TR = 12000;
const LOAD_PER_PERSON_W = 175;
const STANDARD_TR_SIZES = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 15, 20] as const;

function smallestStandardTR(requiredTR: number): number {
  for (const size of STANDARD_TR_SIZES) {
    if (requiredTR <= size) return size;
  }
  return STANDARD_TR_SIZES[STANDARD_TR_SIZES.length - 1];
}

export const coolingLoad: CalculatorDefinition = {
  slug: "cooling-load",
  discipline: "hvac",
  nameAr: "حساب أحمال التبريد (BTU/TR)",
  nameEn: "Cooling Load Estimator (BTU/TR)",
  descriptionAr:
    "تقدير حمل التبريد الكلي للغرفة من أقسام النفاذية للجدران والسقف والكسب الشمسي للنوافذ والأحمال الحرارية للأشخاص والأجهزة والإنارة، مع التحويل إلى BTU/h وطن تبريد وانتقاء وحدة قياسية.",
  inputFields: [
    {
      key: "wallAreaM2",
      labelAr: "مساحة الجدران الخارجية",
      labelEn: "External wall area",
      unit: "m²",
      min: 0,
      max: 1000,
      defaultValue: 60,
      step: 1,
    },
    {
      key: "roofAreaM2",
      labelAr: "مساحة السقف المكشوف",
      labelEn: "Exposed roof area",
      unit: "m²",
      min: 0,
      max: 2000,
      defaultValue: 30,
      step: 1,
    },
    {
      key: "windowAreaM2",
      labelAr: "مساحة النوافذ",
      labelEn: "Window area",
      unit: "m²",
      min: 0,
      max: 200,
      defaultValue: 4,
      step: 0.5,
    },
    {
      key: "wallUValueWm2K",
      labelAr: "معامل النفاذية للجدار U",
      labelEn: "Wall U-value",
      unit: "W/m²·K",
      min: 0.1,
      max: 5,
      defaultValue: 0.6,
      step: 0.1,
    },
    {
      key: "roofUValueWm2K",
      labelAr: "معامل النفاذية للسقف U",
      labelEn: "Roof U-value",
      unit: "W/m²·K",
      min: 0.1,
      max: 5,
      defaultValue: 0.8,
      step: 0.1,
    },
    {
      key: "designTempDiffC",
      labelAr: "فرق درجات التصميم (داخل/خارج)",
      labelEn: "Design temperature difference",
      unit: "°C",
      min: 3,
      max: 30,
      defaultValue: 10,
      step: 1,
    },
    {
      key: "windowSolarFactorWm2",
      labelAr: "الكسب الشمسي للزجاج",
      labelEn: "Window solar factor",
      unit: "W/m²",
      min: 0,
      max: 800,
      defaultValue: 300,
      step: 10,
    },
    {
      key: "occupantsCount",
      labelAr: "عدد الأشخاص",
      labelEn: "Occupants",
      unit: "person",
      min: 0,
      max: 200,
      defaultValue: 4,
      step: 1,
    },
    {
      key: "equipmentPowerW",
      labelAr: "قدرة الأجهزة",
      labelEn: "Equipment power",
      unit: "W",
      min: 0,
      max: 20000,
      defaultValue: 800,
      step: 50,
    },
    {
      key: "lightingPowerW",
      labelAr: "قدرة الإنارة",
      labelEn: "Lighting power",
      unit: "W",
      min: 0,
      max: 5000,
      defaultValue: 200,
      step: 50,
    },
  ],
  outputFields: [
    { key: "envelopeLoadW", labelAr: "حمل النفاذية (جدران + سقف)", labelEn: "Envelope load", unit: "W" },
    { key: "solarLoadW", labelAr: "الكسب الشمسي", labelEn: "Solar load", unit: "W" },
    { key: "occupantsLoadW", labelAr: "حمل الأشخاص", labelEn: "Occupants load", unit: "W" },
    { key: "totalLoadW", labelAr: "حمل التبريد الكلي", labelEn: "Total cooling load", unit: "W" },
    { key: "totalLoadBTUh", labelAr: "حمل التبريد الكلي", labelEn: "Total cooling load", unit: "BTU/h" },
    { key: "requiredTR", labelAr: "الطن التبريدي المطلوب", labelEn: "Required capacity", unit: "TR" },
    { key: "recommendedStandardTR", labelAr: "الوحدة القياسية المقترحة", labelEn: "Recommended standard unit", unit: "TR" },
  ],
  equations: [
    {
      id: "envelope-conduction",
      latex: "Q_{env} = U_{wall}A_{wall}\\Delta T + U_{roof}A_{roof}\\Delta T",
      descriptionAr: "النفاذية الحرارية للجدران والسقف.",
    },
    {
      id: "internal-and-solar",
      latex: "Q_{solar} = A_{win} f_{solar},\\quad Q_{people} = n\\times 175\\,\\text{W}",
      descriptionAr: "الكسب الشمسي والأحمال الحرارية للأشخاص (محسوس + كامن).",
    },
    {
      id: "total-and-tr",
      latex: "Q_{total}\\,[\\text{BTU/h}] = Q_{total}\\,[\\text{W}]\\times 3.41214,\\quad 1\\,\\text{TR} = 12000\\,\\text{BTU/h}",
      descriptionAr: "التحويل إلى طن تبريد.",
    },
  ],
  referenceExamples: [
    {
      titleAr: "مكتب: جدران 60 م² وسقف 30 م² ونوافذ 4 م² و4 أشخاص",
      source: "مثال مقاس: Q_total = 3500 W ≈ 11942 BTU/h ≈ 0.995 TR → وحدة 1 TR",
      inputs: {
        wallAreaM2: 60,
        roofAreaM2: 30,
        windowAreaM2: 4,
        wallUValueWm2K: 0.6,
        roofUValueWm2K: 0.8,
        designTempDiffC: 10,
        windowSolarFactorWm2: 300,
        occupantsCount: 4,
        equipmentPowerW: 800,
        lightingPowerW: 200,
      },
      expectedOutputs: {
        envelopeLoadW: { value: 600, tolerance: 0.001 },
        solarLoadW: { value: 1200, tolerance: 0.001 },
        occupantsLoadW: { value: 700, tolerance: 0.001 },
        totalLoadW: { value: 3500, tolerance: 0.001 },
        totalLoadBTUh: { value: 11942.49, tolerance: 0.01 },
        requiredTR: { value: 0.995208, tolerance: 0.001 },
        recommendedStandardTR: { value: 1, tolerance: 0 },
      },
    },
    {
      titleAr: "قاعة: جدران 40 م² وسقف 20 م² ونوافذ 10 م² و8 أشخاص",
      source: "مثال مقاس: Q_total = 7324 W ≈ 24991 BTU/h ≈ 2.083 TR → وحدة 2.5 TR",
      inputs: {
        wallAreaM2: 40,
        roofAreaM2: 20,
        windowAreaM2: 10,
        wallUValueWm2K: 0.8,
        roofUValueWm2K: 1,
        designTempDiffC: 12,
        windowSolarFactorWm2: 350,
        occupantsCount: 8,
        equipmentPowerW: 1500,
        lightingPowerW: 300,
      },
      expectedOutputs: {
        envelopeLoadW: { value: 624, tolerance: 0.001 },
        solarLoadW: { value: 3500, tolerance: 0.001 },
        occupantsLoadW: { value: 1400, tolerance: 0.001 },
        totalLoadW: { value: 7324, tolerance: 0.001 },
        totalLoadBTUh: { value: 24990.51336, tolerance: 0.01 },
        requiredTR: { value: 2.082543, tolerance: 0.001 },
        recommendedStandardTR: { value: 2.5, tolerance: 0 },
      },
    },
  ],
  solve: (inputs) => {
    const wallLoadW = inputs.wallAreaM2 * inputs.wallUValueWm2K * inputs.designTempDiffC;
    const roofLoadW = inputs.roofAreaM2 * inputs.roofUValueWm2K * inputs.designTempDiffC;
    const envelopeLoadW = wallLoadW + roofLoadW;
    const solarLoadW = inputs.windowAreaM2 * inputs.windowSolarFactorWm2;
    const occupantsLoadW = inputs.occupantsCount * LOAD_PER_PERSON_W;
    const totalLoadW = envelopeLoadW + solarLoadW + occupantsLoadW + inputs.equipmentPowerW + inputs.lightingPowerW;
    const totalLoadBTUh = totalLoadW * BTU_PER_WATT;
    const requiredTR = totalLoadBTUh / BTU_PER_TR;
    return {
      envelopeLoadW,
      solarLoadW,
      occupantsLoadW,
      totalLoadW,
      totalLoadBTUh,
      requiredTR,
      recommendedStandardTR: smallestStandardTR(requiredTR),
    };
  },
};
