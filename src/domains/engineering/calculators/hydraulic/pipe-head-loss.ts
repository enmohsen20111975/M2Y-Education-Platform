import type { CalculatorDefinition } from "../core/types";

/**
 * Darcy-Weisbach pipe head-loss calculator with flow velocity, Reynolds
 * number, flow-regime classification and friction factor:
 *  - laminar (Re < 2300): f = 64/Re (Hagen-Poiseuille),
 *  - otherwise: explicit Swamee-Jain approximation of the Colebrook equation.
 * Kinematic viscosity is entered in cSt (mm²/s); roughness in mm.
 */

const LAMINAR_LIMIT = 2300;
const G = 9.81;

export const pipeHeadLoss: CalculatorDefinition = {
  slug: "pipe-head-loss",
  discipline: "hydraulic",
  nameAr: "فقد الرأس في الأنابيب (دارسي–فايسباخ)",
  nameEn: "Pipe Head Loss (Darcy-Weisbach)",
  descriptionAr:
    "حساب سرعة التدفق ورقم رينولدز ونظام الجريان (صفائحي/انتقالي/مضطرب) ومعامل الاحتكاك وفقد الرأس في الأنبوب وفق معادلة دارسي–فايسباخ.",
  inputFields: [
    {
      key: "flowQ",
      labelAr: "التدفق الحجمي Q",
      labelEn: "Volumetric flow Q",
      unit: "m3/h",
      min: 0.01,
      max: 20000,
      defaultValue: 20,
      step: 0.1,
    },
    {
      key: "innerDiameter",
      labelAr: "القطر الداخلي للأنبوب",
      labelEn: "Pipe inner diameter",
      unit: "mm",
      min: 2,
      max: 1200,
      defaultValue: 100,
      step: 1,
    },
    {
      key: "pipeLength",
      labelAr: "طول الأنبوب",
      labelEn: "Pipe length",
      unit: "m",
      min: 0.1,
      max: 100000,
      defaultValue: 500,
      step: 1,
    },
    {
      key: "roughness",
      labelAr: "خشونат السطح الداخلي",
      labelEn: "Wall roughness",
      unit: "mm",
      min: 0,
      max: 10,
      defaultValue: 0.1,
      step: 0.01,
      descriptionAr: "مثال: أنابيب فولاذية تجارية ≈ 0.045 مم.",
    },
    {
      key: "kinematicViscosity",
      labelAr: "اللزوجة الحركية",
      labelEn: "Kinematic viscosity",
      unit: "cSt",
      min: 0.1,
      max: 2000,
      defaultValue: 1,
      step: 0.1,
      descriptionAr: "الماء عند 20°م ≈ 1.0 cSt.",
    },
  ],
  outputFields: [
    { key: "velocityMs", labelAr: "سرعة التدفق", labelEn: "Flow velocity", unit: "m/s" },
    { key: "reynolds", labelAr: "رقم رينولدز", labelEn: "Reynolds number", unit: "-" },
    {
      key: "regimeCode",
      labelAr: "نظام الجريان (1 صفائحي، 2 انتقالي، 3 مضطرب)",
      labelEn: "Regime (1 laminar, 2 transitional, 3 turbulent)",
      unit: "-",
    },
    { key: "frictionFactor", labelAr: "معامل الاحتكاك f", labelEn: "Friction factor f", unit: "-" },
    { key: "headLossM", labelAr: "فقد الرأس h_f", labelEn: "Head loss h_f", unit: "m" },
  ],
  equations: [
    { id: "velocity", latex: "V = \\dfrac{Q/3600}{\\pi D^{2}/4}", descriptionAr: "متوسط سرعة التدفق في المقطع." },
    { id: "reynolds", latex: "Re = \\dfrac{V D}{\\nu}", descriptionAr: "رقم رينولدز (ν بوحدة m²/s)." },
    { id: "laminar-friction", latex: "f = \\dfrac{64}{Re}", descriptionAr: "للجريان الصفائحي (Re < 2300)." },
    {
      id: "swamee-jain",
      latex: "f = \\dfrac{0.25}{\\left[\\log_{10}\\!\\left(\\dfrac{\\varepsilon}{3.7D} + \\dfrac{5.74}{Re^{0.9}}\\right)\\right]^{2}}",
      descriptionAr: "تقريب Swamee-Jain صريح لمعادلة Colebrook للجريان المضطرب.",
    },
    {
      id: "darcy-weisbach",
      latex: "h_f = f\\,\\dfrac{L}{D}\\,\\dfrac{V^{2}}{2g}",
      descriptionAr: "فقد الرأس الاحتكاكي على طول الأنبوب.",
    },
  ],
  referenceExamples: [
    {
      titleAr: "زيت ثقيل لزج (100 cSt) في أنبوب 50 مم — جريان صفائحي",
      source: "مثال مقاس: V = 0.4244 m/s؛ Re = 212.2؛ f = 64/Re = 0.3016",
      inputs: { flowQ: 3, innerDiameter: 50, pipeLength: 100, roughness: 0.02, kinematicViscosity: 100 },
      expectedOutputs: {
        velocityMs: { value: 0.424413, tolerance: 0.0001 },
        reynolds: { value: 212.207, tolerance: 0.5 },
        regimeCode: { value: 1, tolerance: 0 },
        frictionFactor: { value: 0.301586, tolerance: 0.0005 },
        headLossM: { value: 5.537585, tolerance: 0.01 },
      },
    },
    {
      titleAr: "ماء (1 cSt) في أنبوب 100 مم — 20 م³/س، جريان مضطرب",
      source: "مثال مقاس بـ Swamee-Jain: V = 0.7074 m/s؛ Re ≈ 70736؛ f ≈ 0.02316",
      inputs: { flowQ: 20, innerDiameter: 100, pipeLength: 500, roughness: 0.1, kinematicViscosity: 1 },
      expectedOutputs: {
        velocityMs: { value: 0.707355, tolerance: 0.0001 },
        reynolds: { value: 70735.5, tolerance: 50 },
        regimeCode: { value: 3, tolerance: 0 },
        frictionFactor: { value: 0.023159, tolerance: 0.0005 },
        headLossM: { value: 2.953, tolerance: 0.02 },
      },
    },
  ],
  solve: (inputs) => {
    const diameterM = inputs.innerDiameter / 1000;
    const roughnessM = inputs.roughness / 1000;
    const viscosityM2s = inputs.kinematicViscosity * 1e-6;
    const flowM3s = inputs.flowQ / 3600;
    const areaM2 = (Math.PI / 4) * diameterM * diameterM;
    const velocity = flowM3s / areaM2;
    const reynolds = (velocity * diameterM) / viscosityM2s;

    let regimeCode: number;
    let frictionFactor: number;
    if (reynolds < LAMINAR_LIMIT) {
      regimeCode = 1;
      frictionFactor = 64 / reynolds;
    } else {
      regimeCode = reynolds <= 4000 ? 2 : 3;
      const relativeRoughness = roughnessM / (3.7 * diameterM);
      const reynoldsTerm = 5.74 / reynolds ** 0.9;
      const denominator = Math.log10(relativeRoughness + reynoldsTerm) ** 2;
      frictionFactor = 0.25 / denominator;
    }

    const headLoss =
      frictionFactor * (inputs.pipeLength / diameterM) * (velocity * velocity) / (2 * G);

    return {
      velocityMs: velocity,
      reynolds,
      regimeCode,
      frictionFactor,
      headLossM: headLoss,
    };
  },
};
