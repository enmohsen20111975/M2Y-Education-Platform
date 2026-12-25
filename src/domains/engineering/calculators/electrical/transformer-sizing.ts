import type { CalculatorDefinition } from "../core/types";

/**
 * Transformer sizing: converts the load active power into the required
 * apparent power (kVA), applies a growth margin, then selects the smallest
 * standard distribution rating that covers it (IEC 60076 common ratings).
 * Canonical units: kW, kVA, V, A.
 */

const SQRT3 = Math.sqrt(3);

const STANDARD_KVA_RATINGS = [
  25, 50, 100, 160, 250, 400, 630, 800, 1000, 1250, 1600, 2000, 2500,
] as const;

function smallestStandardRating(requiredKVA: number): number {
  for (const rating of STANDARD_KVA_RATINGS) {
    if (requiredKVA <= rating) return rating;
  }
  return STANDARD_KVA_RATINGS[STANDARD_KVA_RATINGS.length - 1];
}

export const transformerSizing: CalculatorDefinition = {
  slug: "transformer-sizing",
  discipline: "electrical",
  nameAr: "انتقاء محول (kVA)",
  nameEn: "Transformer Sizing (kVA)",
  descriptionAr:
    "حساب القدرة الظاهرية المطلوبة للمحول من قدرة الحمل الفعالة ومعامل القدرة مع هامش نمو الأحمال، ثم انتقاء أقرب قدرة قياسية من جدول IEC وحساب تيار الخط.",
  inputFields: [
    {
      key: "loadPowerKW",
      labelAr: "قدرة الحمل الفعالة",
      labelEn: "Load active power",
      unit: "kW",
      min: 1,
      max: 5000,
      defaultValue: 120,
      step: 1,
    },
    {
      key: "powerFactor",
      labelAr: "معامل القدرة cos φ",
      labelEn: "Power factor",
      unit: "ratio",
      min: 0.1,
      max: 1,
      defaultValue: 0.85,
      step: 0.01,
    },
    {
      key: "growthMarginPct",
      labelAr: "هامش النمو المستقبلي",
      labelEn: "Growth margin",
      unit: "%",
      min: 0,
      max: 100,
      defaultValue: 25,
      step: 1,
      descriptionAr: "نسبة مئوية للتوسع المستقبلي في الأحمال.",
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
    { key: "loadKVA", labelAr: "قدرة الحمل الظاهرية", labelEn: "Load apparent power", unit: "kVA" },
    { key: "requiredKVA", labelAr: "القدرة المطلوبة بعد الهامش", labelEn: "Required kVA with margin", unit: "kVA" },
    { key: "recommendedKVA", labelAr: "أقرب قدرة قياسية", labelEn: "Recommended standard kVA", unit: "kVA" },
    { key: "lineCurrentA", labelAr: "تيار الخط عند الانتقاء", labelEn: "Line current at rating", unit: "A" },
  ],
  equations: [
    {
      id: "load-kva",
      latex: "S_{load} = \\frac{P}{\\cos\\varphi}",
      descriptionAr: "القدرة الظاهرية للحمل.",
    },
    {
      id: "required-kva",
      latex: "S_{req} = S_{load}\\left(1 + \\frac{m}{100}\\right)",
      descriptionAr: "القدرة المطلوبة بعد إضافة هامش النمو.",
    },
    {
      id: "line-current",
      latex: "I_L = \\frac{S_{req}\\times 1000}{\\sqrt{3}\\, V_L}",
      descriptionAr: "تيار الخط المقنن للقدرة المنتقاة.",
    },
  ],
  referenceExamples: [
    {
      titleAr: "أحمال لوحة 120 كيلوواط بمعامل قدرة 0.85 وهامش 25%",
      source: "مثال مقاس: S = 120/0.85 = 141.18 kVA وبعد الهامش 176.47 kVA → انتقاء 250 kVA وتيار مقنن 360.84 أ",
      inputs: { loadPowerKW: 120, powerFactor: 0.85, growthMarginPct: 25, lineVoltage: 400 },
      expectedOutputs: {
        loadKVA: { value: 141.176471, tolerance: 0.001 },
        requiredKVA: { value: 176.470588, tolerance: 0.001 },
        recommendedKVA: { value: 250, tolerance: 0 },
        lineCurrentA: { value: 360.843918, tolerance: 0.001 },
      },
    },
    {
      titleAr: "ورشة 45 كيلوواط بمعامل قدرة 0.92 وهامش 15%",
      source: "مثال مقاس: S = 45/0.92 = 48.91 kVA وبعد الهامش 56.25 kVA → انتقاء 100 kVA وتيار مقنن 151.93 أ",
      inputs: { loadPowerKW: 45, powerFactor: 0.92, growthMarginPct: 15, lineVoltage: 380 },
      expectedOutputs: {
        loadKVA: { value: 48.913043, tolerance: 0.001 },
        requiredKVA: { value: 56.25, tolerance: 0.001 },
        recommendedKVA: { value: 100, tolerance: 0 },
        lineCurrentA: { value: 151.934281, tolerance: 0.001 },
      },
    },
  ],
  solve: (inputs) => {
    const loadKVA = inputs.loadPowerKW / inputs.powerFactor;
    const requiredKVA = loadKVA * (1 + inputs.growthMarginPct / 100);
    const recommendedKVA = smallestStandardRating(requiredKVA);
    const lineCurrentA = (recommendedKVA * 1000) / (SQRT3 * inputs.lineVoltage);
    return { loadKVA, requiredKVA, recommendedKVA, lineCurrentA };
  },
};
