/**
 * Electrical pipelines C (ENG-PIPELINES-AND-ACADEMY): Motor Starter Sizing +
 * Cable & Breaker Selection — harvested from the staged engineering corpus.
 */

import type { EngineeringPipeline, PipelineInputOption } from "./types";
import {
  lookupCableAmpacity,
  lookupCableImpedance,
  lookupMotorCode,
  lookupTransformerImpedance,
  routeMethodMultiplier,
  selectCableSize,
  selectMCCBSize,
} from "./electrical-data";

const opt = (value: string | number, label: string, labelAr: string): PipelineInputOption => ({ value, label, labelAr });

// ─────────────────────────── Pipeline: Motor Starter Sizing ────────────────

export const motorStarterSizing: EngineeringPipeline = {
  id: "motor-starter-sizing",
  nameAr: "تكييس ملحقات تشغيل المحركات",
  nameEn: "Motor Starter Sizing",
  descriptionAr:
    "تكييس مكونات مشغل المحرك وفق NEC 430-52: التيار الاسمي، تيار البدء من كود NEMA، الصمامات، الكونتاكتورات، وإعدادات الإصلاح الزائد لـ DOL و Star-Delta.",
  domain: "electrical",
  difficulty: "intermediate",
  estimatedTimeAr: "10–15 دقيقة",
  icon: "⚙️",
  steps: [
    {
      stepNumber: 1,
      nameAr: "بيانات المحرك",
      nameEn: "Motor Data",
      descriptionAr:
        "لوحة بيانات المحرك: القدرة بالحصان، كود NEMA للقفل، الكفاءة والسرعة ومعامل القدرة والجهد ونوع المشغل.",
      standardRef: "NEC 430-52",
      formulaDisplay: [
        "kW = HP × 0.746",
        "FLC = kW / (√3 × V × PF × η)  (ثلاثي)",
        "I_start = kVA/HP × HP × 1000 / (√3 × V)  (÷3 لستار-دلتا)",
        "T = (kW × 9550) / RPM",
      ],
      inputs: [
        { name: "phase", labelAr: "عدد الأطوار", labelEn: "Phase", unit: "", type: "select", options: [opt("1-phase", "1-Phase", "أحادي"), opt("3-phase", "3-Phase", "ثلاثي")], default: "3-phase", required: true, helpAr: "توصيلة المحرك" },
        { name: "motorSize_HP", labelAr: "قدرة المحرك", labelEn: "Motor Size", unit: "HP", type: "number", min: 0.5, max: 500, default: 10, required: true, helpAr: "1 HP ≈ 0.746 kW" },
        { name: "motorCode", labelAr: "كود NEMA", labelEn: "NEMA Code Letter", unit: "", type: "select", options: ["A", "B", "C", "D", "E", "F", "G", "H", "J", "K", "L", "M", "N", "P", "R", "S", "T", "U", "V"].map((c) => opt(c, c, c)), default: "G", required: true, helpAr: "يحدد kVA/HP للقفل من لوحة المحرك" },
        { name: "motorEfficiency", labelAr: "كفاءة المحرك", labelEn: "Motor Efficiency", unit: "", type: "number", min: 0.5, max: 1.0, default: 1, required: true, helpAr: "استخدم 1.0 إن كانت مجهولة أو 0.88–0.95 نموذجياً" },
        { name: "motorRPM", labelAr: "سرعة المحرك", labelEn: "Motor Speed", unit: "RPM", type: "number", min: 300, max: 3600, default: 600, required: true, helpAr: "تؤثر في العزم الاسمي" },
        { name: "systemPF", labelAr: "معامل قدرة النظام", labelEn: "System Power Factor", unit: "", type: "number", min: 0.5, max: 1.0, default: 0.8, required: true, helpAr: "معامل قدرة التشغيل" },
        { name: "systemVoltage_V", labelAr: "جهد النظام", labelEn: "System Voltage", unit: "V", type: "number", min: 100, max: 1000, default: 415, required: true, helpAr: "الجهد بين الخطوط" },
        { name: "starterType", labelAr: "نوع المشغل", labelEn: "Starter Type", unit: "", type: "select", options: [opt("DOL", "DOL", "مباشر DOL"), opt("Star-Delta", "Star-Delta", "ستار-دلتا")], default: "DOL", required: true, helpAr: "ستار-دلتا يخفض تيار البدء إلى الثلث" },
        { name: "olRelayPosition", labelAr: "موضع ريليه الحمل الزائد", labelEn: "OL Relay Position", unit: "", type: "select", options: [opt("in-line", "In-line", "في الخط"), opt("in-winding", "In-winding", "داخل اللفات")], default: "in-line", required: true, helpAr: "داخل اللفات يقيس تيار الطور (ستار-دلتا فقط)" },
      ],
      outputs: [
        { name: "motor_kW", labelAr: "قدرة المحرك (kW)", labelEn: "Motor Rated Power", unit: "kW", precision: 2 },
        { name: "torque_Nm", labelAr: "العزم الاسمي", labelEn: "Rated Torque", unit: "N·m", precision: 2 },
        { name: "lockRotor_kVA_HP", labelAr: "kVA/HP عند القفل", labelEn: "Lock Rotor kVA/HP", unit: "kVA/HP", precision: 2 },
        { name: "lockRotor_kVA", labelAr: "kVA عند القفل", labelEn: "Lock Rotor kVA", unit: "kVA", precision: 2 },
        { name: "fullLoadCurrent_A", labelAr: "تيار الحمل الكامل FLC", labelEn: "Full-Load Current", unit: "A", precision: 2 },
        { name: "startingCurrent_A", labelAr: "تيار البدء", labelEn: "Starting Current", unit: "A", precision: 2 },
      ],
      calculate(inp) {
        const HP = Number(inp.motorSize_HP);
        const kW = HP * 0.746;
        const rpm = Number(inp.motorRPM);
        const pf = Number(inp.systemPF);
        const eff = Number(inp.motorEfficiency);
        const V = Number(inp.systemVoltage_V);
        const is3phase = inp.phase === "3-phase";
        const starterType = String(inp.starterType);
        const torque = (kW * 9550) / rpm;
        const motorCodeData = lookupMotorCode(String(inp.motorCode));
        const FLC = is3phase
          ? (kW * 1000) / (Math.sqrt(3) * V * pf * eff)
          : (kW * 1000) / (V * pf * eff);
        const lockRotorI = (motorCodeData.typical_kVA_HP * HP * 1000) / (is3phase ? Math.sqrt(3) * V : V);
        const startingI = starterType === "Star-Delta" ? lockRotorI / 3 : lockRotorI;
        return {
          motor_kW: Math.round(kW * 100) / 100,
          torque_Nm: Math.round(torque * 100) / 100,
          lockRotor_kVA_HP: motorCodeData.typical_kVA_HP,
          lockRotor_kVA: Math.round(motorCodeData.typical_kVA_HP * HP * 100) / 100,
          fullLoadCurrent_A: Math.round(FLC * 100) / 100,
          startingCurrent_A: Math.round(startingI * 100) / 100,
        };
      },
    },
    {
      stepNumber: 2,
      nameAr: "تكييس مكونات المشغل",
      nameEn: "Starter Component Sizing",
      descriptionAr:
        "الصمامات وفق NEC 430-52 (حد 175% للزمنية)، الكونتاكتور الرئيسي وستار/دلتا، وإعداد ريليه الحمل الزائد حسب موضعه.",
      standardRef: "NEC 430-52",
      formulaDisplay: [
        "الصمامة ≤ 175% × FLC (زمنية)",
        "كونتاكتور رئيسي ≥ FLC (DOL) أو ≥ FLC (ستار-دلتا)",
        "كونتاكتور ستار ≈ 0.58 × FLC",
        "إعداد OL = 105% × FLC (في الخط) أو 105% × (FLC/√3) (داخل اللفات)",
      ],
      inputs: [
        { name: "fullLoadCurrent_A", labelAr: "تيار الحمل الكامل", labelEn: "Full-Load Current", unit: "A", type: "number", min: 0.1, max: 5000, required: true, helpAr: "من الخطوة 1", fromPreviousStep: "fullLoadCurrent_A" },
        { name: "startingCurrent_A", labelAr: "تيار البدء", labelEn: "Starting Current", unit: "A", type: "number", min: 0.1, max: 50000, required: true, helpAr: "من الخطوة 1", fromPreviousStep: "startingCurrent_A" },
        { name: "starterType", labelAr: "نوع المشغل", labelEn: "Starter Type", unit: "", type: "select", options: [opt("DOL", "DOL", "مباشر"), opt("Star-Delta", "Star-Delta", "ستار-دلتا")], default: "DOL", required: true, helpAr: "من الخطوة 1" },
        { name: "olRelayPosition", labelAr: "موضع ريليه الحمل الزائد", labelEn: "OL Relay Position", unit: "", type: "select", options: [opt("in-line", "In-line", "في الخط"), opt("in-winding", "In-winding", "داخل اللفات")], default: "in-line", required: true, helpAr: "من الخطوة 1" },
      ],
      outputs: [
        { name: "fuseSize_A", labelAr: "قيمة الصمامة", labelEn: "Fuse Rating", unit: "A", precision: 0 },
        { name: "mainContactor_A", labelAr: "الكونتاكتور الرئيسي", labelEn: "Main Contactor", unit: "A", precision: 1 },
        { name: "starContactor_A", labelAr: "كونتاكتور الستار", labelEn: "Star Contactor", unit: "A", precision: 1 },
        { name: "deltaContactor_A", labelAr: "كونتاكتور الدلتا", labelEn: "Delta Contactor", unit: "A", precision: 1 },
        { name: "olRelaySetting_A", labelAr: "إعداد ريليه الحمل الزائد", labelEn: "OL Relay Setting", unit: "A", precision: 2 },
        { name: "olRelayRange", labelAr: "نطاق ريليه الحمل الزائد", labelEn: "OL Relay Range", unit: "A", precision: 0 },
      ],
      calculate(inp) {
        const FLC = Number(inp.fullLoadCurrent_A);
        const starterType = String(inp.starterType);
        const olPosition = String(inp.olRelayPosition);
        const fuseSize = selectMCCBSize(Math.ceil(FLC * 1.75));
        const r2 = (v: number) => Math.round(v * 100) / 100;
        if (starterType === "DOL") {
          return {
            fuseSize_A: fuseSize,
            mainContactor_A: selectMCCBSize(Math.ceil(FLC)),
            starContactor_A: 0,
            deltaContactor_A: 0,
            olRelaySetting_A: r2(FLC * 1.05),
            olRelayRange: `${r2(FLC * 0.9)}–${r2(FLC * 1.15)}`,
          };
        }
        const winding = olPosition === "in-winding" ? FLC / Math.sqrt(3) : FLC;
        return {
          fuseSize_A: fuseSize,
          mainContactor_A: selectMCCBSize(Math.ceil(FLC)),
          starContactor_A: selectMCCBSize(Math.ceil(FLC * 0.58)),
          deltaContactor_A: selectMCCBSize(Math.ceil(FLC)),
          olRelaySetting_A: r2(winding * 1.05),
          olRelayRange: `${r2(winding * 0.9)}–${r2(winding * 1.15)}`,
        };
      },
    },
  ],
};

// ─────────────────────── Pipeline: Cable & Breaker Selection ───────────────

export const cableBreakerSelection: EngineeringPipeline = {
  id: "cable-breaker-selection",
  nameAr: "اختيار الكابل والقاطع المتكامل",
  nameEn: "Cable & Breaker Selection",
  descriptionAr:
    "سلسلة اختيار متكاملة وفق IEC 60364 والكود المصري: تيار التصميم، معاملات التصحيح وممانعة المحول، ثم اختيار الكابل والقاطع مع فحص الهبوط والقصر.",
  domain: "electrical",
  difficulty: "advanced",
  estimatedTimeAr: "15–20 دقيقة",
  icon: "🔌",
  steps: [
    {
      stepNumber: 1,
      nameAr: "بيانات الحمل والمسار",
      nameEn: "Load & Route Data",
      descriptionAr:
        "القدرة ومعامل القدرة والجهد وطول الخط ونوع العزل وطريقة التركيب — لاستخراج تيار التصميم.",
      standardRef: "IEC 60364 / Egyptian Code",
      formulaDisplay: ["I_b = P / (√3 × V_kV × PF)", "S = P / PF"],
      inputs: [
        { name: "voltage_kV", labelAr: "جهد النظام (kV)", labelEn: "System Voltage", unit: "kV", type: "number", min: 0.1, max: 35, default: 0.38, required: true, helpAr: "0.38 kV = 380 فولت" },
        { name: "load_kW", labelAr: "الحمل الموصل", labelEn: "Connected Load", unit: "kW", type: "number", min: 0.1, max: 5000, default: 50, required: true, helpAr: "إجمالي القدرة الفعلية بالكيلوواط" },
        { name: "powerFactor", labelAr: "معامل القدرة", labelEn: "Power Factor", unit: "", type: "number", min: 0.5, max: 1.0, default: 0.8, required: true, helpAr: "معامل قدرة الحمل" },
        { name: "length_m", labelAr: "طول الكابل", labelEn: "Cable Length", unit: "m", type: "number", min: 1, max: 5000, default: 60, required: true, helpAr: "الطول ذهاباً" },
        { name: "insulation", labelAr: "نوع العزل", labelEn: "Cable Insulation", unit: "", type: "select", options: [opt("PVC", "PVC (70°C)", "PVC (70°م)"), opt("XLPE", "XLPE (90°C)", "XLPE (90°م)")], default: "PVC", required: true, helpAr: "مادة العزل" },
        { name: "installation", labelAr: "طريقة التركيب", labelEn: "Installation Method", unit: "", type: "select", options: [opt("ground", "Direct in ground", "مباشرة في الأرض"), opt("ducts", "In ducts", "داخل مواسير"), opt("air", "In air (tray)", "في الهواء (صينية)")], default: "air", required: true, helpAr: "وفق IEC 60364-5-52" },
      ],
      outputs: [
        { name: "Ib", labelAr: "تيار التصميم I_b", labelEn: "Design Current", unit: "A", precision: 2 },
        { name: "load_kVA", labelAr: "الحمل الظاهري", labelEn: "Apparent Load", unit: "kVA", precision: 2 },
      ],
      calculate(inp) {
        const load = Number(inp.load_kW);
        const pf = Number(inp.powerFactor);
        const V_kV = Number(inp.voltage_kV);
        return {
          Ib: Math.round((load / (Math.sqrt(3) * V_kV * pf)) * 100) / 100,
          load_kVA: Math.round((load / pf) * 100) / 100,
        };
      },
    },
    {
      stepNumber: 2,
      nameAr: "معاملات التصحيح وبيانات المحول",
      nameEn: "Correction & Transformer Data",
      descriptionAr:
        "تجميع معاملات التصحيح C_a × C_g × C_f × C_i والكابلات المتوازية، مع ممانعة المحول المغذي لحساب القصر.",
      standardRef: "IEC 60364 / IEC 60076-5",
      formulaDisplay: ["CF = C_a × C_g × C_f × C_i", "I_t = I_b / (CF × الكابلات)", "Z% وفق IEC 60076-5 حسب قدرة المحول"],
      inputs: [
        { name: "Ib", labelAr: "تيار التصميم I_b", labelEn: "Design Current", unit: "A", type: "number", min: 0.1, max: 5000, required: true, helpAr: "من الخطوة 1", fromPreviousStep: "Ib" },
        { name: "transformer_kVA", labelAr: "قدرة المحول المغذي", labelEn: "Upstream Transformer", unit: "kVA", type: "number", min: 50, max: 5000, default: 1000, required: true, helpAr: "لحساب قصر الدائرة" },
        { name: "noOfParallelCables", labelAr: "عدد الكابلات المتوازية", labelEn: "Parallel Cables", unit: "", type: "number", min: 1, max: 10, default: 1, required: true, helpAr: "لكل طور" },
        { name: "ambientTempFactor", labelAr: "معامل الحرارة C_a", labelEn: "Ambient Factor", unit: "", type: "number", min: 0.5, max: 1.5, default: 1, required: true, helpAr: "1.0 عند 30°م (جدول B.52.14)" },
        { name: "groupingFactor", labelAr: "معامل التجميع C_g", labelEn: "Grouping Factor", unit: "", type: "number", min: 0.5, max: 1.0, default: 0.91, required: true, helpAr: "جدول B.52.17" },
        { name: "cf", labelAr: "معامل التربة C_f", labelEn: "Soil Factor", unit: "", type: "number", min: 0.5, max: 1.0, default: 1, required: true, helpAr: "1.0 لتربة عادية" },
        { name: "ci", labelAr: "معامل العزل الحراري C_i", labelEn: "Thermal Insulation Factor", unit: "", type: "number", min: 0.5, max: 1.0, default: 1, required: true, helpAr: "1.0 بلا عزل حراري" },
        { name: "upstreamVD_pct", labelAr: "هبوط الجهد في المنبع", labelEn: "Upstream Voltage Drop", unit: "%", type: "number", min: 0, max: 5, default: 0, required: true, helpAr: "0% إن لم يعرف" },
      ],
      outputs: [
        { name: "CF", labelAr: "معامل التصحيح المشترك CF", labelEn: "Combined Correction Factor", unit: "", precision: 4 },
        { name: "It", labelAr: "التيار الجدولي المطلوب I_t", labelEn: "Required Tabulated Current", unit: "A", precision: 2 },
        { name: "transformerImpedance_pct", labelAr: "ممانعة المحول %", labelEn: "Transformer Impedance", unit: "%", precision: 2 },
      ],
      calculate(inp) {
        const Ib = Number(inp.Ib);
        const CF = Number(inp.ambientTempFactor) * Number(inp.groupingFactor) * Number(inp.cf) * Number(inp.ci);
        const It = Ib / (CF * Math.max(Number(inp.noOfParallelCables), 1));
        return {
          CF: Math.round(CF * 10000) / 10000,
          It: Math.round(It * 100) / 100,
          transformerImpedance_pct: lookupTransformerImpedance(Number(inp.transformer_kVA)),
        };
      },
    },
    {
      stepNumber: 3,
      nameAr: "النتائج والاستيفاء الشامل",
      nameEn: "Results & Compliance",
      descriptionAr:
        "اختيار مقطع الكابل وقاطع الحماية، فحص الهبوط الكلي، و التيار اللحظي للقصر والفحص الأديباتيكي.",
      standardRef: "IEC 60364 / IEC 60076-5",
      formulaDisplay: [
        "I_z = I_z0 × CF × الكابلات ≥ I_b",
        "VD = √3 × I_b × L × (R·cosφ + X·sinφ) / (الكابلات × 1000) ≤ 2.5% (مع المنبع)",
        "I_sc = FLA_المحول / (Z% / 100)",
        "S_min = I_sc × √t / k",
      ],
      inputs: [
        { name: "Ib", labelAr: "تيار التصميم I_b", labelEn: "Design Current", unit: "A", type: "number", min: 0.1, max: 5000, required: true, helpAr: "من الخطوة 1", fromPreviousStep: "Ib" },
        { name: "It", labelAr: "التيار الجدولي المطلوب I_t", labelEn: "Required Tabulated Current", unit: "A", type: "number", min: 0.1, max: 5000, required: true, helpAr: "من الخطوة 2", fromPreviousStep: "It" },
        { name: "CF", labelAr: "معامل التصحيح المشترك", labelEn: "Combined Correction Factor", unit: "", type: "number", min: 0.1, max: 2, required: true, helpAr: "من الخطوة 2", fromPreviousStep: "CF" },
        { name: "transformer_kVA", labelAr: "قدرة المحول", labelEn: "Transformer Rating", unit: "kVA", type: "number", min: 50, max: 5000, default: 1000, required: true, helpAr: "قدرة المحول" },
        { name: "transformerImpedance_pct", labelAr: "ممانعة المحول %", labelEn: "Transformer Impedance", unit: "%", type: "number", min: 1, max: 15, required: true, helpAr: "من الخطوة 2", fromPreviousStep: "transformerImpedance_pct" },
        { name: "voltage_kV", labelAr: "جهد النظام (kV)", labelEn: "System Voltage", unit: "kV", type: "number", min: 0.1, max: 35, default: 0.38, required: true, helpAr: "من الخطوة 1" },
        { name: "powerFactor", labelAr: "معامل القدرة", labelEn: "Power Factor", unit: "", type: "number", min: 0.5, max: 1.0, default: 0.8, required: true, helpAr: "من الخطوة 1" },
        { name: "length_m", labelAr: "طول الكابل", labelEn: "Cable Length", unit: "m", type: "number", min: 1, max: 5000, default: 60, required: true, helpAr: "من الخطوة 1" },
        { name: "noOfParallelCables", labelAr: "الكابلات المتوازية", labelEn: "Parallel Cables", unit: "", type: "number", min: 1, max: 10, default: 1, required: true, helpAr: "من الخطوة 2" },
        { name: "insulation", labelAr: "نوع العزل", labelEn: "Cable Insulation", unit: "", type: "select", options: [opt("PVC", "PVC (k=115)", "PVC (k=115)"), opt("XLPE", "XLPE (k=143)", "XLPE (k=143)")], default: "PVC", required: true, helpAr: "نوع العزل" },
        { name: "installation", labelAr: "طريقة التركيب", labelEn: "Installation Method", unit: "", type: "select", options: [opt("ground", "Ground", "الأرض"), opt("ducts", "Ducts", "مواسير"), opt("air", "Air", "الهواء")], default: "air", required: true, helpAr: "طريقة التركيب" },
        { name: "upstreamVD_pct", labelAr: "هبوط المنبع", labelEn: "Upstream VD", unit: "%", type: "number", min: 0, max: 5, default: 0, required: true, helpAr: "من الخطوة 2" },
      ],
      outputs: [
        { name: "cableSize_mm2", labelAr: "المقطع المختار", labelEn: "Selected Cable Size", unit: "mm²", precision: 0 },
        { name: "cableAmpacity_A", labelAr: "السعة المصححة I_z", labelEn: "Derated Ampacity", unit: "A", precision: 1 },
        { name: "breakerRating_A", labelAr: "قيمة القاطع", labelEn: "Breaker Rating", unit: "A", precision: 0 },
        { name: "voltageDrop_V", labelAr: "هبوط الجهد", labelEn: "Voltage Drop", unit: "V", precision: 2 },
        { name: "voltageDrop_pct", labelAr: "الهبوط الكلي %", labelEn: "Total Voltage Drop %", unit: "%", precision: 2 },
        { name: "scCurrent_kA", labelAr: "تيار القصر", labelEn: "Short-Circuit Current", unit: "kA", precision: 2 },
        { name: "scMinSize_mm2", labelAr: "أصغر مقطع للقصر", labelEn: "Min CS for S.C.", unit: "mm²", precision: 1 },
        { name: "ampacity_compliant", labelAr: "I_z ≥ I_b", labelEn: "Ampacity Check", unit: "", precision: 0, isCompliance: true },
        { name: "vd_compliant", labelAr: "الهبوط ≤ 2.5%", labelEn: "VD ≤ 2.5%", unit: "", precision: 0, isCompliance: true },
        { name: "sc_compliant", labelAr: "المقطع ≥ S_min", labelEn: "S.C. Withstand", unit: "", precision: 0, isCompliance: true },
      ],
      calculate(inp) {
        const Ib = Number(inp.Ib);
        const It = Number(inp.It);
        const CF = Number(inp.CF);
        const transKVA = Number(inp.transformer_kVA);
        const Z_pct = Number(inp.transformerImpedance_pct);
        const V_LL = Number(inp.voltage_kV) * 1000;
        const pf = Number(inp.powerFactor);
        const L = Number(inp.length_m);
        const nParallel = Math.max(Number(inp.noOfParallelCables), 1);
        const insType = String(inp.insulation) as "PVC" | "XLPE";
        const instMethod = String(inp.installation);
        const upstreamVD = Number(inp.upstreamVD_pct);

        const mMult = routeMethodMultiplier(instMethod);
        const cableSize = selectCableSize(It / mMult);
        const baseAmpacity = lookupCableAmpacity(cableSize, insType);
        const deratedAmpacity = baseAmpacity * CF * nParallel;
        const breakerRating = selectMCCBSize(Math.ceil(Ib));
        const impedance = lookupCableImpedance(cableSize, "CU", insType);
        const sinPhi = Math.sqrt(1 - pf * pf);
        const vdV = (Math.sqrt(3) * Ib * L * (impedance.R * pf + impedance.X * sinPhi)) / (nParallel * 1000);
        const vdPct = (vdV / V_LL) * 100 + upstreamVD;
        const transFLA = (transKVA * 1000) / (Math.sqrt(3) * V_LL);
        const scCurrent = transFLA / (Z_pct / 100);
        const k = insType === "XLPE" ? 143 : 115;
        const scMinSize = scCurrent / k;
        return {
          cableSize_mm2: cableSize,
          cableAmpacity_A: Math.round(deratedAmpacity * 10) / 10,
          breakerRating_A: breakerRating,
          voltageDrop_V: Math.round(vdV * 100) / 100,
          voltageDrop_pct: Math.round(vdPct * 100) / 100,
          scCurrent_kA: Math.round((scCurrent / 1000) * 100) / 100,
          scMinSize_mm2: Math.round(scMinSize * 10) / 10,
          ampacity_compliant: deratedAmpacity >= Ib,
          vd_compliant: vdPct <= 2.5,
          sc_compliant: cableSize >= scMinSize,
        };
      },
    },
  ],
};
