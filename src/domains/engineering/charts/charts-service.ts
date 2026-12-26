import { runBodeEngine, BODE_FORMULAS } from "./bode-engine";
import { runMotorEngine, MOTOR_FORMULAS } from "./motor-engine";
import { runPumpEngine, PUMP_FORMULAS } from "./pump-engine";
import { runWeibullEngine, WEIBULL_FORMULAS } from "./weibull-engine";
import { type ChartEngineSpec, type ChartParams } from "./types";

/**
 * Chart-engine registry (S3-OPERA): the four deterministic engineering curve
 * engines with full bilingual metadata, slider specs and KaTeX formulas.
 * Loud-failure getters per Constitution §11.6.
 */

function defaults(spec: ChartEngineSpec): ChartEngineSpec {
  return spec;
}





export const CHART_ENGINES: readonly ChartEngineSpec[] = [
  defaults({
    id: "pump",
    titleAr: "منحنيات أداء المضخة الطردية والمنظومة",
    titleEn: "Centrifugal Pump & System Curves",
    descAr: "منحنى H-Q للمضخة مقابل منحنى المنظومة مع نقطة التشغيل المحسوبة تحليليًا، وكمية الكفاءة وNPSH المطلوب والقدرة على العمود.",
    descEn: "Pump H-Q vs system curve with an analytically solved operating point, efficiency hill, NPSHr and shaft power.",
    xAxisAr: "التدفق Q (م³/س)",
    xAxisEn: "Flow Q (m³/h)",
    yAxisAr: "الضغط H (م)",
    yAxisEn: "Head H (m)",
    yAxis2Ar: "كفاءة % / NPSH (م)",
    yAxis2En: "Efficiency % / NPSH (m)",
    formulas: PUMP_FORMULAS,
    params: [
      { id: "shutoffHead", labelAr: "ضغط الإغلاق H₀", labelEn: "Shutoff head H₀", unitAr: "م", unitEn: "m", min: 10, max: 60, step: 1, default: 40 },
      { id: "pumpDrop", labelAr: "معامل هبوط المضخة a", labelEn: "Pump drop coeff. a", unitAr: "م/(م³/س)²", unitEn: "m/(m³/h)²", min: 0.001, max: 0.01, step: 0.001, default: 0.004 },
      { id: "staticHead", labelAr: "الضغط الساكن Hs", labelEn: "Static head Hs", unitAr: "م", unitEn: "m", min: 2, max: 25, step: 1, default: 12 },
      { id: "systemLoss", labelAr: "معامل فقد المنظومة c", labelEn: "System loss coeff. c", unitAr: "م/(م³/س)²", unitEn: "m/(m³/h)²", min: 0.0005, max: 0.004, step: 0.0005, default: 0.002 },
      { id: "etaMax", labelAr: "أقصى كفاءة", labelEn: "Peak efficiency", unitAr: "", unitEn: "", min: 0.5, max: 0.85, step: 0.01, default: 0.72 },
      { id: "qBep", labelAr: "تدفق أفضل كفاءة", labelEn: "BEP flow", unitAr: "م³/س", unitEn: "m³/h", min: 30, max: 90, step: 5, default: 60 },
      { id: "wBep", labelAr: "عرض تلة الكفاءة", labelEn: "BEP width", unitAr: "م³/س", unitEn: "m³/h", min: 25, max: 70, step: 5, default: 45 },
    ],
    run: runPumpEngine,
  }),
  defaults({
    id: "weibull",
    titleAr: "تحليل الموثوقية ومعدل الخطر Weibull",
    titleEn: "Weibull Reliability & Hazard Analysis",
    descAr: "منحنيات R(t) وF(t) وh(t) لأي شكل β ومقياس η مع MTTF بالدالة الغاما وعمر B10 — أساس CMRP/CRE في الصيانة.",
    descEn: "R(t), F(t) and h(t) for any shape β and scale η with exact-gamma MTTF and B10 life — the CMRP/CRE workhorse.",
    xAxisAr: "الزمن t (ساعة)",
    xAxisEn: "Time t (h)",
    yAxisAr: "النسبة %",
    yAxisEn: "Percent %",
    yAxis2Ar: "معدل الخطر ×10⁻⁴/س",
    yAxis2En: "Hazard ×10⁻⁴/h",
    formulas: WEIBULL_FORMULAS,
    params: [
      { id: "beta", labelAr: "شكل التوزيع β", labelEn: "Shape β", unitAr: "", unitEn: "", min: 0.6, max: 4, step: 0.05, default: 1.5 },
      { id: "eta", labelAr: "مقياس العمر η", labelEn: "Scale η", unitAr: "س", unitEn: "h", min: 500, max: 5000, step: 50, default: 2000 },
      { id: "tMax", labelAr: "أقصى زمن للعرض", labelEn: "Max plotted time", unitAr: "س", unitEn: "h", min: 1000, max: 20000, step: 100, default: 8000 },
    ],
    run: runWeibullEngine,
  }),
  defaults({
    id: "motor",
    titleAr: "عزم وتيار المحرك الحثي ثلاثي الأطوار",
    titleEn: "3-Phase Induction Motor Torque & Current",
    descAr: "منحنى العزم-السرعة والتيار من البدء حتى التزامن مع انزلاق الانهيار والعزم الانهياري بقواعد مغلقة (R₂/X وK/2X).",
    descEn: "Torque-speed and current curves from start to sync with closed-form breakdown slip (R₂/X) and torque (K/2X).",
    xAxisAr: "السرعة n (لفة/د)",
    xAxisEn: "Speed n (rpm)",
    yAxisAr: "العزم T (نيوتن·م)",
    yAxisEn: "Torque T (N·m)",
    yAxis2Ar: "تيار السطر I (أمبير)",
    yAxis2En: "Line current I (A)",
    formulas: MOTOR_FORMULAS,
    params: [
      { id: "freq", labelAr: "التردد f", labelEn: "Frequency f", unitAr: "هرتز", unitEn: "Hz", min: 40, max: 60, step: 5, default: 50 },
      { id: "poles", labelAr: "عدد الأقطاب P", labelEn: "Poles P", unitAr: "", unitEn: "", min: 2, max: 8, step: 2, default: 4 },
      { id: "vLine", labelAr: "جهد السطر", labelEn: "Line voltage", unitAr: "فولت", unitEn: "V", min: 220, max: 440, step: 10, default: 380 },
      { id: "r2", labelAr: "مقاومة الدوار R₂", labelEn: "Rotor resistance R₂", unitAr: "أوم", unitEn: "Ω", min: 0.05, max: 0.5, step: 0.01, default: 0.15 },
      { id: "x", labelAr: "المفاعلة الكلية X", labelEn: "Total leakage X", unitAr: "أوم", unitEn: "Ω", min: 0.3, max: 1.5, step: 0.05, default: 0.8 },
      { id: "ratedSlip", labelAr: "الانزلاق المقنن", labelEn: "Rated slip", unitAr: "", unitEn: "", min: 0.01, max: 0.06, step: 0.005, default: 0.03 },
    ],
    run: runMotorEngine,
  }),
  defaults({
    id: "bode",
    titleAr: "مخططات بود للمقدار والطور",
    titleEn: "Bode Magnitude & Phase Plots",
    descAr: "مقدار والطور لدوال نقل من الرتبة الأولى والثانية على شبكة ترددات لوغاريتمية مع التردد الحاسم وقمة الرنين الدقيقة.",
    descEn: "Magnitude and phase for 1st & 2nd order transfer functions on a log-frequency grid with exact corner and resonance.",
    xAxisAr: "التردد ω (راديان/ث) — مقياس لوغاريتمي",
    xAxisEn: "Frequency ω (rad/s) — log scale",
    yAxisAr: "المقدار (ديسيبل)",
    yAxisEn: "Magnitude (dB)",
    yAxis2Ar: "الطور (درجة)",
    yAxis2En: "Phase (deg)",
    formulas: BODE_FORMULAS,
    params: [
      { id: "order", labelAr: "رتبة دالة النقل", labelEn: "Transfer order", unitAr: "", unitEn: "", min: 1, max: 2, step: 1, default: 1 },
      { id: "gain", labelAr: "كسب النظام K", labelEn: "System gain K", unitAr: "", unitEn: "", min: 0.1, max: 10, step: 0.1, default: 1 },
      { id: "tau", labelAr: "ثابت الزمن τ (للرتبة 1)", labelEn: "Time constant τ (order 1)", unitAr: "ث", unitEn: "s", min: 0.005, max: 0.2, step: 0.005, default: 0.05 },
      { id: "wn", labelAr: "التردد الطبيعي ωn (للرتبة 2)", labelEn: "Natural freq ωn (order 2)", unitAr: "راديان/ث", unitEn: "rad/s", min: 5, max: 200, step: 5, default: 50 },
      { id: "zeta", labelAr: "نسبة التخميد ζ (للرتبة 2)", labelEn: "Damping ζ (order 2)", unitAr: "", unitEn: "", min: 0.05, max: 1, step: 0.05, default: 0.3 },
    ],
    run: runBodeEngine,
  }),
];

export function listChartEngines(): readonly ChartEngineSpec[] {
  return CHART_ENGINES;
}

export function getChartEngine(id: string): ChartEngineSpec {
  const engine = CHART_ENGINES.find((engine) => engine.id === id);
  if (!engine) throw new Error(`No chart engine registered with id "${id}".`);
  return engine;
}

export function chartEngineDefaults(id: string): ChartParams {
  const engine = getChartEngine(id);
  return Object.fromEntries(engine.params.map((param) => [param.id, param.default]));
}

export { runPumpEngine, runWeibullEngine, runMotorEngine, runBodeEngine };
