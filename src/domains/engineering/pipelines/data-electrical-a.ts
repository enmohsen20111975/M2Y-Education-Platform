/**
 * Electrical pipelines A (ENG-PIPELINES-AND-ACADEMY): LV Cable Sizing +
 * Voltage Drop Calculator — harvested from the staged engineering corpus and
 * modernized with bilingual labels and pass/warn/fail checks.
 */

import type { EngineeringCheck, EngineeringPipeline, PipelineInputOption } from "./types";
import { ambientTempFactor, COPPER_AMPACITY_B2, groupingFactor, lookupCableImpedance, RHO_CU_70, selectCableSize } from "./electrical-data";

const opt = (value: string | number, label: string, labelAr: string): PipelineInputOption => ({ value, label, labelAr });

// ─────────────────────────── Pipeline 1: LV Cable Sizing ───────────────────

export const lvCableSizing: EngineeringPipeline = {
  id: "lv-cable-sizing",
  nameAr: "تكييس كابلات الجهد المنخفض",
  nameEn: "LV Cable Sizing",
  descriptionAr:
    "سلسلة متكاملة وفق IEC 60364: حساب تيار التصميم من الحمل، اختيار المقطع مع معاملات التصحيح، التحقق من هبوط الجهد، ثم فحص التحمل لقصر الدائرة بالمعادلة الأديباتيكية.",
  domain: "electrical",
  difficulty: "intermediate",
  estimatedTimeAr: "10–15 دقيقة",
  icon: "⚡",
  steps: [
    {
      stepNumber: 1,
      nameAr: "تحليل الحمل",
      nameEn: "Load Analysis",
      descriptionAr:
        "حساب تيار التصميم I_b من الحمل الموصل: أساس كل اختيارات الكابل والحماية اللاحقة. التيار ثلاثي الأطوار عبر √3 والأحادي عبر جهد الطور.",
      standardRef: "IEC 60364-4-43 § 433",
      formulaDisplay: [
        "I_b = S / (√3 × V_LL)  (ثلاثي الأطوار)",
        "I_b = S / V_LN  (أحادي الطور)",
        "P = S × cos φ ، Q = S × sin φ",
      ],
      inputs: [
        { name: "kva_load", labelAr: "الحمل الظاهري (kVA)", labelEn: "Apparent Load", unit: "kVA", type: "number", min: 0.1, max: 5000, default: 50, required: true, helpAr: "إجمالي الحمل الموصل بالكيلو فولت أمبير" },
        { name: "power_factor", labelAr: "معامل القدرة cos φ", labelEn: "Power Factor", unit: "", type: "number", min: 0.5, max: 1.0, default: 0.85, required: true, helpAr: "0.85 نموذجي للمحركات و 1.0 للأحمال المقاومة" },
        { name: "phase_config", labelAr: "نظام الأطوار", labelEn: "Phase Configuration", unit: "", type: "select", options: [opt("3phase", "3-Phase (400 V L-L)", "ثلاثي الأطوار (400 فولت)"), opt("1phase", "1-Phase (230 V L-N)", "أحادي الطور (230 فولت)")], default: "3phase", required: true, helpAr: "الثلاثي يستخدم جهد بين الخطوط والأحادي جهد الخط-المحايد" },
        { name: "voltage_ll", labelAr: "جهد النظام (بين الخطوط)", labelEn: "System Voltage (L-L)", unit: "V", type: "number", min: 100, max: 1000, default: 400, required: true, helpAr: "عادة 400 فولت في أنظمة IEC" },
      ],
      outputs: [
        { name: "current_a", labelAr: "تيار التصميم I_b", labelEn: "Design Current", unit: "A", precision: 1 },
        { name: "active_power_kw", labelAr: "القدرة الفعلية P", labelEn: "Active Power", unit: "kW", precision: 2 },
        { name: "reactive_power_kvar", labelAr: "القدرة غير الفعلية Q", labelEn: "Reactive Power", unit: "kVAR", precision: 2 },
      ],
      calculate(inp) {
        const S = Number(inp.kva_load);
        const pf = Number(inp.power_factor);
        const Vll = Number(inp.voltage_ll);
        const is3phase = inp.phase_config === "3phase";
        const Ib = is3phase ? (S * 1000) / (Math.sqrt(3) * Vll) : (S * 1000) / (Vll / Math.sqrt(3));
        const P = S * pf;
        const Q = S * Math.sqrt(1 - pf * pf);
        return {
          current_a: Math.round(Ib * 10) / 10,
          active_power_kw: Math.round(P * 100) / 100,
          reactive_power_kvar: Math.round(Q * 100) / 100,
        };
      },
    },
    {
      stepNumber: 2,
      nameAr: "اختيار مقطع الكابل",
      nameEn: "Cable Selection",
      descriptionAr:
        "اختيار أصغر مقطع قياسي يحمل تيار التصميم بعد معاملات تصحيح حرارة الوسط والتجميع وطريقة التركيب: I_z ≥ I_b.",
      standardRef: "IEC 60364-5-52 Table B.52.3 / B.52.14 / B.52.17",
      formulaDisplay: [
        "I_z = I_z0 × C_a × C_g × C_m",
        "I_z ≥ I_b  (شرط الاستيفاء)",
        "I_z0 المطلوب = I_b / (C_a × C_g × C_m)",
      ],
      inputs: [
        { name: "current_a", labelAr: "تيار التصميم I_b", labelEn: "Design Current", unit: "A", type: "number", min: 0.1, max: 2000, required: true, helpAr: "تيار التصميم من الخطوة 1", fromPreviousStep: "current_a" },
        { name: "installation_method", labelAr: "طريقة التركيب", labelEn: "Installation Method", unit: "", type: "select", options: [opt("B2", "B2 — Conduit in wall", "B2 — مواسير في الحائط"), opt("C", "C — Clipped direct", "C — مثبت مباشرة"), opt("E", "E — Cable tray", "E — صينية كابلات"), opt("D1", "D1 — Direct in ground", "D1 — مباشرة في الأرض")], default: "B2", required: true, helpAr: "طريقة التركيب تحدد معامل السعة الأساسي" },
        { name: "ambient_temp", labelAr: "حرارة الوسط", labelEn: "Ambient Temperature", unit: "°C", type: "number", min: -10, max: 60, default: 30, required: true, helpAr: "أعلى حرارة متوقعة في موقع الكابل" },
        { name: "num_cables", labelAr: "عدد الدوائر المجمعة", labelEn: "Grouped Circuits", unit: "", type: "number", min: 1, max: 20, default: 1, required: true, helpAr: "عدد الدوائر المحملة في نفس المواسير/الصينية" },
      ],
      outputs: [
        { name: "cable_size_mm2", labelAr: "المقطع المختار", labelEn: "Selected Cable Size", unit: "mm²", precision: 0 },
        { name: "cable_ampacity_a", labelAr: "السعة المصححة I_z", labelEn: "Derated Ampacity", unit: "A", precision: 1 },
        { name: "derating_factor", labelAr: "معامل التصحيح المشترك", labelEn: "Combined Derating", unit: "", precision: 3 },
      ],
      calculate(inp) {
        const Ib = Number(inp.current_a);
        const mMult = { B2: 1.0, C: 1.15, E: 1.2, D1: 0.9 }[String(inp.installation_method)] ?? 1.0;
        const Ca = ambientTempFactor(Number(inp.ambient_temp));
        const Cg = groupingFactor(Math.round(Number(inp.num_cables)));
        const combinedFactor = Ca * Cg * mMult;
        const selectedSize = selectCableSize(Ib / combinedFactor);
        const deratedAmpacity = (COPPER_AMPACITY_B2[selectedSize] ?? 560) * combinedFactor;
        return {
          cable_size_mm2: selectedSize,
          cable_ampacity_a: Math.round(deratedAmpacity * 10) / 10,
          derating_factor: Math.round(combinedFactor * 1000) / 1000,
        };
      },
      evaluate: (outputs): readonly EngineeringCheck[] => {
        const size = Number(outputs.cable_size_mm2);
        const ampacity = Number(outputs.cable_ampacity_a);
        const current = Number(outputs.derating_factor) > 0 ? ampacity / Number(outputs.derating_factor) : ampacity;
        const margin = current > 0 ? (ampacity / current - 1) * 100 : 0;
        return [
          {
            key: "ampacity_margin",
            labelAr: "هامش سعة الكابل فوق تيار التصميم",
            status: margin >= 15 ? "pass" : margin >= 5 ? "warn" : "fail",
            detailAr: `المقطع ${size} مم² بهامش ${margin.toFixed(1)}% فوق تيار التصميم — يفضَّل هامش ≥15% للتوسع المستقبلي`,
            standardRef: "IEC 60364-4-43 § 433 (engineering margin practice)",
          },
        ];
      },
    },
    {
      stepNumber: 3,
      nameAr: "التحقق من هبوط الجهد",
      nameEn: "Voltage Drop Verification",
      descriptionAr:
        "حساب هبوط الجهد على امتداد الخط والتحقق من حد IEC: ≤3% للدوائر الفرعية و ≤5% من المنشأ لأبعد نقطة.",
      standardRef: "IEC 60364-5-52 § 525",
      formulaDisplay: [
        "ΔV = √3 × I_b × L × (R·cosφ + X·sinφ)  (ثلاثي)",
        "R = ρ_Cu / A ، X ≈ 0.08 mΩ/m",
        "ΔV% = (ΔV / V_LL) × 100",
      ],
      inputs: [
        { name: "cable_size_mm2", labelAr: "مقطع الكابل", labelEn: "Cable Cross-Section", unit: "mm²", type: "number", min: 1, max: 400, required: true, helpAr: "المقطع المختار من الخطوة 2", fromPreviousStep: "cable_size_mm2" },
        { name: "cable_length_m", labelAr: "طول الخط (ذهاب)", labelEn: "Cable Run Length", unit: "m", type: "number", min: 1, max: 2000, default: 50, required: true, helpAr: "الطول ذهاباً — المعادلة تحسب مسار العودة" },
        { name: "current_a", labelAr: "تيار التصميم I_b", labelEn: "Design Current", unit: "A", type: "number", min: 0.1, max: 2000, required: true, helpAr: "تيار التصميم من الخطوة 1", fromPreviousStep: "current_a" },
        { name: "voltage_ll", labelAr: "جهد النظام", labelEn: "System Voltage", unit: "V", type: "number", min: 100, max: 1000, default: 400, required: true, helpAr: "الجهد بين الخطوط" },
        { name: "load_pf", labelAr: "معامل القدرة عند الحمل", labelEn: "Power Factor at Load", unit: "", type: "number", min: 0.5, max: 1.0, default: 0.85, required: true, helpAr: "يؤثر في المركبة التفاعلية للهبوط" },
      ],
      outputs: [
        { name: "voltage_drop_v", labelAr: "هبوط الجهد ΔV", labelEn: "Voltage Drop", unit: "V", precision: 2 },
        { name: "voltage_drop_pct", labelAr: "نسبة الهبوط", labelEn: "Voltage Drop %", unit: "%", precision: 2 },
        { name: "compliant", labelAr: "≤ 3% (IEC 60364)", labelEn: "≤ 3% Limit", unit: "", precision: 0, isCompliance: true },
      ],
      calculate(inp) {
        const A = Number(inp.cable_size_mm2);
        const L = Number(inp.cable_length_m);
        const Ib = Number(inp.current_a);
        const Vll = Number(inp.voltage_ll);
        const pf = Number(inp.load_pf);
        const sinPhi = Math.sqrt(1 - pf * pf);
        const R_per_m = RHO_CU_70 / A;
        const X_per_m = 0.00008;
        const deltaV = Math.sqrt(3) * Ib * L * (R_per_m * pf + X_per_m * sinPhi);
        const deltaVpct = (deltaV / Vll) * 100;
        return {
          voltage_drop_v: Math.round(deltaV * 100) / 100,
          voltage_drop_pct: Math.round(deltaVpct * 100) / 100,
          compliant: deltaVpct <= 3.0,
        };
      },
      evaluate: (outputs): readonly EngineeringCheck[] => {
        const pct = Number(outputs.voltage_drop_pct);
        return [
          {
            key: "vd_margin",
            labelAr: "هامش هبوط الجهد عن الحد 3%",
            status: pct <= 2.5 ? "pass" : pct <= 3.0 ? "warn" : "fail",
            detailAr: `الهبوط ${pct.toFixed(2)}% — ${pct <= 2.5 ? "داخل الهامش الآمن" : pct <= 3 ? "قريب من الحد 3% راقب التوسعات" : "تجاوز الحد المسموح"}`,
            standardRef: "IEC 60364-5-52 § 525",
          },
        ];
      },
    },
    {
      stepNumber: 4,
      nameAr: "فحص التحمل لقصر الدائرة",
      nameEn: "Short-Circuit Rating Check",
      descriptionAr:
        "التحقق من تحمل الكابل للتيار اللحظي للقصر خلال زمن فصل الحماية بالمعادلة الأديباتيكية I²t ≤ k²S².",
      standardRef: "IEC 60364-4-43 § 434.3.2",
      formulaDisplay: ["S_min = (I_sc × √t) / k", "k = 115 (نحاس/PVC) أو 143 (نحاس/XLPE)", "I²t ≤ k²S²"],
      inputs: [
        { name: "fault_level_ka", labelAr: "تيار القصر المتوقع", labelEn: "Prospective Fault Level", unit: "kA", type: "number", min: 0.1, max: 100, default: 10, required: true, helpAr: "أقصى تيار قصر عند نقطة التغذية" },
        { name: "cable_size_mm2", labelAr: "المقطع المختار", labelEn: "Selected Cable Cross-Section", unit: "mm²", type: "number", min: 1, max: 400, required: true, helpAr: "المقطع من الخطوة 2", fromPreviousStep: "cable_size_mm2" },
        { name: "clearing_time_s", labelAr: "زمن فصل الحماية", labelEn: "Protection Clearing Time", unit: "s", type: "number", min: 0.01, max: 5, default: 0.4, required: true, helpAr: "0.4 ث للدوائر الفرعية أو الزمن الفعلي للجهاز" },
        { name: "insulation_type", labelAr: "نوع العزل", labelEn: "Cable Insulation", unit: "", type: "select", options: [opt("PVC", "PVC (k = 115)", "PVC (k = 115)"), opt("XLPE", "XLPE (k = 143)", "XLPE (k = 143)")], default: "PVC", required: true, helpAr: "نوع العزل يحدد معامل k" },
      ],
      outputs: [
        { name: "min_size_mm2", labelAr: "أصغر مقطع مطلوب", labelEn: "Minimum Required Cross-Section", unit: "mm²", precision: 1 },
        { name: "energy_let_through", labelAr: "الطاقة المارة I²t", labelEn: "Energy Let-Through", unit: "A²s", precision: 0 },
        { name: "cable_withstand", labelAr: "تحمل الكابل k²S²", labelEn: "Cable Withstand", unit: "A²s", precision: 0 },
        { name: "sc_compliant", labelAr: "الفحص الأديباتيكي", labelEn: "Adiabatic Check", unit: "", precision: 0, isCompliance: true },
      ],
      calculate(inp) {
        const Isc = Number(inp.fault_level_ka) * 1000;
        const S = Number(inp.cable_size_mm2);
        const t = Number(inp.clearing_time_s);
        const k = inp.insulation_type === "XLPE" ? 143 : 115;
        const minSize = (Isc * Math.sqrt(t)) / k;
        return {
          min_size_mm2: Math.round(minSize * 10) / 10,
          energy_let_through: Math.round(Isc * Isc * t),
          cable_withstand: Math.round(k * k * S * S),
          sc_compliant: S >= minSize,
        };
      },
    },
  ],
};

// ─────────────────────── Pipeline 2: Voltage Drop Calculator ───────────────

export const voltageDropCalculator: EngineeringPipeline = {
  id: "voltage-drop-calculator",
  nameAr: "حاسبة هبوط الجهد التفصيلية",
  nameEn: "Voltage Drop Calculator",
  descriptionAr:
    "هبوط الجهد للحمل المختلط (إنارة + محركات) في الحالتين: بدء التشغيل والتشغيل المستمر، مع فحص حدود IEC (≤3% تشغيل، ≤5% بدء).",
  domain: "electrical",
  difficulty: "intermediate",
  estimatedTimeAr: "8–12 دقيقة",
  icon: "📉",
  steps: [
    {
      stepNumber: 1,
      nameAr: "بيانات مسار الكابل",
      nameEn: "Cable Route Data",
      descriptionAr:
        "تحديد طول المسار وعدد الكابلات المتوازية والمقطع ونوع الموصلة والعزل — لاستخراج الممانعة R و X.",
      standardRef: "IEC 60364-5-52",
      formulaDisplay: ["الطول الكلي = الطول × عدد الكابلات", "R = ρ/A (Ω/km) حسب النحاس/الألمنيوم والعزل", "X ≈ 0.08 Ω/km"],
      inputs: [
        { name: "length_m", labelAr: "طول الكابل", labelEn: "Cable Length", unit: "m", type: "number", min: 1, max: 5000, default: 80, required: true, helpAr: "طول المسار ذهاباً بالأمتار" },
        { name: "noOfCablesPerRun", labelAr: "عدد الكابلات المتوازية", labelEn: "Cables Per Run", unit: "", type: "number", min: 1, max: 10, default: 1, required: true, helpAr: "كابلات متوازية لكل طور" },
        { name: "cableSize_mm2", labelAr: "مقطع الكابل", labelEn: "Cable Size", unit: "mm²", type: "select", options: [16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300, 400].map((s) => opt(s, `${s} mm²`, `${s} مم²`)), default: 70, required: true, helpAr: "مقطع الموصلة لكل طور" },
        { name: "conductorType", labelAr: "نوع الموصلة", labelEn: "Conductor Type", unit: "", type: "select", options: [opt("CU", "Copper", "نحاس"), opt("ALU", "Aluminum", "ألمنيوم")], default: "CU", required: true, helpAr: "النحاس مقاومة أقل لكل وحدة مساحة" },
        { name: "insulationType", labelAr: "نوع العزل", labelEn: "Insulation Type", unit: "", type: "select", options: [opt("PVC", "PVC (70°C)", "PVC (70°م)"), opt("XLPE", "XLPE (90°C)", "XLPE (90°م)")], default: "PVC", required: true, helpAr: "العزل يؤثر في حرارة التشغيل والمقاومة" },
      ],
      outputs: [
        { name: "totalLength_m", labelAr: "الطول الكلي", labelEn: "Total Cable Length", unit: "m", precision: 1 },
        { name: "R_ohm_km", labelAr: "المقاومة R", labelEn: "Resistance", unit: "Ω/km", precision: 4 },
        { name: "X_ohm_km", labelAr: "المفاعلة X", labelEn: "Reactance", unit: "Ω/km", precision: 4 },
      ],
      calculate(inp) {
        const len = Number(inp.length_m);
        const nCables = Math.max(Number(inp.noOfCablesPerRun), 1);
        const impedance = lookupCableImpedance(
          Number(inp.cableSize_mm2),
          String(inp.conductorType) as "CU" | "ALU",
          String(inp.insulationType) as "PVC" | "XLPE",
        );
        return {
          totalLength_m: Math.round(len * nCables * 10) / 10,
          R_ohm_km: impedance.R,
          X_ohm_km: impedance.X,
        };
      },
    },
    {
      stepNumber: 2,
      nameAr: "بيانات الحمل",
      nameEn: "Load Data",
      descriptionAr:
        "جهد التغذية وأحمال الإنارة والمحركات مع معاملات القدرة في البدء والتشغيل ومضاعف القفل.",
      standardRef: "IEC 60364-5-52",
      formulaDisplay: [
        "FLC = P_motor / (√3 × V × PF × η)",
        "I_start = FLC × مضاعف القفل",
        "I_total = I_lighting + I_motor",
      ],
      inputs: [
        { name: "supplyVoltage_V", labelAr: "جهد التغذية", labelEn: "Supply Voltage", unit: "V", type: "number", min: 100, max: 1000, default: 433, required: true, helpAr: "433 فولت نموذجية عند المحول" },
        { name: "startingPF", labelAr: "معامل القدرة عند البدء", labelEn: "Starting Power Factor", unit: "", type: "number", min: 0.1, max: 0.8, default: 0.6, required: true, helpAr: "عادة 0.2–0.6 أثناء البدء" },
        { name: "runningPF", labelAr: "معامل القدرة عند التشغيل", labelEn: "Running Power Factor", unit: "", type: "number", min: 0.5, max: 1.0, default: 0.85, required: true, helpAr: "أثناء التشغيل المستمر" },
        { name: "lightingLoad_kW", labelAr: "حمل الإنارة", labelEn: "Lighting Load", unit: "kW", type: "number", min: 0, max: 1000, default: 5, required: true, helpAr: "حمل مقاوم بمعامل قدرة ≈ 1" },
        { name: "motorLoad_kW", labelAr: "حمل المحركات", labelEn: "Motor Load", unit: "kW", type: "number", min: 0, max: 1000, default: 15, required: true, helpAr: "حمل حثي يؤثر في تيار البدء" },
        { name: "motorLockRotorMultiplier", labelAr: "مضاعف القفل", labelEn: "Lock Rotor Multiplier", unit: "", type: "number", min: 1, max: 8, default: 3, required: true, helpAr: "DOL: 5–8، ستار-دلتا: 1.7–3، VFD: 1.0–1.5" },
      ],
      outputs: [
        { name: "totalLoad_kW", labelAr: "الحمل الكلي", labelEn: "Total Connected Load", unit: "kW", precision: 2 },
        { name: "motorFLC_A", labelAr: "تيار المحرك الاسمي FLC", labelEn: "Motor Full-Load Current", unit: "A", precision: 2 },
        { name: "motorStartingCurrent_A", labelAr: "تيار بدء المحرك", labelEn: "Motor Starting Current", unit: "A", precision: 2 },
        { name: "totalStartingCurrent_A", labelAr: "تيار البدء الكلي", labelEn: "Total Starting Current", unit: "A", precision: 2 },
        { name: "totalRunningCurrent_A", labelAr: "تيار التشغيل الكلي", labelEn: "Total Running Current", unit: "A", precision: 2 },
      ],
      calculate(inp) {
        const V = Number(inp.supplyVoltage_V);
        const runPF = Number(inp.runningPF);
        const lighting = Number(inp.lightingLoad_kW);
        const motor = Number(inp.motorLoad_kW);
        const lrMultiplier = Number(inp.motorLockRotorMultiplier);
        const totalLoad = lighting + motor;
        const lightingI = (lighting * 1000) / (Math.sqrt(3) * V);
        const motorEff = 0.9;
        const motorFLC = (motor * 1000) / (Math.sqrt(3) * V * runPF * motorEff);
        const motorStartingI = motorFLC * lrMultiplier;
        return {
          totalLoad_kW: Math.round(totalLoad * 100) / 100,
          motorFLC_A: Math.round(motorFLC * 100) / 100,
          motorStartingCurrent_A: Math.round(motorStartingI * 100) / 100,
          totalStartingCurrent_A: Math.round((lightingI + motorStartingI) * 100) / 100,
          totalRunningCurrent_A: Math.round((lightingI + motorFLC) * 100) / 100,
        };
      },
    },
    {
      stepNumber: 3,
      nameAr: "نتائج هبوط الجهد",
      nameEn: "Voltage Drop Results",
      descriptionAr:
        "هبوط الجهد في البدء والتشغيل مع النسبة المئوية والتحقق من حدود IEC 60364-5-52.",
      standardRef: "IEC 60364-5-52 § 525",
      formulaDisplay: [
        "VD = √3 × I × L × (R·cosφ + X·sinφ) / (الكابلات × 1000)",
        "VD% = (VD / V) × 100",
        "الحدود: ≤ 3% تشغيل، ≤ 5% بدء",
      ],
      inputs: [
        { name: "totalLength_m", labelAr: "الطول الكلي", labelEn: "Total Cable Length", unit: "m", type: "number", min: 1, max: 5000, required: true, helpAr: "من الخطوة 1", fromPreviousStep: "totalLength_m" },
        { name: "R_ohm_km", labelAr: "المقاومة R", labelEn: "Cable Resistance", unit: "Ω/km", type: "number", min: 0, max: 10, required: true, helpAr: "من الخطوة 1", fromPreviousStep: "R_ohm_km" },
        { name: "X_ohm_km", labelAr: "المفاعلة X", labelEn: "Cable Reactance", unit: "Ω/km", type: "number", min: 0, max: 1, required: true, helpAr: "من الخطوة 1", fromPreviousStep: "X_ohm_km" },
        { name: "noOfCablesPerRun", labelAr: "عدد الكابلات المتوازية", labelEn: "Cables Per Run", unit: "", type: "number", min: 1, max: 10, default: 1, required: true, helpAr: "كابلات متوازية لكل طور" },
        { name: "supplyVoltage_V", labelAr: "جهد التغذية", labelEn: "Supply Voltage", unit: "V", type: "number", min: 100, max: 1000, default: 433, required: true, helpAr: "جهد التغذية بين الخطوط" },
        { name: "totalStartingCurrent_A", labelAr: "تيار البدء الكلي", labelEn: "Total Starting Current", unit: "A", type: "number", min: 0, max: 10000, required: true, helpAr: "من الخطوة 2", fromPreviousStep: "totalStartingCurrent_A" },
        { name: "totalRunningCurrent_A", labelAr: "تيار التشغيل الكلي", labelEn: "Total Running Current", unit: "A", type: "number", min: 0, max: 10000, required: true, helpAr: "من الخطوة 2", fromPreviousStep: "totalRunningCurrent_A" },
        { name: "startingPF", labelAr: "معامل القدرة عند البدء", labelEn: "Starting Power Factor", unit: "", type: "number", min: 0.1, max: 0.8, default: 0.6, required: true, helpAr: "أثناء البدء" },
        { name: "runningPF", labelAr: "معامل القدرة عند التشغيل", labelEn: "Running Power Factor", unit: "", type: "number", min: 0.5, max: 1.0, default: 0.85, required: true, helpAr: "أثناء التشغيل" },
      ],
      outputs: [
        { name: "vd_starting_V", labelAr: "هبوط الجهد عند البدء", labelEn: "VD Starting", unit: "V", precision: 2 },
        { name: "vd_starting_pct", labelAr: "الهبوط % عند البدء", labelEn: "VD % Starting", unit: "%", precision: 2 },
        { name: "vd_running_V", labelAr: "هبوط الجهد عند التشغيل", labelEn: "VD Running", unit: "V", precision: 2 },
        { name: "vd_running_pct", labelAr: "الهبوط % عند التشغيل", labelEn: "VD % Running", unit: "%", precision: 2 },
        { name: "running_compliant", labelAr: "تشغيل ≤ 3%", labelEn: "Running ≤ 3%", unit: "", precision: 0, isCompliance: true },
        { name: "starting_compliant", labelAr: "بدء ≤ 5%", labelEn: "Starting ≤ 5%", unit: "", precision: 0, isCompliance: true },
      ],
      calculate(inp) {
        const L = Number(inp.totalLength_m);
        const R = Number(inp.R_ohm_km);
        const X = Number(inp.X_ohm_km);
        const nCables = Math.max(Number(inp.noOfCablesPerRun), 1);
        const V = Number(inp.supplyVoltage_V);
        const Istart = Number(inp.totalStartingCurrent_A);
        const Irun = Number(inp.totalRunningCurrent_A);
        const pfStart = Number(inp.startingPF);
        const pfRun = Number(inp.runningPF);
        const sinStart = Math.sqrt(1 - pfStart * pfStart);
        const sinRun = Math.sqrt(1 - pfRun * pfRun);
        const vdStartV = (Math.sqrt(3) * Istart * L * (R * pfStart + X * sinStart)) / (nCables * 1000);
        const vdRunV = (Math.sqrt(3) * Irun * L * (R * pfRun + X * sinRun)) / (nCables * 1000);
        return {
          vd_starting_V: Math.round(vdStartV * 100) / 100,
          vd_starting_pct: Math.round((vdStartV / V) * 100 * 100) / 100,
          vd_running_V: Math.round(vdRunV * 100) / 100,
          vd_running_pct: Math.round((vdRunV / V) * 100 * 100) / 100,
          running_compliant: (vdRunV / V) * 100 <= 3.0,
          starting_compliant: (vdStartV / V) * 100 <= 5.0,
        };
      },
      evaluate: (outputs): readonly EngineeringCheck[] => {
        const runPct = Number(outputs.vd_running_pct);
        return [
          {
            key: "vd_regulation",
            labelAr: "جودة التنظيم عند التشغيل",
            status: runPct <= 2 ? "pass" : runPct <= 3 ? "warn" : "fail",
            detailAr: `الهبوط المستمر ${runPct.toFixed(2)}% — ${runPct <= 2 ? "تنظيم ممتاز" : runPct <= 3 ? "مقبول مع مراقبة" : "تجاوز حد IEC"}`,
            standardRef: "IEC 60364-5-52 § 525",
          },
        ];
      },
    },
  ],
};
