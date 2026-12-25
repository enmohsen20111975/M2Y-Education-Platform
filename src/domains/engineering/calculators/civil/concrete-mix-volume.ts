import type { CalculatorDefinition } from "../core/types";

/**
 * Concrete volume & materials estimator: wet volume → dry volume (standard
 * 1.54 factor) → cement/sand/aggregate split by mix ratio, cement bags
 * (50 kg, cement density 1440 kg/m³) and mixing water from the w/c ratio.
 * Canonical units: m, m³, ratio, %, litres.
 */

const DRY_VOLUME_FACTOR = 1.54;
const CEMENT_DENSITY_KG_M3 = 1440;
const CEMENT_BAG_KG = 50;

export const concreteMixVolume: CalculatorDefinition = {
  slug: "concrete-mix-volume",
  discipline: "civil",
  nameAr: "حجم الخرسانة ومواد الخلط",
  nameEn: "Concrete Mix Volume & Materials Estimator",
  descriptionAr:
    "حساب الحجم الجاف للخلطة واحتياج الأسمنت والرمل والسن ومياه الخلط من أبعاد العنصر ونسبة الخلط ونسبة الماء/الأسمنت ونسبة الهالك.",
  inputFields: [
    {
      key: "lengthM",
      labelAr: "الطول",
      labelEn: "Length",
      unit: "m",
      min: 0.1,
      max: 100,
      defaultValue: 5,
      step: 0.1,
    },
    {
      key: "widthM",
      labelAr: "العرض",
      labelEn: "Width",
      unit: "m",
      min: 0.1,
      max: 100,
      defaultValue: 4,
      step: 0.1,
    },
    {
      key: "thicknessM",
      labelAr: "السماكة",
      labelEn: "Thickness",
      unit: "m",
      min: 0.02,
      max: 5,
      defaultValue: 0.15,
      step: 0.01,
    },
    {
      key: "wastagePct",
      labelAr: "نسبة الهالك والتوسيع",
      labelEn: "Wastage allowance",
      unit: "%",
      min: 0,
      max: 30,
      defaultValue: 5,
      step: 1,
    },
    {
      key: "cementParts",
      labelAr: "نسبة الأسمنت (أجزاء)",
      labelEn: "Cement parts",
      unit: "parts",
      min: 1,
      max: 6,
      defaultValue: 1,
      step: 0.5,
    },
    {
      key: "sandParts",
      labelAr: "نسبة الرمل (أجزاء)",
      labelEn: "Sand parts",
      unit: "parts",
      min: 0.5,
      max: 8,
      defaultValue: 2,
      step: 0.5,
    },
    {
      key: "aggregateParts",
      labelAr: "نسبة السن/الخرسانة الخشنة (أجزاء)",
      labelEn: "Aggregate parts",
      unit: "parts",
      min: 0.5,
      max: 10,
      defaultValue: 4,
      step: 0.5,
    },
    {
      key: "waterCementRatio",
      labelAr: "نسبة الماء/الأسمنت",
      labelEn: "Water/cement ratio",
      unit: "ratio",
      min: 0.3,
      max: 0.8,
      defaultValue: 0.5,
      step: 0.01,
    },
  ],
  outputFields: [
    { key: "wetVolumeM3", labelAr: "الحجم الرطب للعنصر", labelEn: "Wet volume", unit: "m³" },
    { key: "dryVolumeM3", labelAr: "الحجم الجاف للخلطة", labelEn: "Dry volume", unit: "m³" },
    { key: "cementVolumeM3", labelAr: "حجم الأسمنت", labelEn: "Cement volume", unit: "m³" },
    { key: "cementBags50Kg", labelAr: "عدد أكياس الأسمنت 50 كجم", labelEn: "Cement bags (50 kg)", unit: "bags" },
    { key: "sandVolumeM3", labelAr: "حجم الرمل", labelEn: "Sand volume", unit: "m³" },
    { key: "aggregateVolumeM3", labelAr: "حجم السن", labelEn: "Aggregate volume", unit: "m³" },
    { key: "waterLitres", labelAr: "مياه الخلط", labelEn: "Mixing water", unit: "L" },
  ],
  equations: [
    {
      id: "wet-volume",
      latex: "V_{wet} = L \\times W \\times t",
      descriptionAr: "الحجم الهندسي للعنصر.",
    },
    {
      id: "dry-volume",
      latex: "V_{dry} = V_{wet}\\times 1.54\\left(1 + \\frac{w}{100}\\right)",
      descriptionAr: "معامل التحويل الجاف القياسي 1.54 مع نسبة الهالك.",
    },
    {
      id: "material-split",
      latex: "V_i = V_{dry}\\,\\frac{p_i}{\\sum p}",
      descriptionAr: "توزيع المواد حسب نسب الخلط.",
    },
  ],
  referenceExamples: [
    {
      titleAr: "بلاطة 5×4×0.15 م بنسبة 1:2:4 وهالك 5% و م/أ = 0.5",
      source: "مثال مقاس: رطب 3 م³ وجاف 4.851 م³ وأسمنت ≈ 20 كيس",
      inputs: {
        lengthM: 5,
        widthM: 4,
        thicknessM: 0.15,
        wastagePct: 5,
        cementParts: 1,
        sandParts: 2,
        aggregateParts: 4,
        waterCementRatio: 0.5,
      },
      expectedOutputs: {
        wetVolumeM3: { value: 3, tolerance: 0.0001 },
        dryVolumeM3: { value: 4.851, tolerance: 0.001 },
        cementVolumeM3: { value: 0.693, tolerance: 0.001 },
        cementBags50Kg: { value: 19.9584, tolerance: 0.01 },
        sandVolumeM3: { value: 1.386, tolerance: 0.001 },
        aggregateVolumeM3: { value: 2.772, tolerance: 0.001 },
        waterLitres: { value: 346.5, tolerance: 0.01 },
      },
    },
    {
      titleAr: "قاعدة 3×2.5×0.12 م بنسبة 1:1.5:3 وهالك 8% و م/أ = 0.55",
      source: "مثال مقاس: رطب 0.9 م³ وجاف 1.497 م³ وأسمنت ≈ 7.84 كيس",
      inputs: {
        lengthM: 3,
        widthM: 2.5,
        thicknessM: 0.12,
        wastagePct: 8,
        cementParts: 1,
        sandParts: 1.5,
        aggregateParts: 3,
        waterCementRatio: 0.55,
      },
      expectedOutputs: {
        wetVolumeM3: { value: 0.9, tolerance: 0.0001 },
        dryVolumeM3: { value: 1.49688, tolerance: 0.001 },
        cementVolumeM3: { value: 0.27216, tolerance: 0.001 },
        cementBags50Kg: { value: 7.838208, tolerance: 0.01 },
        sandVolumeM3: { value: 0.40824, tolerance: 0.001 },
        aggregateVolumeM3: { value: 0.81648, tolerance: 0.001 },
        waterLitres: { value: 149.688, tolerance: 0.01 },
      },
    },
  ],
  solve: (inputs) => {
    const wetVolumeM3 = inputs.lengthM * inputs.widthM * inputs.thicknessM;
    const dryVolumeM3 =
      wetVolumeM3 * DRY_VOLUME_FACTOR * (1 + inputs.wastagePct / 100);
    const totalParts = inputs.cementParts + inputs.sandParts + inputs.aggregateParts;
    if (totalParts <= 0) {
      throw new Error("مجموع نسب الخلط يجب أن يكون موجباً.");
    }
    const cementVolumeM3 = (dryVolumeM3 * inputs.cementParts) / totalParts;
    const cementKg = cementVolumeM3 * CEMENT_DENSITY_KG_M3;
    return {
      wetVolumeM3,
      dryVolumeM3,
      cementVolumeM3,
      cementBags50Kg: cementKg / CEMENT_BAG_KG,
      sandVolumeM3: (dryVolumeM3 * inputs.sandParts) / totalParts,
      aggregateVolumeM3: (dryVolumeM3 * inputs.aggregateParts) / totalParts,
      waterLitres: cementVolumeM3 * inputs.waterCementRatio * 1000,
    };
  },
};
