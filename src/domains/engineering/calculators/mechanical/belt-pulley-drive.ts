import type { CalculatorDefinition } from "../core/types";

/**
 * Belt & pulley drive: speed ratio, driven-shaft speed (with belt slip) and
 * belt linear speed. Canonical units: rpm, mm, %, m/s.
 */

export const beltPulleyDrive: CalculatorDefinition = {
  slug: "belt-pulley-drive",
  discipline: "mechanical",
  nameAr: "نقل الحركة بالسيور (السرعة والنسبة)",
  nameEn: "Belt & Pulley Speed/Ratio",
  descriptionAr:
    "حساب نسبة السرعة بين البكرتين وسرعة العمود المنقادة مع الانزلاق وسرعة خطية للحزام من أقطار البكرتين وسرعة العمود القائد.",
  inputFields: [
    {
      key: "driverRpm",
      labelAr: "سرعة العمود القائد",
      labelEn: "Driver speed",
      unit: "rpm",
      min: 10,
      max: 6000,
      defaultValue: 1750,
      step: 10,
    },
    {
      key: "driverDiameterMm",
      labelAr: "قطر بكرة العمود القائد",
      labelEn: "Driver pulley diameter",
      unit: "mm",
      min: 10,
      max: 2000,
      defaultValue: 150,
      step: 1,
    },
    {
      key: "drivenDiameterMm",
      labelAr: "قطر بكرة العمود المنقاد",
      labelEn: "Driven pulley diameter",
      unit: "mm",
      min: 10,
      max: 2000,
      defaultValue: 300,
      step: 1,
    },
    {
      key: "beltSlipPct",
      labelAr: "انزلاق الحزام",
      labelEn: "Belt slip",
      unit: "%",
      min: 0,
      max: 10,
      defaultValue: 2,
      step: 0.1,
    },
  ],
  outputFields: [
    { key: "speedRatio", labelAr: "نسبة السرعة (المنقاد/القائد)", labelEn: "Speed ratio", unit: "ratio" },
    { key: "drivenShaftRpm", labelAr: "سرعة العمود المنقاد", labelEn: "Driven shaft speed", unit: "rpm" },
    { key: "beltSpeedMs", labelAr: "السرعة الخطية للحزام", labelEn: "Belt linear speed", unit: "m/s" },
  ],
  equations: [
    {
      id: "speed-ratio",
      latex: "i = \\frac{D_{driven}}{D_{driver}}",
      descriptionAr: "نسبة قطر البكرتين.",
    },
    {
      id: "driven-speed",
      latex: "n_{driven} = n_{driver}\\,\\frac{D_{driver}}{D_{driven}}\\left(1-\\frac{s}{100}\\right)",
      descriptionAr: "سرعة العمود المنقاد بعد الانزلاق.",
    },
    {
      id: "belt-speed",
      latex: "v = \\frac{\\pi\\, D_{driver}\\, n_{driver}}{60000}",
      descriptionAr: "السرعة الخطية للحزام بالمتر/ثانية (القطر بالمليمتر).",
    },
  ],
  referenceExamples: [
    {
      titleAr: "محرك 1750 د/د بكرة 150 مم تقود بكرة 300 مم بانزلاق 2%",
      source: "مثال مقاس: النسبة 2 والسرعة المنقادة 857.5 د/د",
      inputs: { driverRpm: 1750, driverDiameterMm: 150, drivenDiameterMm: 300, beltSlipPct: 2 },
      expectedOutputs: {
        speedRatio: { value: 2, tolerance: 0.0001 },
        drivenShaftRpm: { value: 857.5, tolerance: 0.001 },
        beltSpeedMs: { value: 13.744468, tolerance: 0.001 },
      },
    },
    {
      titleAr: "محرك 1450 د/د بكرة 200 مم تقود بكرة 125 مم دون انزلاق",
      source: "مثال مقاس: النسبة 0.625 والسرعة المنقادة 2320 د/د",
      inputs: { driverRpm: 1450, driverDiameterMm: 200, drivenDiameterMm: 125, beltSlipPct: 0 },
      expectedOutputs: {
        speedRatio: { value: 0.625, tolerance: 0.0001 },
        drivenShaftRpm: { value: 2320, tolerance: 0.001 },
        beltSpeedMs: { value: 15.184364, tolerance: 0.001 },
      },
    },
  ],
  solve: (inputs) => {
    const speedRatio = inputs.drivenDiameterMm / inputs.driverDiameterMm;
    const drivenShaftRpm =
      (inputs.driverRpm / speedRatio) * (1 - inputs.beltSlipPct / 100);
    const beltSpeedMs = (Math.PI * inputs.driverDiameterMm * inputs.driverRpm) / 60000;
    return { speedRatio, drivenShaftRpm, beltSpeedMs };
  },
};
