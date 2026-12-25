import type { CalculatorDefinition } from "../core/types";

/**
 * Cable voltage-drop calculator for single-phase (2 conductors) and
 * three-phase (3 conductors) circuits with copper or aluminum conductors.
 * The conductor material is expressed numerically through its resistivity
 * (copper ≈ 0.0175 Ω·mm²/m, aluminum ≈ 0.0282 Ω·mm²/m at operating
 * temperature) so the whole definition stays inside the numeric contract.
 */

const SQRT3 = Math.sqrt(3);

export const voltageDrop: CalculatorDefinition = {
  slug: "voltage-drop",
  discipline: "electrical",
  nameAr: "هبوط الجهد في الكابلات",
  nameEn: "Cable Voltage Drop",
  descriptionAr:
    "حساب هبوط الجهد ونسبته المئوية في كابلات النحاس أو الألومنيوم للدوائر الأحادية والثلاثية الأطوار مع فحص الالتزام بالحد المسموح.",
  inputFields: [
    {
      key: "voltage",
      labelAr: "الجهد المقاس عليه النسبة",
      labelEn: "Reference voltage",
      unit: "V",
      min: 100,
      max: 35000,
      defaultValue: 400,
      step: 10,
      descriptionAr: "230 للدائرة الأحادية أو 400 (جهد الخط) للثلاثية.",
    },
    {
      key: "current",
      labelAr: "تيار الحمل",
      labelEn: "Load current",
      unit: "A",
      min: 0.1,
      max: 2000,
      defaultValue: 16,
      step: 0.1,
    },
    {
      key: "oneWayLength",
      labelAr: "طول المسار (اتجاه واحد)",
      labelEn: "One-way length",
      unit: "m",
      min: 1,
      max: 5000,
      defaultValue: 20,
      step: 1,
    },
    {
      key: "crossSection",
      labelAr: "مقطع الموصل",
      labelEn: "Conductor cross-section",
      unit: "mm2",
      min: 0.5,
      max: 630,
      defaultValue: 2.5,
      step: 0.5,
    },
    {
      key: "resistivity",
      labelAr: "المقاومة النوعية (نحاس 0.0175 / ألومنيوم 0.0282)",
      labelEn: "Resistivity",
      unit: "ohm.mm2/m",
      min: 0.01,
      max: 0.05,
      defaultValue: 0.0175,
      step: 0.0001,
    },
    {
      key: "phases",
      labelAr: "عدد الأطوار (1 أو 3 فقط)",
      labelEn: "Phases (1 or 3)",
      unit: "-",
      min: 1,
      max: 3,
      defaultValue: 3,
      step: 2,
      descriptionAr: "1 = أحادي الطور (موصلان)، 3 = ثلاثي الأطوار.",
    },
    {
      key: "maxDropPercent",
      labelAr: "أقصى نسبة هبوط مسموحة",
      labelEn: "Max allowed drop",
      unit: "%",
      min: 0.5,
      max: 10,
      defaultValue: 5,
      step: 0.5,
    },
  ],
  outputFields: [
    { key: "dropVolts", labelAr: "هبوط الجهد", labelEn: "Voltage drop", unit: "V" },
    { key: "dropPercent", labelAr: "نسبة الهبوط", labelEn: "Drop percentage", unit: "%" },
    {
      key: "compliant",
      labelAr: "مطابق للحد المسموح (1 = نعم)",
      labelEn: "Compliant (1 = yes)",
      unit: "-",
    },
  ],
  equations: [
    {
      id: "single-phase-drop",
      latex: "\\Delta V = \\dfrac{2\\,\\rho\\,L\\,I}{A}",
      descriptionAr: "الدائرة الأحادية: مساران (ذهاب وعودة).",
    },
    {
      id: "three-phase-drop",
      latex: "\\Delta V = \\dfrac{\\sqrt{3}\\,\\rho\\,L\\,I}{A}",
      descriptionAr: "الدائرة الثلاثية بتيار الخط.",
    },
    {
      id: "drop-percent",
      latex: "\\Delta V\\% = \\dfrac{\\Delta V}{V}\\times 100",
      descriptionAr: "النسبة المئوية مقارنة بجهد الدائرة.",
    },
  ],
  referenceExamples: [
    {
      titleAr: "دائرة أحادية الطور 230 فولت — نحاس 2.5 مم²، 20 متراً، 16 أمبير",
      source: "مثال مقاس بأسلوب IEC 60364-5-52 التقليدي: ΔV = 2×0.0175×20×16/2.5 = 4.48 V",
      inputs: {
        voltage: 230,
        current: 16,
        oneWayLength: 20,
        crossSection: 2.5,
        resistivity: 0.0175,
        phases: 1,
        maxDropPercent: 5,
      },
      expectedOutputs: {
        dropVolts: { value: 4.48, tolerance: 0.001 },
        dropPercent: { value: 1.947826, tolerance: 0.001 },
        compliant: { value: 1, tolerance: 0 },
      },
    },
    {
      titleAr: "دائرة ثلاثية الأطوار 400 فولت — نحاس 6 مم²، 50 متراً، 32 أمبير",
      source: "مثال مقاس: ΔV = √3×0.0175×50×32/6 = 8.083 V",
      inputs: {
        voltage: 400,
        current: 32,
        oneWayLength: 50,
        crossSection: 6,
        resistivity: 0.0175,
        phases: 3,
        maxDropPercent: 5,
      },
      expectedOutputs: {
        dropVolts: { value: 8.082904, tolerance: 0.001 },
        dropPercent: { value: 2.020726, tolerance: 0.001 },
        compliant: { value: 1, tolerance: 0 },
      },
    },
  ],
  solve: (inputs) => {
    if (inputs.phases !== 1 && inputs.phases !== 3) {
      throw new Error("عدد الأطوار يجب أن يكون 1 أو 3 فقط.");
    }
    const dropVolts =
      inputs.phases === 3
        ? (SQRT3 * inputs.resistivity * inputs.oneWayLength * inputs.current) / inputs.crossSection
        : (2 * inputs.resistivity * inputs.oneWayLength * inputs.current) / inputs.crossSection;
    const dropPercent = (dropVolts / inputs.voltage) * 100;
    return {
      dropVolts,
      dropPercent,
      compliant: dropPercent <= inputs.maxDropPercent ? 1 : 0,
    };
  },
};
