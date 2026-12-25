import type { CalculatorDefinition } from "../core/types";

/**
 * Rotating shaft calculator: angular velocity, torque and torsional shear
 * stress for a solid circular shaft. Exact physics (T = P/ω), not the rounded
 * 9550 constant, so results are fully deterministic.
 */

export const shaftTorquePower: CalculatorDefinition = {
  slug: "shaft-torque-power",
  discipline: "mechanical",
  nameAr: "عزم وقدرة عمود الدوران",
  nameEn: "Shaft Torque & Power",
  descriptionAr:
    "حساب السرعة الزاوية ω وعزم العمود T وإجهاد القص الالتوائي τ لعمود دائري مصمت من القدرة وسرعة الدوران وقطر العمود.",
  inputFields: [
    {
      key: "powerKw",
      labelAr: "القدرة على العمود",
      labelEn: "Shaft power",
      unit: "kW",
      min: 0.1,
      max: 20000,
      defaultValue: 10,
      step: 0.1,
    },
    {
      key: "speedRpm",
      labelAr: "سرعة الدوران",
      labelEn: "Rotational speed",
      unit: "rpm",
      min: 1,
      max: 30000,
      defaultValue: 1450,
      step: 10,
    },
    {
      key: "diameterMm",
      labelAr: "قطر العمود المصمت",
      labelEn: "Solid shaft diameter",
      unit: "mm",
      min: 5,
      max: 1000,
      defaultValue: 40,
      step: 1,
    },
  ],
  outputFields: [
    { key: "omegaRadS", labelAr: "السرعة الزاوية ω", labelEn: "Angular velocity ω", unit: "rad/s" },
    { key: "torqueNm", labelAr: "عزم العمود T", labelEn: "Torque T", unit: "N.m" },
    { key: "shearStressMPa", labelAr: "إجهاد القص الالتوائي τ", labelEn: "Torsional shear τ", unit: "MPa" },
  ],
  equations: [
    {
      id: "angular-velocity",
      latex: "\\omega = \\dfrac{2\\pi n}{60}",
      descriptionAr: "تحويل سرعة الدوران إلى سرعة زاوية.",
    },
    {
      id: "torque",
      latex: "T = \\dfrac{P}{\\omega} = \\dfrac{P_{kW}\\times 1000}{\\omega}",
      descriptionAr: "العزم من القدرة والسرعة الزاوية.",
    },
    {
      id: "torsional-shear",
      latex: "\\tau = \\dfrac{16\\,T}{\\pi d^{3}}",
      descriptionAr: "أقصى إجهاد قص التوائي لعمود دائري مصمت (T بوحدة N·mm و d بوحدة mm).",
    },
  ],
  referenceExamples: [
    {
      titleAr: "محرك 10 كيلوواط عند 1450 دورة — عمود 40 مم",
      source: "مثال مقاس: ω = 2π×1450/60 = 151.844 rad/s؛ T = 10000/151.844 = 65.857 N·m",
      inputs: { powerKw: 10, speedRpm: 1450, diameterMm: 40 },
      expectedOutputs: {
        omegaRadS: { value: 151.843645, tolerance: 0.001 },
        torqueNm: { value: 65.857217, tolerance: 0.01 },
        shearStressMPa: { value: 5.240751, tolerance: 0.01 },
      },
    },
    {
      titleAr: "محرك 75 كيلوواط عند 980 دورة — عمود 70 مم",
      source: "مثال مقاس: ω = 2π×980/60 = 102.625 rad/s؛ T = 75000/102.625 = 730.814 N·m",
      inputs: { powerKw: 75, speedRpm: 980, diameterMm: 70 },
      expectedOutputs: {
        omegaRadS: { value: 102.62536, tolerance: 0.001 },
        torqueNm: { value: 730.813647, tolerance: 0.01 },
        shearStressMPa: { value: 10.851328, tolerance: 0.01 },
      },
    },
  ],
  solve: (inputs) => {
    const omega = (2 * Math.PI * inputs.speedRpm) / 60;
    const torqueNm = (inputs.powerKw * 1000) / omega;
    const torqueNmm = torqueNm * 1000;
    const d3 = inputs.diameterMm ** 3;
    const shearStressMpa = (16 * torqueNmm) / (Math.PI * d3);
    return {
      omegaRadS: omega,
      torqueNm,
      shearStressMPa: shearStressMpa,
    };
  },
};
