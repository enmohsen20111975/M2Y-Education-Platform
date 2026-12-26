/**
 * Smart cross-linking of the 22 academy courses to the live platform tools
 * (S1-OPERA wave). Every href below points at a real, verified M2Y route:
 * the engineering tool pages (/engineering/simulators*, /engineering/
 * equations, /engineering/pipelines, /engineering/scientific), the dedicated
 * calculator pages served by /engineering/[slug] (slugs resolved through the
 * canonical calculator registry), the free-tools hub, the school labs, and
 * the CMRP certification. Zero dead links is a hard acceptance criterion —
 * tests/s1-opera-academy-depth.test.ts re-verifies every href against the
 * actual src/app route tree on every run.
 */

export const COURSE_CROSSLINK_KINDS = [
  "simulator",
  "calculator",
  "equations",
  "pipeline",
  "lab",
  "free-tool",
  "certification",
] as const;
export type CourseCrossLinkKind = (typeof COURSE_CROSSLINK_KINDS)[number];

export interface CourseCrossLink {
  /** Internal route — must exist in src/app (static or calculator slug). */
  href: string;
  kind: CourseCrossLinkKind;
  labelAr: string;
  labelEn: string;
}

/** Dedicated calculator slugs referenced below (verified against the registry). */
const CALCULATOR_HREFS = [
  "/engineering/voltage-drop",
  "/engineering/three-phase-power",
  "/engineering/transformer-sizing",
  "/engineering/power-factor-correction",
  "/engineering/cable-fault-current",
  "/engineering/shaft-torque-power",
  "/engineering/bearing-l10-life",
  "/engineering/gear-train",
  "/engineering/belt-pulley-drive",
  "/engineering/pump-power",
  "/engineering/pump-npsha",
  "/engineering/pipe-head-loss",
  "/engineering/orifice-flow",
  "/engineering/hydraulic-cylinder",
  "/engineering/rc-beam-bending",
  "/engineering/concrete-mix-volume",
  "/engineering/cooling-load",
  "/engineering/duct-sizing",
  "/engineering/mtbf-reliability",
  "/engineering/oee-calculator",
] as const;

function link(href: string, kind: CourseCrossLinkKind, labelAr: string, labelEn: string): CourseCrossLink {
  return { href, kind, labelAr, labelEn };
}

const SIM_ELECTRICAL = link("/engineering/simulators", "simulator", "محاكي الدوائر الكهربائية DC التفاعلي", "Electrical DC Simulator");
const SIM_HYDRAULIC = link("/engineering/simulators", "simulator", "محاكي الشبكات الهيدروليكية (تبويب)", "Hydraulic Network Simulator (tab)");
const SIM_LOGIC = link("/engineering/simulators/logic", "simulator", "محاكي البوابات المنطقية الرقمية", "Digital Logic Gate Simulator");
const SIM_PLC = link("/engineering/simulators/plc", "simulator", "محاكي PLC والسلم المنطقي", "PLC & Ladder Logic Simulator");
const EQ = link("/engineering/equations", "equations", "موسوعة المعادلات الهندسية (298 معادلة)", "Engineering Equations Encyclopedia (298)");
const PIPE = link("/engineering/pipelines", "pipeline", "خطوط الحساب الهندسية والجداول المرجعية", "Engineering Calculation Pipelines & Tables");
const SCI = link("/engineering/scientific", "free-tool", "المحطة العلمية: حاسبة ومحول وحدات ومختبر كيمياء", "Scientific Station: Calc + Units + Chemistry Lab");
const DIAGRAM = link("/free-tools/diagram-studio", "free-tool", "استوديو المخططات الهندسية وقوالبها", "Engineering Diagram Studio & Templates");
const REPORT = link("/free-tools/report-builder", "free-tool", "منشئ التقارير التفاعلية (BI)", "Visual BI Report Builder");
const DATA = link("/free-tools/data-analyzer", "free-tool", "محلل البيانات المجاني (CSV)", "Free Data Analyzer (CSV)");
const MOTION_LAB = link("/school/labs/motion-lab", "lab", "مختبر الحركة التفاعلي", "Interactive Motion Lab");
const MATRIX_LAB = link("/school/labs/matrix-solver", "lab", "حلّال المصفوفات والمحددات", "Matrix & Determinant Solver");
const PLOT_LAB = link("/school/labs/function-plotter", "lab", "رسام الدوال والمنحنيات", "Function Plotter Lab");
const SCHOOL_SIMS = link("/school/labs/simulations", "lab", "محاكيات الفيزياء التفاعلية", "Interactive Physics Simulations");
const CMRP = link("/certifications/cmrp", "certification", "شهادة CMRP لإدارة أصول الصيانة", "CMRP Maintenance & Reliability Certification");

const CALC: Record<string, CourseCrossLink> = {
  "voltage-drop": link("/engineering/voltage-drop", "calculator", "حاسبة هبوط الجهد في الكابلات", "Cable Voltage-Drop Calculator"),
  "three-phase-power": link("/engineering/three-phase-power", "calculator", "حاسبة القدرة ثلاثية الأطوار", "Three-Phase Power Calculator"),
  "transformer-sizing": link("/engineering/transformer-sizing", "calculator", "حاسبة انتقاء المحول kVA", "Transformer Sizing Calculator"),
  "power-factor-correction": link("/engineering/power-factor-correction", "calculator", "حاسبة تصحيح معامل القدرة", "Power-Factor Correction Calculator"),
  "cable-fault-current": link("/engineering/cable-fault-current", "calculator", "حاسبة تيار القصر للكابل", "Cable Fault-Current Calculator"),
  "shaft-torque-power": link("/engineering/shaft-torque-power", "calculator", "حاسبة عزم وقدرة عمود الدوران", "Shaft Torque & Power Calculator"),
  "bearing-l10-life": link("/engineering/bearing-l10-life", "calculator", "حاسبة عمر المحمل L10", "Bearing L10 Life Calculator"),
  "gear-train": link("/engineering/gear-train", "calculator", "حاسبة عجلات التروس", "Gear Train Calculator"),
  "belt-pulley-drive": link("/engineering/belt-pulley-drive", "calculator", "حاسبة نقل الحركة بالسيور", "Belt & Pulley Drive Calculator"),
  "pump-power": link("/engineering/pump-power", "calculator", "حاسبة قدرة المضخات والمحركات", "Pump Power Calculator"),
  "pump-npsha": link("/engineering/pump-npsha", "calculator", "حاسبة ضغط الشفط NPSHa", "NPSHa Calculator"),
  "pipe-head-loss": link("/engineering/pipe-head-loss", "calculator", "حاسبة فقد الرأس (دارسي–فايسباخ)", "Pipe Head-Loss (Darcy–Weisbach) Calculator"),
  "orifice-flow": link("/engineering/orifice-flow", "calculator", "حاسبة التدفق عبر الأوريفيس", "Orifice Flow Calculator"),
  "hydraulic-cylinder": link("/engineering/hydraulic-cylinder", "calculator", "حاسبة الأسطوانة الهيدروليكية", "Hydraulic Cylinder Calculator"),
  "rc-beam-bending": link("/engineering/rc-beam-bending", "calculator", "حاسبة كمرة الخرسانة المسلحة", "RC Beam Bending Calculator"),
  "concrete-mix-volume": link("/engineering/concrete-mix-volume", "calculator", "حاسبة حجم الخرسانة ومواد الخلط", "Concrete Mix Volume Calculator"),
  "cooling-load": link("/engineering/cooling-load", "calculator", "حاسبة أحمال التبريد", "Cooling Load Calculator"),
  "duct-sizing": link("/engineering/duct-sizing", "calculator", "حاسبة مقاسات الدكت", "Duct Sizing Calculator"),
  "mtbf-reliability": link("/engineering/mtbf-reliability", "calculator", "حاسبة الموثوقية MTBF", "MTBF Reliability Calculator"),
  "oee-calculator": link("/engineering/oee-calculator", "calculator", "حاسبة الكفاءة الكلية OEE", "OEE Calculator"),
} as const;

/** The 22-course mapping — every course has 2–4 verified live-tool links. */
export const COURSE_CROSSLINKS: Readonly<Record<string, readonly CourseCrossLink[]>> = {
  "electrical-circuits": [SIM_ELECTRICAL, CALC["voltage-drop"], CALC["three-phase-power"], EQ],
  electronics: [SCI, EQ, SIM_ELECTRICAL],
  "digital-logic-design": [SIM_LOGIC, SIM_PLC, DIAGRAM],
  "control-systems": [SIM_PLC, SIM_HYDRAULIC, EQ],
  "engineering-physics": [SCI, MOTION_LAB, PLOT_LAB, SCHOOL_SIMS],
  "engineering-chemistry": [SCI, EQ],
  "engineering-economics-management": [REPORT, DATA, CMRP],
  "engineering-mechanics": [CALC["shaft-torque-power"], MOTION_LAB, MATRIX_LAB, EQ],
  "mechanics-of-materials": [CALC["rc-beam-bending"], CALC["shaft-torque-power"], EQ],
  "structural-analysis": [CALC["rc-beam-bending"], CALC["concrete-mix-volume"], PIPE],
  "geotechnical-engineering": [PIPE, CALC["concrete-mix-volume"], EQ],
  "transportation-engineering": [DATA, REPORT, EQ],
  surveying: [SCI, DATA, MATRIX_LAB],
  "fluid-mechanics": [SIM_HYDRAULIC, CALC["pipe-head-loss"], CALC["pump-power"], PIPE],
  "hydraulics-and-hydrology": [SIM_HYDRAULIC, CALC["pipe-head-loss"], CALC["pump-npsha"], CALC["orifice-flow"]],
  thermodynamics: [CALC["cooling-load"], CALC["pump-power"], SCI, EQ],
  "heat-transfer": [CALC["cooling-load"], CALC["duct-sizing"], EQ, PIPE],
  "machine-design": [CALC["bearing-l10-life"], CALC["gear-train"], CALC["belt-pulley-drive"], CALC["shaft-torque-power"]],
  "mechanical-engineering-design": [CALC["shaft-torque-power"], CALC["bearing-l10-life"], CALC["oee-calculator"], REPORT],
  "mechanical-vibrations": [MOTION_LAB, CALC["gear-train"], CALC["mtbf-reliability"], EQ],
  "materials-science": [DIAGRAM, SCI, EQ],
  "environmental-engineering": [CALC["pump-power"], DATA, SCI, PIPE],
};

/** Cross-links of one course; throws loudly on an unregistered slug. */
export function getCourseCrossLinks(slug: string): readonly CourseCrossLink[] {
  const links = COURSE_CROSSLINKS[slug];
  if (!links || links.length === 0) {
    throw new Error(`No live-tool cross-links registered for academy course "${slug}".`);
  }
  return links;
}

/** Count of live-tool links for one course (0 for unknown slugs). */
export function countCourseCrossLinks(slug: string): number {
  return COURSE_CROSSLINKS[slug]?.length ?? 0;
}

/** Flat list of every referenced calculator href (diagnostics/tests). */
export function listReferencedCalculatorHrefs(): readonly string[] {
  return CALCULATOR_HREFS;
}
