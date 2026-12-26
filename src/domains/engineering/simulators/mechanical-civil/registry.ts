/**
 * Registry of the 13 harvested simulators (Wave S3-BRAVE) — ported from
 * `staging-sources/s3-sims-harvest/eng-sims/` into one typed, deterministic
 * catalog consumed by the bilingual workbench route.
 *
 * Each entry declares: discipline, bilingual identity, KaTeX governing
 * equation, slider spec, and a real field note (docs/08 §2.1 — first-hand
 * industrial observation, not filler copy).
 */
import { simulateBeam, simulateCompression, simulateConcreteMix, simulateStressStrain } from "./structural-engines";
import { simulateGear, simulatePiston, simulateTorque } from "./mechanical-engines";
import { simulateAirfoil, simulateFluidFlow, simulateHeatEngine } from "./fluid-thermal-engines";
import { simulateLissajous, simulateSineWave, simulateTransformer } from "./ac-engines";
import { round, type SimDefinition, type SimRunResult, type SimStatus } from "./types";

const OK: SimStatus = "ok";

function statusOnly(result: Pick<SimRunResult, "readouts" | "data">): SimRunResult {
  return { status: OK, readouts: result.readouts, data: result.data };
}

export const SIM_REGISTRY: readonly SimDefinition[] = [
  {
    id: "beam-deflection",
    discipline: "civil",
    name: { ar: "ترخيم الجائز البسيط", en: "Simply-Supported Beam Deflection" },
    tagline: {
      ar: "حمل مركّز في المنتصف: شاهد منحنى الترخيم والحد الخدمي لحظة بلحظة.",
      en: "Center point load: watch the deflection curve against the serviceability limit.",
    },
    formulaLatex: "\\delta_{\\max} = \\dfrac{P L^{3}}{48 E I}",
    params: [
      { key: "loadKN", label: { ar: "الحمل المركز", en: "Point load" }, min: 1, max: 50, step: 1, default: 10, unit: "kN" },
      { key: "lengthM", label: { ar: "طول البحر", en: "Span" }, min: 2, max: 12, step: 0.5, default: 6, unit: "m" },
      { key: "modulusGPa", label: { ar: "معامل المرونة E", en: "Modulus E" }, min: 20, max: 210, step: 5, default: 200, unit: "GPa" },
      { key: "inertiaCm4", label: { ar: "عزم القصور I", en: "Moment of inertia I" }, min: 500, max: 20000, step: 100, default: 6000, unit: "cm⁴" },
    ],
    note: {
      title: { ar: "ملاحظة ميدانية من مواقع الإنشاءات", en: "Field note from construction sites" },
      body: {
        ar: "أكثر خطأ نراه في الورش: اختيار جائز على الأساس من مقاومة الانحناء فقط ثم ظهور ترخيم واضح بالعين المجردة تحت الحمل — العميل يعتبره «خلل إنشائي» حتى لو كان آمناً. لهذا نعرض هنا حد الخدمة L/250 بجوار الترخيم الأقصى: قارن الرقمين قبل اعتماد المقطع.",
        en: "The most common site mistake: sizing a beam by bending strength only, then the owner sees visible sag and calls it a defect even when it is safe. Compare δmax with the L/250 limit before approving the section.",
      },
    },
    run: (v) => statusOnly(simulateBeam({ loadKN: v.loadKN ?? 10, lengthM: v.lengthM ?? 6, modulusGPa: v.modulusGPa ?? 200, inertiaCm4: v.inertiaCm4 ?? 6000 })),
  },
  {
    id: "stress-strain",
    discipline: "mechanical",
    name: { ar: "منحنى الإجهاد والانفعال", en: "Stress–Strain Curve" },
    tagline: {
      ar: "مسار الفولاذ الطري كاملاً: مرونة، خضوع، تقسية، رقبة، ثم الكسر.",
      en: "Full mild-steel path: elastic, yield, hardening, necking, fracture.",
    },
    formulaLatex: "\\sigma = E\\,\\varepsilon \\quad (\\text{elastic region, } \\varepsilon \\le \\varepsilon_y)",
    params: [
      { key: "youngGPa", label: { ar: "معامل يونغ", en: "Young's modulus" }, min: 70, max: 210, step: 5, default: 200, unit: "GPa" },
      { key: "yieldMPa", label: { ar: "إجهاد الخضوع", en: "Yield strength" }, min: 100, max: 500, step: 10, default: 250, unit: "MPa" },
      { key: "ultimateMPa", label: { ar: "الإجهاد الأقصى", en: "Ultimate strength" }, min: 200, max: 900, step: 10, default: 400, unit: "MPa" },
    ],
    note: {
      title: { ar: "ملاحظة من مختبرات اختبار المواد", en: "Field note from materials labs" },
      body: {
        ar: "الفني المبتدئ يقرأ «المقاومة» من آخر نقطة في المنحنى، وهذا خطأ يهدم القرار: التصميم يقف على إجهاد الخضوع وليس على المقاومة القصوى. في سحب عينات حديد التسليح نضبط سرعة التحميل حتى لا يقفز الانفعال في مرحلة الخضوع فيفوتنا الرقبة.",
        en: "Junior techs read strength from the last curve point — wrong: design is governed by yield, not ultimate. On rebar tensile tests keep the loading rate low or the yield plateau and necking get missed.",
      },
    },
    run: (v) => statusOnly(simulateStressStrain({ youngGPa: v.youngGPa ?? 200, yieldMPa: v.yieldMPa ?? 250, ultimateMPa: v.ultimateMPa ?? 400 })),
  },
  {
    id: "compression-test",
    discipline: "civil",
    name: { ar: "اختبار ضغط الخرسانة", en: "Concrete Compression Test" },
    tagline: {
      ar: "محاكاة المكبس على نموذج أسطواني: إجهاد مطبق مقابل سعة الفشل.",
      en: "Press simulation on a cylinder: applied stress vs. failure capacity.",
    },
    formulaLatex: "\\sigma = \\dfrac{4P}{\\pi d^{2}} \\le f_{ck}",
    params: [
      { key: "strengthMPa", label: { ar: "المقاومة المميزة fck", en: "Characteristic fck" }, min: 15, max: 60, step: 5, default: 25, unit: "MPa" },
      { key: "diameterMm", label: { ar: "قطر النموذج", en: "Diameter" }, min: 100, max: 200, step: 10, default: 150, unit: "mm" },
      { key: "heightMm", label: { ar: "ارتفاع النموذج", en: "Height" }, min: 200, max: 400, step: 25, default: 300, unit: "mm" },
      { key: "appliedKN", label: { ar: "الحمل المطبق", en: "Applied load" }, min: 0, max: 1200, step: 20, default: 300, unit: "kN" },
    ],
    note: {
      title: { ar: "من موقع صب الخرسانة", en: "From the pouring site" },
      body: {
        ar: "قصة تتكرر: عينات 7 أيام تخرج أقل من المطلوب فيقرر البعض كسرها فوراً واعتبار الخلطة فاشلة. النموذج يخضع لظروف المعالجة أكثر من الخلطة نفسها — رطوبة الحفظ ودرجة الحرارة. راقب النحافة h/d هنا: النماذج القصيرة تعطي مقاومة ظاهرية أعلى زوراً.",
        en: "7-day cubes often read low because curing conditions — moisture and temperature — beat the mix design. Short specimens (low h/d) flatter the result; watch the slenderness readout before judging the concrete.",
      },
    },
    run: (v) => simulateCompression({ strengthMPa: v.strengthMPa ?? 25, diameterMm: v.diameterMm ?? 150, heightMm: v.heightMm ?? 300, appliedKN: v.appliedKN ?? 300 }),
  },
  {
    id: "concrete-mix",
    discipline: "civil",
    name: { ar: "تصميم خلطة الخرسانة", en: "Concrete Mix Design" },
    tagline: {
      ar: "ماء / أسمنت / ركام: نسبة w/c وقوة تقديرية على قانون أبرامز.",
      en: "Water / cement / aggregate: w/c ratio and Abrams-law strength class.",
    },
    formulaLatex: "f_{c} \\downarrow \\text{ as } \\dfrac{w}{c} \\uparrow \\quad (\\text{Abrams' law})",
    params: [
      { key: "waterParts", label: { ar: "الماء (وحدات)", en: "Water (parts)" }, min: 5, max: 50, step: 1, default: 10, unit: "" },
      { key: "cementParts", label: { ar: "الأسمنت (وحدات)", en: "Cement (parts)" }, min: 5, max: 50, step: 1, default: 20, unit: "" },
      { key: "aggregateParts", label: { ar: "الركام (وحدات)", en: "Aggregate (parts)" }, min: 20, max: 80, step: 1, default: 40, unit: "" },
    ],
    note: {
      title: { ar: "تحذير من مواقع الصب", en: "Warning from casting crews" },
      body: {
        ar: "أخطر عادة في الموقع: «إضافة ماء لتحسين القابلية للتشغيل». كل 5% ماء زائد فوق التصميم قد يفقدك 15–20% من المقاومة النهائية. إن كانت الخلطة جافة فالحل ملدنات وليس الماء — وراقب قراءة w/c الحمراء في المحاكي قبل الموافقة.",
        en: "The deadliest habit: adding water to improve workability. Each 5% extra water can cost 15–20% of final strength. If the mix is stiff the fix is plasticizers, never water — watch the red w/c readout.",
      },
    },
    run: (v) => simulateConcreteMix({ waterParts: v.waterParts ?? 10, cementParts: v.cementParts ?? 20, aggregateParts: v.aggregateParts ?? 40 }),
  },
  {
    id: "gear-ratio",
    discipline: "mechanical",
    name: { ar: "نسبة التروس", en: "Gear Ratio Pair" },
    tagline: {
      ar: "قرش وعجلة: السرعة مقابل العزم مع كفاءة التعشيق ومسافة المراكز.",
      en: "Pinion & wheel: speed vs. torque with mesh efficiency and center distance.",
    },
    formulaLatex: "i = \\dfrac{T_{2}}{T_{1}} = \\dfrac{n_{1}}{n_{2}}, \\quad M_{2} = i\\,\\eta\\, M_{1}",
    params: [
      { key: "teeth1", label: { ar: "أسنان القرش T1", en: "Pinion teeth T1" }, min: 10, max: 40, step: 1, default: 20, unit: "T" },
      { key: "teeth2", label: { ar: "أسنان العجلة T2", en: "Wheel teeth T2" }, min: 10, max: 60, step: 1, default: 40, unit: "T" },
      { key: "inputRpm", label: { ar: "سرعة الدخل", en: "Input speed" }, min: 100, max: 3000, step: 50, default: 1450, unit: "rpm" },
      { key: "inputTorque", label: { ar: "عزم الدخل", en: "Input torque" }, min: 5, max: 200, step: 5, default: 50, unit: "N·m" },
      { key: "efficiencyPct", label: { ar: "كفاءة التعشيق", en: "Mesh efficiency" }, min: 80, max: 100, step: 1, default: 97, unit: "%" },
    ],
    note: {
      title: { ar: "من ورش الصيانة الميكانيكية", en: "From mechanical maintenance shops" },
      body: {
        ar: "عند إعادة تشغيل خط إنتاج بعد عطل، فني استبدل القرش بآخر 16 سناً متاح مخزناً — النسبة ظلت قريبة لكن الضجيج ارتفع وظهرت نقاط خدش على أسنان العجلة. السبب: تحت 17 سناً يحدث Undercut يضعف السن ويشوه مسار التلامس. راقب تحذير القرش الصغير في المحاكي.",
        en: "A tech swapped a failed pinion for a stocked 16T one — ratio was close, but noise rose and the wheel showed scoring. Below 17 teeth undercutting weakens the tooth and distorts contact. Watch the undercut warning.",
      },
    },
    run: (v) => statusOnly(simulateGear({ teeth1: v.teeth1 ?? 20, teeth2: v.teeth2 ?? 40, inputRpm: v.inputRpm ?? 1450, inputTorque: v.inputTorque ?? 50, efficiencyPct: v.efficiencyPct ?? 97 })),
  },
  {
    id: "torque",
    discipline: "mechanical",
    name: { ar: "عزم القوة (العزم اللحظي)", en: "Torque / Moment of a Force" },
    tagline: {
      ar: "F × d × sin θ: الرافعة والدوران حسب زاوية التطبيق.",
      en: "F × d × sin θ: lever rotation depends on application angle.",
    },
    formulaLatex: "M = F\\,d\\,\\sin\\theta",
    params: [
      { key: "forceN", label: { ar: "القوة", en: "Force" }, min: 0, max: 300, step: 5, default: 100, unit: "N" },
      { key: "distanceM", label: { ar: "طول الذراع", en: "Lever arm" }, min: 0.5, max: 5, step: 0.1, default: 2, unit: "m" },
      { key: "angleDeg", label: { ar: "زاوية التطبيق", en: "Application angle" }, min: 0, max: 180, step: 5, default: 90, unit: "°" },
    ],
    note: {
      title: { ar: "من أعمال تركيب الماكينات", en: "From machine installation work" },
      body: {
        ar: "قصة برغي رأس أسطوانة محرك: فني شدّه بمفتاح عادي عمودياً بشكل مثالي، وآخر شدّه بمفتاح ممتد بزاوية مائلة فاعتبر العزوم متساوية لأن القوة متشابهة. العزم الفعلي يعتمد على sin θ — أقل زاوية تعني عزماً أقل وربما تسريباً لاحقاً من تحت الغطاء.",
        en: "Two techs torqued the same head bolt — one perpendicular, one with a canted extension — assuming equal torque. Actual torque follows sin θ; the skewed pull under-torqued the bolt and it wept oil later.",
      },
    },
    run: (v) => statusOnly(simulateTorque({ forceN: v.forceN ?? 100, distanceM: v.distanceM ?? 2, angleDeg: v.angleDeg ?? 90 })),
  },
  {
    id: "piston",
    discipline: "mechanical",
    name: { ar: "مكبس الديناميكا الحرارية", en: "Thermodynamic Piston" },
    tagline: {
      ar: "القانون الأول ΔU = Q − W: حرارة تدخل، شغل يخرج، شفط يتحرك.",
      en: "First law ΔU = Q − W: heat in, work out, stroke moves.",
    },
    formulaLatex: "\\Delta U = Q - W, \\quad W = p\\,\\Delta V",
    params: [
      { key: "heatQ", label: { ar: "الحرارة المضافة Q", en: "Heat added Q" }, min: 0, max: 2000, step: 50, default: 600, unit: "J" },
      { key: "workSharePct", label: { ar: "حصة الشغل من Q", en: "Work share of Q" }, min: 0, max: 100, step: 5, default: 40, unit: "%" },
      { key: "pressureKPa", label: { ar: "ضغط الغاز", en: "Gas pressure" }, min: 100, max: 500, step: 10, default: 200, unit: "kPa" },
      { key: "areaCm2", label: { ar: "مساحة مكبس", en: "Bore area" }, min: 10, max: 100, step: 5, default: 50, unit: "cm²" },
    ],
    note: {
      title: { ar: "من صيانة الضواغط", en: "From compressor maintenance" },
      body: {
        ar: "ضاغط هواء كان يسخن ويقصف صماماته، والسبب بعد الفحص: تبريد أسطوانة ضعيف رفع حرارة سحب الهواء، فقلّت الكتلة الهوائية الداخلة وارتفعت حصة الطاقة الذاهبة كشغل ضخ. تتبع هنا كيف تتحول الحرارة بين ΔU و W عند تغيير الضغط والمساحة.",
        en: "A compressor ran hot and hammered its valves — the cause was weak cylinder cooling raising inlet temperature, cutting air mass and shifting energy balance. Trace how Q splits between ΔU and W as pressure and area change.",
      },
    },
    run: (v) => statusOnly(simulatePiston({ heatQ: v.heatQ ?? 600, workSharePct: v.workSharePct ?? 40, pressureKPa: v.pressureKPa ?? 200, areaCm2: v.areaCm2 ?? 50 })),
  },
  {
    id: "fluid-flow",
    discipline: "fluid-thermal",
    name: { ar: "استمرارية التدفق في الأنابيب", en: "Pipe Flow Continuity" },
    tagline: {
      ar: "A₁V₁ = A₂V₂: قلّص القطر وشاهد السرعة ورينولدز يتغير.",
      en: "A₁V₁ = A₂V₂: shrink the diameter and watch velocity & Reynolds shift.",
    },
    formulaLatex: "A_{1}v_{1} = A_{2}v_{2} = Q, \\quad Re = \\dfrac{v d}{\\nu}",
    params: [
      { key: "flowLps", label: { ar: "التدفق الثابت", en: "Constant flow rate" }, min: 0.5, max: 30, step: 0.5, default: 5, unit: "L/s" },
      { key: "diameterCm", label: { ar: "قطر الأنبوب", en: "Pipe diameter" }, min: 2, max: 10, step: 0.5, default: 5, unit: "cm" },
      { key: "viscosityCSt", label: { ar: "اللزوجة الحركية", en: "Kinematic viscosity" }, min: 0.5, max: 50, step: 0.5, default: 1, unit: "cSt" },
    ],
    note: {
      title: { ar: "من شبكات الري والصرف", en: "From irrigation & drainage networks" },
      body: {
        ar: "مزرعة استبدلت خط 4 بوصة بخط 2 بوصة لتوفير التكلفة فانخفضت التروية رغم أن المضخة تعمل. السبب بسيط كما يعرض المحاكي: نصف القطر ⇒ ربع المساحة ⇒ أربعة أضعاف السرعة، فقفز الرأس الضائع h ∝ v² وتبخر التدفق عند الرشاشات النهائية.",
        en: "A farm swapped a 4-inch line for 2-inch to save cost — half the radius means a quarter of the area, four times the velocity, and head loss ∝ v² dried the end sprinklers even though the pump kept running.",
      },
    },
    run: (v) => simulateFluidFlow({ flowLps: v.flowLps ?? 5, diameterCm: v.diameterCm ?? 5, kinematicViscosityCSt: v.viscosityCSt ?? 1 }),
  },
  {
    id: "airfoil",
    discipline: "fluid-thermal",
    name: { ar: "رفع الجنح والمقاومة", en: "Airfoil Lift & Drag" },
    tagline: {
      ar: "زاوية الهجوم ضد Cl و Cd: من القمة المثلى حتى الانهيار (Stall).",
      en: "Angle of attack vs. Cl & Cd: from the optimum up to stall.",
    },
    formulaLatex: "L = \\tfrac{1}{2}\\rho V^{2} S\\,C_{L}, \\quad D = \\tfrac{1}{2}\\rho V^{2} S\\,C_{D}",
    params: [
      { key: "aoaDeg", label: { ar: "زاوية الهجوم", en: "Angle of attack" }, min: -5, max: 20, step: 1, default: 5, unit: "°" },
      { key: "airspeedMs", label: { ar: "سرعة الهواء", en: "Airspeed" }, min: 5, max: 80, step: 5, default: 30, unit: "m/s" },
      { key: "wingAreaM2", label: { ar: "مساحة الجنح", en: "Wing area" }, min: 1, max: 30, step: 1, default: 10, unit: "m²" },
      { key: "densityKgM3", label: { ar: "كثافة الهواء", en: "Air density" }, min: 0.6, max: 1.4, step: 0.01, default: 1.225, unit: "kg/m³" },
    ],
    note: {
      title: { ar: "من ملاحظات مهندسى التوربينات", en: "From turbine engineers' observations" },
      body: {
        ar: "ال Stall ليس مفهوماً جوياً فقط: مراوح التهوية الكبيرة تفقد رفعها الديناميكي نفسه عند زوايا إمالة شديدة فيدخن المحرك تياراً بلا فائدة ضغط. المنطقة المثلى 4–8 درجات هنا — وكل درجة فوق 15 تهدر طاقة في دوامة بدل تدفق.",
        en: "Stall is not just for aircraft: big cooling fans lose useful pressure beyond steep pitch angles while burning current. The optimum band here is 4–8°; every degree past 15 buys vortices, not flow.",
      },
    },
    run: (v) => simulateAirfoil({ aoaDeg: v.aoaDeg ?? 5, airspeedMs: v.airspeedMs ?? 30, wingAreaM2: v.wingAreaM2 ?? 10, densityKgM3: round(v.densityKgM3 ?? 1.225, 2) }),
  },
  {
    id: "heat-engine",
    discipline: "fluid-thermal",
    name: { ar: "محرك كارنو الحراري", en: "Carnot Heat Engine" },
    tagline: {
      ar: "السقف النظري للكفاءة بين خزانين: η = 1 − Tc/Th.",
      en: "The theoretical efficiency ceiling between two reservoirs: η = 1 − Tc/Th.",
    },
    formulaLatex: "\\eta_{\\max} = 1 - \\dfrac{T_{c}}{T_{h}}",
    params: [
      { key: "hotK", label: { ar: "الخزان الساخن Th", en: "Hot reservoir Th" }, min: 400, max: 1200, step: 10, default: 800, unit: "K" },
      { key: "coldK", label: { ar: "الخزان البارد Tc", en: "Cold reservoir Tc" }, min: 100, max: 390, step: 10, default: 300, unit: "K" },
      { key: "heatQh", label: { ar: "الحرارة لكل دورة", en: "Heat per cycle" }, min: 10, max: 500, step: 10, default: 100, unit: "kJ" },
    ],
    note: {
      title: { ar: "من غرف غلايات المصانع", en: "From factory boiler rooms" },
      body: {
        ar: "محاولة شائعة «رفع الكفاءة»: خفض حرارة دخول المرجل كإجراء موفر، لكن النتيجة بخار رخيص الجودة يفشل في المبادلات. كارنو يشرح: الكفاءة تعتمد على الفرق النسبي بين الخزانين — ورفع Th بضبط احتراق نظيف أوفر من خفض Tc بثلاجات ضخمة.",
        en: "A common money-saving move — lowering boiler inlet temperature — ends in low-grade steam that starves heat exchangers. Carnot explains it: efficiency follows the relative gap between reservoirs; raising Th with clean combustion beats chilling Tc.",
      },
    },
    run: (v) => simulateHeatEngine({ hotK: v.hotK ?? 800, coldK: v.coldK ?? 300, heatQh: v.heatQh ?? 100 }),
  },
  {
    id: "sine-wave",
    discipline: "ac-electrical",
    name: { ar: "الموجة الجيبية للتيار المتردد", en: "AC Sine Wave" },
    tagline: {
      ar: "V(t) = Vp·sin(2πft): القمة والفعّال RMS والزمن الدوري.",
      en: "V(t) = Vp·sin(2πft): peak, RMS and period live together.",
    },
    formulaLatex: "v(t) = V_{p}\\sin(2\\pi f t), \\quad V_{rms} = \\dfrac{V_{p}}{\\sqrt{2}}",
    params: [
      { key: "peakV", label: { ar: "الجهذ القمي", en: "Peak voltage" }, min: 50, max: 400, step: 5, default: 325, unit: "V" },
      { key: "frequencyHz", label: { ar: "التردد", en: "Frequency" }, min: 1, max: 120, step: 1, default: 50, unit: "Hz" },
      { key: "cycles", label: { ar: "عدد الدورات المعروضة", en: "Displayed cycles" }, min: 1, max: 4, step: 1, default: 2, unit: "" },
    ],
    note: {
      title: { ar: "من فحص جودة التغذية", en: "From power-quality checks" },
      body: {
        ar: "مصنع اشتكى من فصل قواطع بلا حمل ظاهري، والقياس بالمذبذب كشف قمة 365 فولت بدل 325 على شبكة 230/400 — فولتات عالية تسرّع تفريغ المكثفات وتقفز على حماية الـ OV. القاعدة: لا تقرأ الملتِمِتر فقط، القمة تخبر ما لا يقوله.",
        en: "A plant kept tripping breakers with no visible load; scope showed 365 V peak on a 230/400 grid. High peaks age capacitors and skate past OV protection. Never trust the multimeter alone — the peak tells the rest.",
      },
    },
    run: (v) => statusOnly(simulateSineWave({ peakV: v.peakV ?? 325, frequencyHz: v.frequencyHz ?? 50, cycles: v.cycles ?? 2 })),
  },
  {
    id: "transformer",
    discipline: "ac-electrical",
    name: { ar: "المحول الكهربائي (نواة E-I)", en: "Transformer (E-I Core)" },
    tagline: {
      ar: "نسبة اللفات تحكم الجهذ والتيار: Ns/Np = Vs/Vp = Ip/Is.",
      en: "Turns ratio rules voltage & current: Ns/Np = Vs/Vp = Ip/Is.",
    },
    formulaLatex: "\\dfrac{V_{s}}{V_{p}} = \\dfrac{N_{s}}{N_{p}}, \\quad \\Phi = \\dfrac{V_{p}}{4.44\\,f\\,N_{p}}",
    params: [
      { key: "turnsPrimary", label: { ar: "لفات الابتدائي Np", en: "Primary turns Np" }, min: 100, max: 2000, step: 50, default: 800, unit: "" },
      { key: "turnsSecondary", label: { ar: "لفات الثانوي Ns", en: "Secondary turns Ns" }, min: 25, max: 2000, step: 25, default: 100, unit: "" },
      { key: "voltagePrimaryV", label: { ar: "جهذ الابتدائي", en: "Primary voltage" }, min: 24, max: 400, step: 12, default: 230, unit: "V" },
      { key: "loadCurrentA", label: { ar: "حمل الثانوي", en: "Secondary load" }, min: 0, max: 30, step: 0.5, default: 8, unit: "A" },
      { key: "frequencyHz", label: { ar: "تردد الشبكة", en: "Line frequency" }, min: 50, max: 60, step: 5, default: 50, unit: "Hz" },
    ],
    note: {
      title: { ar: "من ورش لف المحولات", en: "From transformer winding shops" },
      body: {
        ar: "عميل طلب محول 230/24 لشاحن بطاريات، وبعد شهر عاد ساخناً ومتقشراً. القياس أظهر فيضاً أقل من التصميم لأن عدد لفات الابتدائي قلل لوفرة سلك — الفيض الناقص يعني تشبعاً مبكراً وتيار مغنطة مسحوب. راقب قراءة الفيض في المحاكي قبل اعتماد أي لفة مقتصدة.",
        en: "A 230/24 battery charger came back hot after a month: the winder had skimped primary turns to save wire. Reduced flux means early saturation and a hungry magnetizing current — check the flux readout before approving any cut corners.",
      },
    },
    run: (v) => statusOnly(simulateTransformer({ turnsPrimary: v.turnsPrimary ?? 800, turnsSecondary: v.turnsSecondary ?? 100, voltagePrimaryV: v.voltagePrimaryV ?? 230, loadCurrentA: v.loadCurrentA ?? 8, frequencyHz: v.frequencyHz ?? 50 })),
  },
  {
    id: "lissajous",
    discipline: "ac-electrical",
    name: { ar: "أشكال ليساجو (المذبذب XY)", en: "Lissajous Figures (XY Scope)" },
    tagline: {
      ar: "إشارتان عموديتان على الشاشة: نسبة الترددات وفرق الطور مرسومتان.",
      en: "Two orthogonal signals drawn: frequency ratio and phase made visible.",
    },
    formulaLatex: "x = A\\sin(a t + \\varphi), \\quad y = B\\sin(b t)",
    params: [
      { key: "freqA", label: { ar: "تردد القناة X", en: "X frequency a" }, min: 1, max: 10, step: 1, default: 3, unit: "" },
      { key: "freqB", label: { ar: "تردد القناة Y", en: "Y frequency b" }, min: 1, max: 10, step: 1, default: 2, unit: "" },
      { key: "phaseDeg", label: { ar: "فرق الطور", en: "Phase shift" }, min: 0, max: 360, step: 15, default: 90, unit: "°" },
      { key: "ampA", label: { ar: "سعة X", en: "Amplitude A" }, min: 0.1, max: 1.5, step: 0.1, default: 1, unit: "" },
      { key: "ampB", label: { ar: "سعة Y", en: "Amplitude B" }, min: 0.1, max: 1.5, step: 0.1, default: 1, unit: "" },
    ],
    note: {
      title: { ar: "من معايرة أجهزة المختبرات", en: "From lab instrument calibration" },
      body: {
        ar: "طريقة ليساجو أرخص كاشف فرق تردد في المختبر: موجة مرجعية وموجة مجهولة على وضع XY، وعدد الأنصاف العلوية مقابل الجانبية يعطيك النسبة فوراً دون عداد تردد. المنحنى المغلق يعني النسب صحيحة وثابتة — أي انزلاق بصري إنذار مبكر بانحراف مذبذب.",
        en: "Lissajous is the cheapest frequency-difference detector: reference + unknown in XY mode, lobes top vs. side give the ratio without a counter. A closed curve means stable ratio; visual drift is early evidence of an oscillator wandering.",
      },
    },
    run: (v) => statusOnly(simulateLissajous({ freqA: v.freqA ?? 3, freqB: v.freqB ?? 2, phaseDeg: v.phaseDeg ?? 90, ampA: v.ampA ?? 1, ampB: v.ampB ?? 1 })),
  },
];

export function findSim(id: string): SimDefinition | undefined {
  return SIM_REGISTRY.find((sim) => sim.id === id);
}

export function simsByDiscipline(discipline: string): readonly SimDefinition[] {
  return SIM_REGISTRY.filter((sim) => sim.discipline === discipline);
}

/** Default slider values for a simulator (registry-driven). */
export function defaultValues(sim: SimDefinition): Record<string, number> {
  const values: Record<string, number> = {};
  for (const param of sim.params) values[param.key] = param.default;
  return values;
}
