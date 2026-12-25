/**
 * Civil & HVAC pipelines (ENG-PIPELINES-AND-ACADEMY): Steel Beam Design (UDL)
 * + HVAC Cooling Load — harvested from the staged engineering corpus.
 */

import type { EngineeringCheck, EngineeringPipeline, PipelineInputOption } from "./types";

const opt = (value: string | number, label: string, labelAr: string): PipelineInputOption => ({ value, label, labelAr });

// ─────────────────────────── Pipeline: Steel Beam Design ───────────────────

// Universal Beam catalogue (EN 10365): Ix cm⁴, Zx cm³, self-weight kg/m.
const STEEL_SECTIONS = [
  { name: "UB 127×76×13", Ix_cm4: 473, Zx_cm3: 74.6, weight_kg_m: 13.0 },
  { name: "UB 152×89×16", Ix_cm4: 834, Zx_cm3: 109, weight_kg_m: 16.0 },
  { name: "UB 178×102×19", Ix_cm4: 1356, Zx_cm3: 153, weight_kg_m: 19.0 },
  { name: "UB 203×102×23", Ix_cm4: 2105, Zx_cm3: 207, weight_kg_m: 23.1 },
  { name: "UB 203×133×25", Ix_cm4: 2340, Zx_cm3: 231, weight_kg_m: 25.1 },
  { name: "UB 254×102×22", Ix_cm4: 2841, Zx_cm3: 224, weight_kg_m: 22.0 },
  { name: "UB 254×146×31", Ix_cm4: 4413, Zx_cm3: 348, weight_kg_m: 31.1 },
  { name: "UB 305×102×25", Ix_cm4: 4455, Zx_cm3: 292, weight_kg_m: 24.8 },
  { name: "UB 305×165×40", Ix_cm4: 8503, Zx_cm3: 557, weight_kg_m: 40.3 },
  { name: "UB 356×127×33", Ix_cm4: 8196, Zx_cm3: 461, weight_kg_m: 33.1 },
  { name: "UB 356×171×45", Ix_cm4: 12070, Zx_cm3: 688, weight_kg_m: 45.0 },
  { name: "UB 406×140×39", Ix_cm4: 12452, Zx_cm3: 626, weight_kg_m: 39.0 },
  { name: "UB 406×178×54", Ix_cm4: 18626, Zx_cm3: 927, weight_kg_m: 54.1 },
  { name: "UB 457×152×52", Ix_cm4: 21370, Zx_cm3: 950, weight_kg_m: 52.3 },
  { name: "UB 457×191×67", Ix_cm4: 29380, Zx_cm3: 1296, weight_kg_m: 67.1 },
  { name: "UB 533×210×82", Ix_cm4: 47540, Zx_cm3: 1800, weight_kg_m: 82.2 },
  { name: "UB 610×229×101", Ix_cm4: 75780, Zx_cm3: 2520, weight_kg_m: 101 },
  { name: "UB 762×267×134", Ix_cm4: 168500, Zx_cm3: 4470, weight_kg_m: 134 },
] as const;

function selectBeamSection(requiredZx: number) {
  return STEEL_SECTIONS.find((s) => s.Zx_cm3 >= requiredZx) ?? STEEL_SECTIONS[STEEL_SECTIONS.length - 1];
}

export const beamDesign: EngineeringPipeline = {
  id: "steel-beam-design",
  nameAr: "تصميم جسر فولاذي (حمل منتظم)",
  nameEn: "Steel Beam Design (UDL)",
  descriptionAr:
    "تصميم جسر بسيط الارتكاز تحت حمل منتظم: الأفعال المصممة وفق تركيبات يوروكود، اختيار مقطع UB، ثم فحص الانحراف في حالة الخدمة.",
  domain: "civil",
  difficulty: "intermediate",
  estimatedTimeAr: "10–15 دقيقة",
  icon: "🏗️",
  steps: [
    {
      stepNumber: 1,
      nameAr: "تحليل الأحمال والأفعال المصممة",
      nameEn: "Load Analysis & Design Actions",
      descriptionAr:
        "العزوم والقصور المصممة لجسر بسيط الارتكاز بحمل منتظم: تركيبة يوروكود 1.35G + 1.5Q لحالة ULS.",
      standardRef: "EN 1990 Eq. 6.10 + EN 1991-1-1",
      formulaDisplay: [
        "w_d = 1.35 × G_k + 1.5 × Q_k",
        "M_Ed = w_d × L² / 8",
        "V_Ed = w_d × L / 2",
        "w_char = G_k + Q_k  (SLS)",
      ],
      inputs: [
        { name: "dead_load_kn_m", labelAr: "الحمل الميت G_k", labelEn: "Dead Load", unit: "kN/m", type: "number", min: 0, max: 500, default: 10, required: true, helpAr: "أوزان دائمة: السقف والتشطيبات (غير مصعّف)" },
        { name: "live_load_kn_m", labelAr: "الحمل الحي Q_k", labelEn: "Live Load", unit: "kN/m", type: "number", min: 0, max: 500, default: 15, required: true, helpAr: "أحمال متغيرة وفق EN 1991-1-1" },
        { name: "span_m", labelAr: "البحر", labelEn: "Beam Span", unit: "m", type: "number", min: 0.5, max: 50, default: 6, required: true, helpAr: "البحر الصافي بين الارتكازات" },
      ],
      outputs: [
        { name: "design_udl_kn_m", labelAr: "الحمل المصمم w_d (ULS)", labelEn: "Design UDL", unit: "kN/m", precision: 2 },
        { name: "char_udl_kn_m", labelAr: "الحمل المميز w_char (SLS)", labelEn: "Characteristic UDL", unit: "kN/m", precision: 2 },
        { name: "max_moment_kn_m", labelAr: "عزم الانحناء M_Ed", labelEn: "Design Bending Moment", unit: "kN·m", precision: 2 },
        { name: "max_shear_kn", labelAr: "قوة القص V_Ed", labelEn: "Design Shear", unit: "kN", precision: 2 },
      ],
      calculate(inp) {
        const Gk = Number(inp.dead_load_kn_m);
        const Qk = Number(inp.live_load_kn_m);
        const L = Number(inp.span_m);
        const wd = 1.35 * Gk + 1.5 * Qk;
        const wChar = Gk + Qk;
        const MEd = (wd * L * L) / 8;
        const VEd = (wd * L) / 2;
        const r2 = (v: number) => Math.round(v * 100) / 100;
        return { design_udl_kn_m: r2(wd), char_udl_kn_m: r2(wChar), max_moment_kn_m: r2(MEd), max_shear_kn: r2(VEd) };
      },
    },
    {
      stepNumber: 2,
      nameAr: "اختيار مقطع الجسر (ULS)",
      nameEn: "Beam Section Selection",
      descriptionAr:
        "أصغر مقطع UB يحقق مقاومة الانحناء: W_el,min = M_Ed / f_yd ومقارنته بالكتالوج لاختيار الأخف.",
      standardRef: "EN 1993-1-1 § 6.2.5",
      formulaDisplay: ["W_el,min = M_Ed / f_yd", "f_yd = f_y / γ_M0 = f_y", "M_Rd = W_el × f_yd ≥ M_Ed"],
      inputs: [
        { name: "max_moment_kn_m", labelAr: "عزم الانحناء M_Ed", labelEn: "Design Bending Moment", unit: "kN·m", type: "number", min: 0, max: 50000, required: true, helpAr: "من الخطوة 1", fromPreviousStep: "max_moment_kn_m" },
        { name: "steel_grade", labelAr: "خامة الصلب", labelEn: "Steel Grade", unit: "", type: "select", options: [opt("275", "S275", "S275"), opt("355", "S355", "S355"), opt("460", "S460", "S460")], default: "275", required: true, helpAr: "خامة الصلب الإنشائي وفق EN 10025" },
      ],
      outputs: [
        { name: "required_z_cm3", labelAr: "المعامل المقطعي المطلوب", labelEn: "Required Section Modulus", unit: "cm³", precision: 1 },
        { name: "selected_section", labelAr: "المقطع المختار", labelEn: "Selected UB Section", unit: "", precision: 0 },
        { name: "section_z_cm3", labelAr: "المعامل المقطعي المتوفر", labelEn: "Provided Section Modulus", unit: "cm³", precision: 0 },
        { name: "section_ix_cm4", labelAr: "عزم القصور I_x", labelEn: "Second Moment of Area", unit: "cm⁴", precision: 0 },
        { name: "section_weight_kg_m", labelAr: "وزن المقطع الذاتي", labelEn: "Section Self-Weight", unit: "kg/m", precision: 1 },
      ],
      calculate(inp) {
        const MEd = Number(inp.max_moment_kn_m);
        const fy = Number(inp.steel_grade);
        const Wmin_cm3 = (MEd * 1e6) / (fy * 1000);
        const section = selectBeamSection(Wmin_cm3);
        return {
          required_z_cm3: Math.round(Wmin_cm3 * 10) / 10,
          selected_section: section.name,
          section_z_cm3: section.Zx_cm3,
          section_ix_cm4: section.Ix_cm4,
          section_weight_kg_m: section.weight_kg_m,
        };
      },
    },
    {
      stepNumber: 3,
      nameAr: "فحص الانحراف (SLS)",
      nameEn: "Deflection Check",
      descriptionAr:
        "التحقق من انحراف منتصف البحر تحت أحمال الخدمة: δ ≤ L/250 (عام) أو L/360 (أسقف مبطنة).",
      standardRef: "EN 1993-1-1 § 7.2.1",
      formulaDisplay: ["δ_max = 5 × w_char × L⁴ / (384 × E × I_x)", "E = 210 GPa", "δ_allow = L / المحدد"],
      inputs: [
        { name: "char_udl_kn_m", labelAr: "الحمل المميز w_char", labelEn: "Characteristic UDL", unit: "kN/m", type: "number", min: 0, max: 1000, required: true, helpAr: "من الخطوة 1", fromPreviousStep: "char_udl_kn_m" },
        { name: "span_m", labelAr: "البحر", labelEn: "Beam Span", unit: "m", type: "number", min: 0.5, max: 50, default: 6, required: true, helpAr: "نفس بحر الخطوة 1" },
        { name: "section_ix_cm4", labelAr: "عزم القصور I_x", labelEn: "Section I_x", unit: "cm⁴", type: "number", min: 1, max: 500000, required: true, helpAr: "من المقطع المختار في الخطوة 2", fromPreviousStep: "section_ix_cm4" },
        { name: "deflection_limit", labelAr: "حد الانحراف", labelEn: "Deflection Limit", unit: "", type: "select", options: [opt("250", "L/250 General", "L/250 عام"), opt("360", "L/360 Plastered", "L/360 أسقف مبطنة")], default: "250", required: true, helpAr: "الحد المسموح كجزء من البحر" },
      ],
      outputs: [
        { name: "max_deflection_mm", labelAr: "أقصى انحراف δ_max", labelEn: "Maximum Deflection", unit: "mm", precision: 2 },
        { name: "allowable_deflection_mm", labelAr: "الانحراف المسموح", labelEn: "Allowable Deflection", unit: "mm", precision: 2 },
        { name: "deflection_compliant", labelAr: "فحص الانحراف", labelEn: "Deflection Check", unit: "", precision: 0, isCompliance: true },
      ],
      calculate(inp) {
        const w = Number(inp.char_udl_kn_m);
        const L_m = Number(inp.span_m);
        const I_m4 = Number(inp.section_ix_cm4) * 1e-8;
        const limitDenominator = Number(inp.deflection_limit);
        const E_kN_m2 = 210e6;
        const delta_m = (5 * w * Math.pow(L_m, 4)) / (384 * E_kN_m2 * I_m4);
        const delta_mm = delta_m * 1000;
        const allow_mm = (L_m * 1000) / limitDenominator;
        return {
          max_deflection_mm: Math.round(delta_mm * 100) / 100,
          allowable_deflection_mm: Math.round(allow_mm * 100) / 100,
          deflection_compliant: delta_mm <= allow_mm,
        };
      },
      evaluate: (outputs): readonly EngineeringCheck[] => {
        const ratio = Number(outputs.max_deflection_mm) / Math.max(Number(outputs.allowable_deflection_mm), 0.001);
        return [
          {
            key: "deflection_utilisation",
            labelAr: "نسبة استغلال حد الانحراف",
            status: ratio <= 0.8 ? "pass" : ratio <= 1.0 ? "warn" : "fail",
            detailAr: `الاستغلال ${(ratio * 100).toFixed(0)}% من الحد — ${ratio <= 0.8 ? "هامش مريح" : ratio <= 1 ? "قريب من الحد راقب الأحمال الفعلية" : "تجاوز"}`,
            standardRef: "EN 1993-1-1 § 7.2.1",
          },
        ];
      },
    },
  ],
};

// ─────────────────────────── Pipeline: HVAC Cooling Load ───────────────────

const STD_COOLING_UNITS = [2.5, 3.5, 5, 7, 8, 10, 12, 14, 17.5, 20, 25, 30, 35, 40, 50, 60, 70, 90, 100, 120, 150, 200];

function selectCoolingUnit(required_kw: number): number {
  return STD_COOLING_UNITS.find((s) => s >= required_kw) ?? STD_COOLING_UNITS[STD_COOLING_UNITS.length - 1];
}

export const hvacCoolingLoad: EngineeringPipeline = {
  id: "hvac-cooling-load",
  nameAr: "تقدير حمل التكييف",
  nameEn: "HVAC Cooling Load Estimation",
  descriptionAr:
    "حمل التبريد بالطريقة المبسطة وفق ASHRAE: المكاسب الحسية (الغلاف والشمس والأشخاص والأجهزة) + المكاسب الكامنة لاختيار وحدة التكييف.",
  domain: "hvac",
  difficulty: "intermediate",
  estimatedTimeAr: "8–12 دقيقة",
  icon: "❄️",
  steps: [
    {
      stepNumber: 1,
      nameAr: "المكاسب الحسية",
      nameEn: "Sensible Heat Gains",
      descriptionAr:
        "كل مكاسب الحرارة الجافة: التوصيل عبر الأغلفة، الشمس عبر الزجاج، الإنارة والأجهزة والأشخاص.",
      standardRef: "ASHRAE Fundamentals Ch. 18",
      formulaDisplay: [
        "Q_الغلاف = U×A_جدر×ΔT + U_زجاج×A_نوافذ×ΔT + A×SHGC×I_شمس",
        "Q_داخلي = (إنارة + أجهزة)×المساحة + 70 واط/شخص",
        "U_جدار = 0.4 ، U_زجاج = 1.8 ، SHGC = 0.35 ، I_شمس = 500 واط/م²",
      ],
      inputs: [
        { name: "floor_area_m2", labelAr: "مساحة الأرضية", labelEn: "Floor Area", unit: "m²", type: "number", min: 1, max: 50000, default: 100, required: true, helpAr: "مساحة المكان المكيف" },
        { name: "window_area_m2", labelAr: "مساحة النوافذ", labelEn: "Window Area", unit: "m²", type: "number", min: 0, max: 5000, default: 20, required: true, helpAr: "مكاسب الشمس مساهماً رئيسياً" },
        { name: "occupants", labelAr: "عدد الأشخاص", labelEn: "Occupants", unit: "شخص", type: "number", min: 0, max: 5000, default: 20, required: true, helpAr: "70 واط حسية + 45 واط كامنة للشخص" },
        { name: "lighting_w_m2", labelAr: "كثافة حمل الإنارة", labelEn: "Lighting Density", unit: "W/m²", type: "number", min: 0, max: 100, default: 12, required: true, helpAr: "مكاتب: 10–15، معارض: 20–30" },
        { name: "equipment_w_m2", labelAr: "كثافة حمل الأجهزة", labelEn: "Equipment Density", unit: "W/m²", type: "number", min: 0, max: 200, default: 20, required: true, helpAr: "مكاتب: 15–25، غرف سيرفرات: 200–500" },
        { name: "delta_t", labelAr: "فرق الحرارة ΔT", labelEn: "Temperature Difference", unit: "°C", type: "number", min: 1, max: 40, default: 12, required: true, helpAr: "خارجي − داخلي، مثال 35 − 23 = 12" },
      ],
      outputs: [
        { name: "envelope_gain_kw", labelAr: "مكاسب الغلاف والشمس", labelEn: "Envelope + Solar Gain", unit: "kW", precision: 2 },
        { name: "internal_gain_kw", labelAr: "المكاسب الداخلية", labelEn: "Internal Gains", unit: "kW", precision: 2 },
        { name: "sensible_load_kw", labelAr: "إجمالي الحمل الحسي", labelEn: "Total Sensible Load", unit: "kW", precision: 2 },
      ],
      calculate(inp) {
        const A_floor = Number(inp.floor_area_m2);
        const A_win = Number(inp.window_area_m2);
        const occ = Number(inp.occupants);
        const dT = Number(inp.delta_t);
        const side_m = Math.sqrt(A_floor);
        const A_wall_m2 = 4 * side_m * 3.0;
        const Q_envelope_W = 0.4 * (A_wall_m2 - A_win) * dT + 1.8 * A_win * dT + A_win * 0.35 * 500;
        const Q_internal_W = (Number(inp.lighting_w_m2) + Number(inp.equipment_w_m2)) * A_floor + occ * 70;
        return {
          envelope_gain_kw: Math.round((Q_envelope_W / 1000) * 100) / 100,
          internal_gain_kw: Math.round((Q_internal_W / 1000) * 100) / 100,
          sensible_load_kw: Math.round(((Q_envelope_W + Q_internal_W) / 1000) * 100) / 100,
        };
      },
    },
    {
      stepNumber: 2,
      nameAr: "المكاسب الكامنة",
      nameEn: "Latent Heat Gains",
      descriptionAr:
        "الرطوبة من الأشخاص وهوالتهوية: معادلة باك لضغط التشبع وفارق نسبة الرطوبة والتدفق الكتلي.",
      standardRef: "ASHRAE 62.1 + Fundamentals Ch. 1",
      formulaDisplay: [
        "Q_كامنة = ṁ × Δω × h_fg ، h_fg ≈ 2450 kJ/kg ، ρ = 1.2 kg/m³",
        "ω = 0.622 × (RH × P_sat) / (P_atm − RH × P_sat)",
        "P_sat (Buck) = 0.61078 × exp(17.27 T / (T + 237.3))",
      ],
      inputs: [
        { name: "occupants", labelAr: "عدد الأشخاص", labelEn: "Occupants", unit: "شخص", type: "number", min: 0, max: 5000, required: true, helpAr: "من الخطوة 1", fromPreviousStep: "occupants" },
        { name: "fresh_air_m3_h", labelAr: "معدل الهوالتهوية", labelEn: "Fresh Air Rate", unit: "m³/h", type: "number", min: 0, max: 500000, default: 720, required: true, helpAr: "ASHRAE 62.1: 8 ل/ث/شخص + 1 ل/ث/م²" },
        { name: "outdoor_rh_pct", labelAr: "رطوبة الخارج", labelEn: "Outdoor RH", unit: "%", type: "number", min: 10, max: 100, default: 60, required: true, helpAr: "من بيانات الطقس التصميمية" },
        { name: "indoor_rh_pct", labelAr: "رطوبة الداخل", labelEn: "Indoor RH", unit: "%", type: "number", min: 30, max: 70, default: 50, required: true, helpAr: "50% للراحة عادة" },
        { name: "outdoor_temp", labelAr: "حرارة الخارج التصميمية", labelEn: "Outdoor Design Temp", unit: "°C", type: "number", min: 20, max: 50, default: 35, required: true, helpAr: "حرارة الجاف التصميمية الصيفية" },
      ],
      outputs: [
        { name: "latent_people_kw", labelAr: "الكامن من الأشخاص", labelEn: "Latent from Occupants", unit: "kW", precision: 2 },
        { name: "latent_vent_kw", labelAr: "الكامن من التهوية", labelEn: "Latent from Ventilation", unit: "kW", precision: 2 },
        { name: "latent_load_kw", labelAr: "إجمالي الحمل الكامن", labelEn: "Total Latent Load", unit: "kW", precision: 2 },
      ],
      calculate(inp) {
        const occ = Number(inp.occupants);
        const Qv_m3h = Number(inp.fresh_air_m3_h);
        const RH_out = Number(inp.outdoor_rh_pct) / 100;
        const RH_in = Number(inp.indoor_rh_pct) / 100;
        const T_out = Number(inp.outdoor_temp);
        const psat_out = 0.61078 * Math.exp((17.27 * T_out) / (T_out + 237.3));
        const psat_in = 0.61078 * Math.exp((17.27 * 23) / (23 + 237.3));
        const P_atm = 101.325;
        const w_out = (0.622 * RH_out * psat_out) / (P_atm - RH_out * psat_out);
        const w_in = (0.622 * RH_in * psat_in) / (P_atm - RH_in * psat_in);
        const delta_w = Math.max(w_out - w_in, 0);
        const mass_flow = (Qv_m3h / 3600) * 1.2;
        const Q_people = (occ * 45) / 1000;
        const Q_vent = mass_flow * delta_w * 2450;
        return {
          latent_people_kw: Math.round(Q_people * 100) / 100,
          latent_vent_kw: Math.round(Q_vent * 100) / 100,
          latent_load_kw: Math.round((Q_people + Q_vent) * 100) / 100,
        };
      },
    },
    {
      stepNumber: 3,
      nameAr: "الحمل الكلي واختيار الوحدة",
      nameEn: "Total Load & Equipment Selection",
      descriptionAr:
        "مجموع الحملين × معامل الأمان، التحويل لأطنان تبريد، نسبة الحرارة الحسية SHR، واختيار الوحدة القياسية.",
      standardRef: "ASHRAE Systems & Equipment Ch. 1",
      formulaDisplay: ["Q_total = (Q_s + Q_l) × SF", "أطنان = Q_total / 3.517", "SHR = Q_s / (Q_s + Q_l)", "COP ≈ 3.2 للوحدات الهوائية"],
      inputs: [
        { name: "sensible_load_kw", labelAr: "الحمل الحسي الكلي", labelEn: "Total Sensible Load", unit: "kW", type: "number", min: 0, max: 50000, required: true, helpAr: "من الخطوة 1", fromPreviousStep: "sensible_load_kw" },
        { name: "latent_load_kw", labelAr: "الحمل الكامن الكلي", labelEn: "Total Latent Load", unit: "kW", type: "number", min: 0, max: 50000, required: true, helpAr: "من الخطوة 2", fromPreviousStep: "latent_load_kw" },
        { name: "safety_factor", labelAr: "معامل الأمان", labelEn: "Safety Factor", unit: "", type: "number", min: 1.0, max: 1.5, default: 1.1, required: true, helpAr: "1.10 هامش 10% نموذجي للتصميم المبدئي" },
      ],
      outputs: [
        { name: "total_cooling_kw", labelAr: "حمل التبريد التصميمي", labelEn: "Design Cooling Load", unit: "kW", precision: 2 },
        { name: "cooling_tons", labelAr: "أطنان التبريد", labelEn: "Cooling Tons", unit: "TR", precision: 2 },
        { name: "shr", labelAr: "نسبة الحرارة الحسية SHR", labelEn: "Sensible Heat Ratio", unit: "", precision: 3 },
        { name: "selected_unit_kw", labelAr: "سعة الوحدة المختارة", labelEn: "Selected Unit Capacity", unit: "kW", precision: 1 },
        { name: "estimated_input_kw", labelAr: "القدرة الكهربية المقدرة", labelEn: "Estimated Input Power", unit: "kW", precision: 1 },
      ],
      calculate(inp) {
        const Qs = Number(inp.sensible_load_kw);
        const Ql = Number(inp.latent_load_kw);
        const SF = Number(inp.safety_factor);
        const Qtotal = (Qs + Ql) * SF;
        return {
          total_cooling_kw: Math.round(Qtotal * 100) / 100,
          cooling_tons: Math.round((Qtotal / 3.517) * 100) / 100,
          shr: Math.round((Qs / Math.max(Qs + Ql, 0.001)) * 1000) / 1000,
          selected_unit_kw: selectCoolingUnit(Qtotal),
          estimated_input_kw: Math.round((Qtotal / 3.2) * 10) / 10,
        };
      },
      evaluate: (outputs): readonly EngineeringCheck[] => {
        const shr = Number(outputs.shr);
        const selected = Number(outputs.selected_unit_kw);
        const required = Number(outputs.total_cooling_kw);
        const oversize = required > 0 ? selected / required : 1;
        return [
          {
            key: "shr_range",
            labelAr: "نسبة الحرارة الحسية في المدى الطبيعي",
            status: shr >= 0.65 && shr <= 0.9 ? "pass" : shr >= 0.55 ? "warn" : "fail",
            detailAr: `SHR = ${shr.toFixed(3)} — المعتاد 0.65–0.90 للمنشآت المكتبية`,
            standardRef: "ASHRAE Fundamentals",
          },
          {
            key: "unit_oversize",
            labelAr: "الحد الأدنى للوحدة المختارة",
            status: oversize <= 1.35 ? "pass" : "warn",
            detailAr: `الوحدة المختارة ${selected} kW تغطي ${required} kW المطلوبة بمعامل ${oversize.toFixed(2)} — الخطوة القياسية التالية مقبولة`,
            standardRef: "ASHRAE Systems & Equipment",
          },
        ];
      },
    },
  ],
};
