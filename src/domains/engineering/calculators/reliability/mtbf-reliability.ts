import type { CalculatorDefinition } from "../core/types";

/**
 * Reliability calculator for repairable systems under the exponential
 * (constant-failure-rate) model: MTBF, failure rate λ, mission reliability
 * R(t) = e^(-λt) and inherent availability A = MTBF / (MTBF + MTTR).
 */

export const mtbfReliability: CalculatorDefinition = {
  slug: "mtbf-reliability",
  discipline: "reliability",
  nameAr: "الموثوقية MTBF ومعدل الفشل",
  nameEn: "MTBF & Reliability",
  descriptionAr:
    "حساب المتوسط بين الأعطال MTBF ومعدل الفشل λ وموثوقية المهمة R(t) = e^(-λt) والتوافر المتأصل A = MTBF/(MTBF+MTTR).",
  inputFields: [
    {
      key: "operatingHours",
      labelAr: "إجمالي زمن التشغيل",
      labelEn: "Total operating time",
      unit: "h",
      min: 1,
      max: 1000000,
      defaultValue: 5000,
      step: 100,
    },
    {
      key: "failures",
      labelAr: "عدد الأعطال",
      labelEn: "Number of failures",
      unit: "count",
      min: 1,
      max: 100000,
      defaultValue: 10,
      step: 1,
    },
    {
      key: "mttrHours",
      labelAr: "متوسط زمن الإصلاح MTTR",
      labelEn: "Mean time to repair",
      unit: "h",
      min: 0.01,
      max: 1000,
      defaultValue: 2,
      step: 0.1,
    },
    {
      key: "missionHours",
      labelAr: "زمن المهمة t لحساب R(t)",
      labelEn: "Mission time t",
      unit: "h",
      min: 0.01,
      max: 1000000,
      defaultValue: 50,
      step: 1,
    },
  ],
  outputFields: [
    { key: "mtbfHours", labelAr: "المتوسط بين الأعطال MTBF", labelEn: "MTBF", unit: "h" },
    { key: "failureRatePerHour", labelAr: "معدل الفشل λ", labelEn: "Failure rate λ", unit: "1/h" },
    { key: "reliability", labelAr: "موثوقية المهمة R(t)", labelEn: "Mission reliability R(t)", unit: "ratio" },
    { key: "availability", labelAr: "التوافر المتأصل A", labelEn: "Inherent availability", unit: "ratio" },
  ],
  equations: [
    { id: "mtbf", latex: "MTBF = \\dfrac{T}{r}", descriptionAr: "زمن التشغيل الكلي ÷ عدد الأعطال." },
    { id: "failure-rate", latex: "\\lambda = \\dfrac{1}{MTBF} = \\dfrac{r}{T}", descriptionAr: "معدل الفشل الثابت." },
    { id: "reliability", latex: "R(t) = e^{-\\lambda t}", descriptionAr: "موثوقية المهمة في النموذج الأسي." },
    { id: "availability", latex: "A = \\dfrac{MTBF}{MTBF + MTTR}", descriptionAr: "التوافر المتأصل للنظام القابل للإصلاح." },
  ],
  referenceExamples: [
    {
      titleAr: "5000 ساعة تشغيل و10 أعطال — MTTR ساعتان، مهمة 50 ساعة",
      source: "مثال مقاس: MTBF = 500 h؛ R(50) = e^(-0.1) = 0.904837 (قيمة جدولية أُسية)",
      inputs: { operatingHours: 5000, failures: 10, mttrHours: 2, missionHours: 50 },
      expectedOutputs: {
        mtbfHours: { value: 500, tolerance: 0.001 },
        failureRatePerHour: { value: 0.002, tolerance: 1e-6 },
        reliability: { value: 0.904837, tolerance: 0.0001 },
        availability: { value: 0.996016, tolerance: 0.0001 },
      },
    },
    {
      titleAr: "12000 ساعة و8 أعطال — MTTR 5 ساعات، مهمة 100 ساعة",
      source: "مثال مقاس: λ = 8/12000؛ R(100) = e^(-1/15) = 0.935507",
      inputs: { operatingHours: 12000, failures: 8, mttrHours: 5, missionHours: 100 },
      expectedOutputs: {
        mtbfHours: { value: 1500, tolerance: 0.001 },
        failureRatePerHour: { value: 0.000667, tolerance: 1e-6 },
        reliability: { value: 0.935507, tolerance: 0.0001 },
        availability: { value: 0.996678, tolerance: 0.0001 },
      },
    },
  ],
  solve: (inputs) => {
    const mtbf = inputs.operatingHours / inputs.failures;
    const lambda = inputs.failures / inputs.operatingHours;
    return {
      mtbfHours: mtbf,
      failureRatePerHour: lambda,
      reliability: Math.exp(-lambda * inputs.missionHours),
      availability: mtbf / (mtbf + inputs.mttrHours),
    };
  },
};
