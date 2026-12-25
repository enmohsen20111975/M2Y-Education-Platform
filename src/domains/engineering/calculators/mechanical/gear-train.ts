import type { CalculatorDefinition } from "../core/types";

/**
 * Two-stage gear train: total ratio from teeth counts, output speed and
 * output torque with per-mesh efficiency. Canonical units: Nm, rpm, ratio.
 */

export const gearTrain: CalculatorDefinition = {
  slug: "gear-train",
  discipline: "mechanical",
  nameAr: "عجلات التروس (النسبة والعزم)",
  nameEn: "Gear Train Ratio & Torque",
  descriptionAr:
    "حساب النسبة الكلية لقطار تروس من مرحلتين وسرعة العزم الخارجة والعزم المرسل مع كفاءة التعاش بين كل مرحلتين.",
  inputFields: [
    {
      key: "inputTorqueNm",
      labelAr: "عزم الدخل",
      labelEn: "Input torque",
      unit: "Nm",
      min: 0.1,
      max: 10000,
      defaultValue: 10,
      step: 0.1,
    },
    {
      key: "inputSpeedRpm",
      labelAr: "سرعة الدخل",
      labelEn: "Input speed",
      unit: "rpm",
      min: 10,
      max: 6000,
      defaultValue: 1750,
      step: 10,
    },
    {
      key: "stage1DriverTeeth",
      labelAr: "عدد أسنان العجلة القادة (المرحلة 1)",
      labelEn: "Stage 1 driver teeth",
      unit: "teeth",
      min: 6,
      max: 200,
      defaultValue: 20,
      step: 1,
    },
    {
      key: "stage1DrivenTeeth",
      labelAr: "عدد أسنان العجلة المنقادة (المرحلة 1)",
      labelEn: "Stage 1 driven teeth",
      unit: "teeth",
      min: 6,
      max: 300,
      defaultValue: 60,
      step: 1,
    },
    {
      key: "stage2DriverTeeth",
      labelAr: "عدد أسنان العجلة القادة (المرحلة 2)",
      labelEn: "Stage 2 driver teeth",
      unit: "teeth",
      min: 6,
      max: 200,
      defaultValue: 20,
      step: 1,
    },
    {
      key: "stage2DrivenTeeth",
      labelAr: "عدد أسنان العجلة المنقادة (المرحلة 2)",
      labelEn: "Stage 2 driven teeth",
      unit: "teeth",
      min: 6,
      max: 300,
      defaultValue: 80,
      step: 1,
    },
    {
      key: "meshEfficiency",
      labelAr: "كفاءة التعاش لكل مرحلة",
      labelEn: "Per-mesh efficiency",
      unit: "ratio",
      min: 0.5,
      max: 1,
      defaultValue: 0.98,
      step: 0.01,
    },
  ],
  outputFields: [
    { key: "totalRatio", labelAr: "النسبة الكلية", labelEn: "Total ratio", unit: "ratio" },
    { key: "outputSpeedRpm", labelAr: "سرعة الخرج", labelEn: "Output speed", unit: "rpm" },
    { key: "outputTorqueNm", labelAr: "عزم الخرج بعد الكفاءة", labelEn: "Output torque", unit: "Nm" },
  ],
  equations: [
    {
      id: "total-ratio",
      latex: "i = \\frac{N_2}{N_1}\\times\\frac{N_4}{N_3}",
      descriptionAr: "النسبة الكلية جداء نسبتي المرحلتين.",
    },
    {
      id: "output-speed",
      latex: "n_{out} = \\frac{n_{in}}{i}",
      descriptionAr: "السرعة تنقسم على النسبة.",
    },
    {
      id: "output-torque",
      latex: "T_{out} = T_{in}\\, i\\, \\eta_1 \\eta_2",
      descriptionAr: "العزم يضرب في النسبة ثم في كفاءتي التعاش.",
    },
  ],
  referenceExamples: [
    {
      titleAr: "عزم 10 نيوتن متر عند 1750 د/د مع تعاش 20/60 ثم 20/80 وكفاءة 0.98",
      source: "مثال مقاس: النسبة 12 والعزم الخارج 115.25 نيوتن متر",
      inputs: {
        inputTorqueNm: 10,
        inputSpeedRpm: 1750,
        stage1DriverTeeth: 20,
        stage1DrivenTeeth: 60,
        stage2DriverTeeth: 20,
        stage2DrivenTeeth: 80,
        meshEfficiency: 0.98,
      },
      expectedOutputs: {
        totalRatio: { value: 12, tolerance: 0.0001 },
        outputSpeedRpm: { value: 145.833333, tolerance: 0.001 },
        outputTorqueNm: { value: 115.248, tolerance: 0.001 },
      },
    },
    {
      titleAr: "عزم 5 نيوتن متر عند 1450 د/د مع تعاش 25/50 ثم 15/90 وكفاءة 0.95",
      source: "مثال مقاس: النسبة 12 والعزم الخارج 54.15 نيوتن متر",
      inputs: {
        inputTorqueNm: 5,
        inputSpeedRpm: 1450,
        stage1DriverTeeth: 25,
        stage1DrivenTeeth: 50,
        stage2DriverTeeth: 15,
        stage2DrivenTeeth: 90,
        meshEfficiency: 0.95,
      },
      expectedOutputs: {
        totalRatio: { value: 12, tolerance: 0.0001 },
        outputSpeedRpm: { value: 120.833333, tolerance: 0.001 },
        outputTorqueNm: { value: 54.15, tolerance: 0.001 },
      },
    },
  ],
  solve: (inputs) => {
    if (
      inputs.stage1DriverTeeth <= 0 ||
      inputs.stage2DriverTeeth <= 0 ||
      inputs.inputSpeedRpm <= 0
    ) {
      throw new Error("عدد الأسنان والسرعة يجب أن تكون موجبة.");
    }
    const totalRatio =
      (inputs.stage1DrivenTeeth / inputs.stage1DriverTeeth) *
      (inputs.stage2DrivenTeeth / inputs.stage2DriverTeeth);
    const outputSpeedRpm = inputs.inputSpeedRpm / totalRatio;
    const outputTorqueNm =
      inputs.inputTorqueNm * totalRatio * inputs.meshEfficiency * inputs.meshEfficiency;
    return { totalRatio, outputSpeedRpm, outputTorqueNm };
  },
};
