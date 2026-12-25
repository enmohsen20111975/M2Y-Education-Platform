import type { CalculatorDefinition } from "../core/types";

/**
 * OEE (Overall Equipment Effectiveness) calculator per the classical TPM
 * model: OEE = Availability × Performance × Quality, with the world-class
 * benchmark classification (OEE ≥ 85%).
 */

const WORLD_CLASS_OEE_PERCENT = 85;

export const oeeCalculator: CalculatorDefinition = {
  slug: "oee-calculator",
  discipline: "reliability",
  nameAr: "الكفاءة الكلية للمعدات OEE",
  nameEn: "OEE Calculator",
  descriptionAr:
    "حساب التوافر والأداء والجودة ثم الكفاءة الكلية للمعدات OEE مع تصنيف مقارنة بالمعيار العالمي (85%).",
  inputFields: [
    {
      key: "plannedTimeMin",
      labelAr: "زمن التخطيط للإنتاج",
      labelEn: "Planned production time",
      unit: "min",
      min: 1,
      max: 10080,
      defaultValue: 480,
      step: 10,
    },
    {
      key: "downtimeMin",
      labelAr: "زمن التوقف",
      labelEn: "Downtime",
      unit: "min",
      min: 0,
      max: 10080,
      defaultValue: 47,
      step: 1,
    },
    {
      key: "idealCycleTimeSec",
      labelAr: "الزمن الدوري المثالي للقطعة",
      labelEn: "Ideal cycle time",
      unit: "s/piece",
      min: 0.1,
      max: 3600,
      defaultValue: 60,
      step: 0.1,
    },
    {
      key: "totalCount",
      labelAr: "إجمالي القطع المنتجة",
      labelEn: "Total count",
      unit: "piece",
      min: 1,
      max: 1000000,
      defaultValue: 400,
      step: 1,
    },
    {
      key: "goodCount",
      labelAr: "القطع المطابقة (الجيدة)",
      labelEn: "Good count",
      unit: "piece",
      min: 0,
      max: 1000000,
      defaultValue: 384,
      step: 1,
    },
  ],
  outputFields: [
    { key: "availabilityPct", labelAr: "التوافر A", labelEn: "Availability", unit: "%" },
    { key: "performancePct", labelAr: "الأداء P", labelEn: "Performance", unit: "%" },
    { key: "qualityPct", labelAr: "الجودة Q", labelEn: "Quality", unit: "%" },
    { key: "oeePct", labelAr: "الكفاءة الكلية OEE", labelEn: "OEE", unit: "%" },
    {
      key: "worldClass",
      labelAr: "مستوى عالمي (1 إذا OEE ≥ 85%)",
      labelEn: "World-class (1 if OEE ≥ 85%)",
      unit: "-",
    },
  ],
  equations: [
    { id: "availability", latex: "A = \\dfrac{t_{plan} - t_{down}}{t_{plan}}", descriptionAr: "نسبة الزمن المتاح فعلياً." },
    {
      id: "performance",
      latex: "P = \\dfrac{t_{cycle}\\times N_{total}}{t_{run}}",
      descriptionAr: "الأداء مقارنة بالزمن الدوري المثالي.",
    },
    { id: "quality", latex: "Q = \\dfrac{N_{good}}{N_{total}}", descriptionAr: "نسبة القطع المطابقة." },
    { id: "oee", latex: "OEE = A \\times P \\times Q", descriptionAr: "الكفاءة الكلية للمعدات." },
  ],
  referenceExamples: [
    {
      titleAr: "وردية 480 دقيقة — توقف 47 دقيقة، 400 قطعة بمثالي 60 ث، 384 مطابقة",
      source: "مثال Nakajima الكلاسيكي المقاس: OEE = (433/480)×(400/433)×0.96 = 80.0% بالضبط",
      inputs: { plannedTimeMin: 480, downtimeMin: 47, idealCycleTimeSec: 60, totalCount: 400, goodCount: 384 },
      expectedOutputs: {
        availabilityPct: { value: 90.208333, tolerance: 0.001 },
        performancePct: { value: 92.378753, tolerance: 0.001 },
        qualityPct: { value: 96, tolerance: 0.001 },
        oeePct: { value: 80, tolerance: 0.001 },
        worldClass: { value: 0, tolerance: 0 },
      },
    },
    {
      titleAr: "وردية 480 دقيقة — توقف 90 دقيقة، مثالي 45 ث، 500 قطعة، 480 مطابقة",
      source: "مثال مقاس: A×P = 45×500/(480×60) = 0.78125 بالضبط؛ OEE = 75.0%",
      inputs: { plannedTimeMin: 480, downtimeMin: 90, idealCycleTimeSec: 45, totalCount: 500, goodCount: 480 },
      expectedOutputs: {
        availabilityPct: { value: 81.25, tolerance: 0.001 },
        performancePct: { value: 96.153846, tolerance: 0.001 },
        qualityPct: { value: 96, tolerance: 0.001 },
        oeePct: { value: 75, tolerance: 0.001 },
        worldClass: { value: 0, tolerance: 0 },
      },
    },
  ],
  solve: (inputs) => {
    if (inputs.downtimeMin > inputs.plannedTimeMin) {
      throw new Error("زمن التوقف لا يمكن أن يتجاوز زمن التخطيط.");
    }
    if (inputs.goodCount > inputs.totalCount) {
      throw new Error("عدد القطع الجيدة لا يمكن أن يتجاوز الإجمالي.");
    }
    const runTimeMin = inputs.plannedTimeMin - inputs.downtimeMin;
    const availability = runTimeMin / inputs.plannedTimeMin;
    const runTimeSec = runTimeMin * 60;
    const performance = (inputs.idealCycleTimeSec * inputs.totalCount) / runTimeSec;
    const quality = inputs.goodCount / inputs.totalCount;
    const oee = availability * performance * quality;
    const oeePct = oee * 100;
    return {
      availabilityPct: availability * 100,
      performancePct: performance * 100,
      qualityPct: quality * 100,
      oeePct,
      worldClass: oeePct >= WORLD_CLASS_OEE_PERCENT ? 1 : 0,
    };
  },
};
