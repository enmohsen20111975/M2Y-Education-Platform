import type { CalculatorDefinition } from "../core/types";

/**
 * Pump sizing calculator: hydraulic power from flow and head, then shaft
 * power and electrical motor power through pump & motor efficiencies.
 * Uses g = 9.81 m/s² (textbook standard) and canonical units m³/h, m, kg/m³.
 */

const G = 9.81;

export const pumpPower: CalculatorDefinition = {
  slug: "pump-power",
  discipline: "mechanical",
  nameAr: "قدرة المضخات والمحركات",
  nameEn: "Pump & Motor Power",
  descriptionAr:
    "حساب القدرة الهيدروليكية من التدفق والارتفاع، ثم قدرة العمود وقدرة المحرك الكهربائية بعد كفاءة المضخة وكفاءة المحرك.",
  inputFields: [
    {
      key: "flowQ",
      labelAr: "التدفق الحجمي Q",
      labelEn: "Volumetric flow Q",
      unit: "m3/h",
      min: 0.1,
      max: 10000,
      defaultValue: 50,
      step: 1,
    },
    {
      key: "headH",
      labelAr: "الارتفاع الكلي H",
      labelEn: "Total head H",
      unit: "m",
      min: 0.5,
      max: 2000,
      defaultValue: 40,
      step: 0.5,
    },
    {
      key: "density",
      labelAr: "كثافة المائع",
      labelEn: "Fluid density",
      unit: "kg/m3",
      min: 500,
      max: 2000,
      defaultValue: 1000,
      step: 10,
    },
    {
      key: "pumpEfficiency",
      labelAr: "كفاءة المضخة",
      labelEn: "Pump efficiency",
      unit: "ratio",
      min: 0.1,
      max: 0.95,
      defaultValue: 0.7,
      step: 0.01,
    },
    {
      key: "motorEfficiency",
      labelAr: "كفاءة المحرك",
      labelEn: "Motor efficiency",
      unit: "ratio",
      min: 0.1,
      max: 0.98,
      defaultValue: 0.9,
      step: 0.01,
    },
  ],
  outputFields: [
    { key: "hydraulicPowerKw", labelAr: "القدرة الهيدروليكية P_h", labelEn: "Hydraulic power", unit: "kW" },
    { key: "shaftPowerKw", labelAr: "قدرة العمود P_shaft", labelEn: "Shaft power", unit: "kW" },
    { key: "motorPowerKw", labelAr: "القدرة الكهربائية للمحرك P_elec", labelEn: "Motor electrical power", unit: "kW" },
  ],
  equations: [
    {
      id: "hydraulic-power",
      latex: "P_h = \\dfrac{\\rho\\, g\\, Q\\, H}{3.6\\times 10^{6}}",
      descriptionAr: "القدرة الهيدروليكية (Q بوحدة m³/h و H بوحدة m).",
    },
    {
      id: "shaft-power",
      latex: "P_{shaft} = \\dfrac{P_h}{\\eta_{pump}}",
      descriptionAr: "قدرة العمود المطلوبة من المضخة.",
    },
    {
      id: "motor-power",
      latex: "P_{elec} = \\dfrac{P_{shaft}}{\\eta_{motor}}",
      descriptionAr: "القدرة الكهربائية المسحوبة من الشبكة.",
    },
  ],
  referenceExamples: [
    {
      titleAr: "مضخة ماء 50 م³/س عند ارتفاع 40 متراً — كفاءة 70% ومحرك 90%",
      source: "مثال مقاس: P_h = 9.81×50×40/3600 = 5.45 kW بالضبط",
      inputs: { flowQ: 50, headH: 40, density: 1000, pumpEfficiency: 0.7, motorEfficiency: 0.9 },
      expectedOutputs: {
        hydraulicPowerKw: { value: 5.45, tolerance: 0.001 },
        shaftPowerKw: { value: 7.785714, tolerance: 0.001 },
        motorPowerKw: { value: 8.650794, tolerance: 0.001 },
      },
    },
    {
      titleAr: "مضخة 120 م³/س عند 25 متراً — كفاءة 75% ومحرك 92%",
      source: "مثال مقاس: P_h = 9.81×120×25/3600 = 8.175 kW بالضبط",
      inputs: { flowQ: 120, headH: 25, density: 1000, pumpEfficiency: 0.75, motorEfficiency: 0.92 },
      expectedOutputs: {
        hydraulicPowerKw: { value: 8.175, tolerance: 0.001 },
        shaftPowerKw: { value: 10.9, tolerance: 0.001 },
        motorPowerKw: { value: 11.847826, tolerance: 0.001 },
      },
    },
  ],
  solve: (inputs) => {
    const flowM3s = inputs.flowQ / 3600;
    const hydraulicKw = (inputs.density * G * flowM3s * inputs.headH) / 1000;
    const shaftKw = hydraulicKw / inputs.pumpEfficiency;
    const motorKw = shaftKw / inputs.motorEfficiency;
    return {
      hydraulicPowerKw: hydraulicKw,
      shaftPowerKw: shaftKw,
      motorPowerKw: motorKw,
    };
  },
};
