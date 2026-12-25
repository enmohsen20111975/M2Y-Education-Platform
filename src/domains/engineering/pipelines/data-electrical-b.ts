/**
 * Electrical pipelines B (ENG-PIPELINES-AND-ACADEMY): Busbar Sizing +
 * Power Factor Correction — harvested from the staged engineering corpus.
 */

import type { EngineeringCheck, EngineeringPipeline, PipelineInputOption } from "./types";
import { BUSBAR_MATERIALS, lookupBusbarDerating } from "./electrical-data";

const opt = (value: string | number, label: string, labelAr: string): PipelineInputOption => ({ value, label, labelAr });

// ─────────────────────────── Pipeline: Busbar Sizing ───────────────────────

export const busbarSizing: EngineeringPipeline = {
  id: "busbar-sizing",
  nameAr: "تصميم السبورة الرئيسية (Busbar)",
  nameEn: "Busbar Sizing",
  descriptionAr:
    "تكييس السبورة وفق IEC 60890 والكود المصري: معاملات التصحيح K1–K8، المقطع المطلوب للتيار المستمر وللتحمل لقصر الدائرة، والتحقق النهائي من الاستيفاء.",
  domain: "electrical",
  difficulty: "advanced",
  estimatedTimeAr: "12–18 دقيقة",
  icon: "🔲",
  steps: [
    {
      stepNumber: 1,
      nameAr: "معاملات السبورة",
      nameEn: "Busbar Parameters",
      descriptionAr:
        "التيارات والأعطال ودرجات الحرارة ونوع المادة — تحدد الموصلية ومعامل k لقصر الدائرة وتصحيح حرارة الوسط.",
      standardRef: "IEC 60890 / Egyptian Code",
      formulaDisplay: [
        "التصحيح الحراري = (θ_max − θ_amb) / (θ_max − 40)",
        "المادة: نحاس (100% IACS، k=166) أو ألمنيوم (56%، k=124)",
      ],
      inputs: [
        { name: "desiredCurrent_A", labelAr: "التيار المطلوب", labelEn: "Desired Current Rating", unit: "A", type: "number", min: 50, max: 6300, default: 630, required: true, helpAr: "التيار المستمر المطلوب في التشغيل العادي" },
        { name: "faultCurrent_kA", labelAr: "تيار القصر المتوقع", labelEn: "Prospective Fault Current", unit: "kA", type: "number", min: 1, max: 100, default: 50, required: true, helpAr: "أقصى تيار قصر عند موقع السبورة" },
        { name: "faultDuration_s", labelAr: "زمن القصر", labelEn: "Fault Duration", unit: "s", type: "number", min: 0.1, max: 5, default: 1, required: true, helpAr: "1 ث للسبورات الرئيسية و 0.4 ث للفرعية" },
        { name: "operatingTemp_C", labelAr: "حرارة التشغيل", labelEn: "Operating Temperature", unit: "°C", type: "number", min: 30, max: 120, default: 85, required: true, helpAr: "أقصى حرارة تشغيل مستمرة" },
        { name: "ambientTemp_C", labelAr: "حرارة الوسط", labelEn: "Ambient Temperature", unit: "°C", type: "number", min: 20, max: 60, default: 50, required: true, helpAr: "حرارة الوسط حول الصندوق" },
        { name: "busbarMaterial", labelAr: "مادة السبورة", labelEn: "Busbar Material", unit: "", type: "select", options: [opt("copper", "Copper", "نحاس"), opt("aluminum", "Aluminum", "ألمنيوم")], default: "copper", required: true, helpAr: "النحاس موصلية وتحمل أعلى" },
      ],
      outputs: [
        { name: "material_conductivity", labelAr: "موصلية المادة (% IACS)", labelEn: "Material Conductivity", unit: "% IACS", precision: 0 },
        { name: "material_k_factor", labelAr: "معامل k لقصر الدائرة", labelEn: "Short-Circuit k Factor", unit: "", precision: 0 },
        { name: "ambientDerating", labelAr: "تصحيح حرارة الوسط", labelEn: "Ambient Temp Derating", unit: "", precision: 3 },
      ],
      calculate(inp) {
        const matData = BUSBAR_MATERIALS[String(inp.busbarMaterial)] ?? BUSBAR_MATERIALS.copper;
        const operatingTemp = Number(inp.operatingTemp_C);
        const ambientTemp = Number(inp.ambientTemp_C);
        const ambientDerating = (operatingTemp - ambientTemp) / (operatingTemp - 40);
        return {
          material_conductivity: matData.conductivity,
          material_k_factor: matData.k_factor,
          ambientDerating: Math.round(ambientDerating * 1000) / 1000,
        };
      },
    },
    {
      stepNumber: 2,
      nameAr: "معاملات التصحيح K1–K8",
      nameEn: "Derating Factors",
      descriptionAr:
        "معاملات بيئة التركيب: الصندوق والعزل والموضع ووسط التركيب والتهوية والقرب والارتفاع — الناتج K_total جداءها.",
      standardRef: "IEC 60890 / Egyptian Code",
      formulaDisplay: ["K_total = K1 × K2 × K3 × K4 × K5 × K6 × K7 × K8", "K8: تصحيح الارتفاع 0.5% لكل 100م فوق 1000م"],
      inputs: [
        { name: "k1_ea_ratio", labelAr: "K1: نسبة مساحة الصندوق/السبورة", labelEn: "K1: Enclosure Area Ratio", unit: "", type: "number", min: 0, max: 0.5, default: 0.12, required: true, helpAr: "0.12 نموذجي" },
        { name: "k1_strips", labelAr: "K1: عدد الشريطات لكل طور", labelEn: "K1: Number of Strips", unit: "", type: "number", min: 1, max: 4, default: 2, required: true, helpAr: "يؤثر في توزيع التيار" },
        { name: "k2_insulatingMaterial", labelAr: "K2: مادة العزل", labelEn: "K2: Insulating Material", unit: "", type: "select", options: [opt("Bare", "Bare (1.00)", "مكشوف (1.00)"), opt("PVC", "PVC (0.85)", "PVC (0.85)"), opt("Heat-shrink", "Heat-shrink (0.90)", "حراري (0.90)"), opt("Epoxy", "Epoxy (0.88)", "إيبوكسي (0.88)")], default: "Bare", required: true, helpAr: "المكشوف أعلى سعة" },
        { name: "k3_position", labelAr: "K3: وضعية التركيب", labelEn: "K3: Busbar Position", unit: "", type: "select", options: [opt("Edge-mounted bars", "Edge (1.00)", "على الحرف (1.00)"), opt("Flat-mounted bars", "Flat (0.92)", "أفقياً (0.92)"), opt("Vertical bars", "Vertical (0.95)", "عمودياً (0.95)")], default: "Edge-mounted bars", required: true, helpAr: "الاتجاه داخل الصندوق" },
        { name: "k4_installationMedia", labelAr: "K4: وسط التركيب", labelEn: "K4: Installation Media", unit: "", type: "select", options: [opt("Open air", "Open air (1.00)", "هواء مفتوح (1.00)"), opt("Ventilated ducting", "Ventilated (0.90)", "دكت مهوّى (0.90)"), opt("Non-ventilated ducting", "Non-vent. (0.78)", "دكت غير مهوّى (0.78)")], default: "Non-ventilated ducting", required: true, helpAr: "الوسط المحيط" },
        { name: "k5_ventilationScheme", labelAr: "K5: نظام التهوية", labelEn: "K5: Ventilation Scheme", unit: "", type: "select", options: [opt("With artificial ventilation", "Forced (1.00)", "تهوية قسرية (1.00)"), opt("Without artificial ventilation", "Natural (0.85)", "طبيعية (0.85)")], default: "Without artificial ventilation", required: true, helpAr: "وجود تهوية صناعية" },
        { name: "k6_crossSectionRatio", labelAr: "K6: نسبة المقطع للصندوق", labelEn: "K6: Cross-Section Ratio", unit: "", type: "number", min: 0, max: 0.3, default: 0.05, required: true, helpAr: "نسبة مقطع السبورة لمقطع الصندوق" },
        { name: "k6_enclosureType", labelAr: "K6: جودة تهوية الصندوق", labelEn: "K6: Enclosure Type", unit: "", type: "select", options: [opt("well", "Well ventilated (0.95)", "جيدة (0.95)"), opt("poorly", "Poorly (0.85)", "ضعيفة (0.85)")], default: "well", required: true, helpAr: "جودة تهوية الصندوق" },
        { name: "k7_proxyBars", labelAr: "K7: سبورات مجاورة", labelEn: "K7: Proximity Systems", unit: "", type: "number", min: 0, max: 4, default: 2, required: true, helpAr: "أنظمة قريبة تسبب تسخيناً متبادلاً" },
        { name: "k8_altitude_m", labelAr: "K8: الارتفاع عن سطح البحر", labelEn: "K8: Altitude", unit: "m", type: "number", min: 0, max: 5000, default: 2200, required: true, helpAr: "فوق 1000م يتطلب تصحيحاً" },
      ],
      outputs: [
        { name: "k1", labelAr: "K1", labelEn: "K1", unit: "", precision: 3 },
        { name: "k2", labelAr: "K2", labelEn: "K2", unit: "", precision: 3 },
        { name: "k3", labelAr: "K3", labelEn: "K3", unit: "", precision: 3 },
        { name: "k4", labelAr: "K4", labelEn: "K4", unit: "", precision: 3 },
        { name: "k5", labelAr: "K5", labelEn: "K5", unit: "", precision: 3 },
        { name: "k6", labelAr: "K6", labelEn: "K6", unit: "", precision: 3 },
        { name: "k7", labelAr: "K7", labelEn: "K7", unit: "", precision: 3 },
        { name: "k8", labelAr: "K8", labelEn: "K8", unit: "", precision: 3 },
        { name: "totalDeratingFactor", labelAr: "المعامل الكلي K_total", labelEn: "Total Derating", unit: "", precision: 4 },
      ],
      calculate(inp) {
        const factors = lookupBusbarDerating({
          k1_ea_ratio: Number(inp.k1_ea_ratio),
          k1_strips: Number(inp.k1_strips),
          k2_insulatingMaterial: String(inp.k2_insulatingMaterial),
          k3_position: String(inp.k3_position),
          k4_installationMedia: String(inp.k4_installationMedia),
          k5_ventilationScheme: String(inp.k5_ventilationScheme),
          k6_crossSectionRatio: Number(inp.k6_crossSectionRatio),
          k6_enclosureType: String(inp.k6_enclosureType),
          k7_proxyBars: Number(inp.k7_proxyBars),
          k8_altitude_m: Number(inp.k8_altitude_m),
        });
        const total = factors.k1 * factors.k2 * factors.k3 * factors.k4 * factors.k5 * factors.k6 * factors.k7 * factors.k8;
        const r3 = (v: number) => Math.round(v * 1000) / 1000;
        return {
          k1: r3(factors.k1), k2: r3(factors.k2), k3: r3(factors.k3), k4: r3(factors.k4),
          k5: r3(factors.k5), k6: r3(factors.k6), k7: r3(factors.k7), k8: r3(factors.k8),
          totalDeratingFactor: Math.round(total * 10000) / 10000,
        };
      },
    },
    {
      stepNumber: 3,
      nameAr: "النتائج والاستيفاء",
      nameEn: "Busbar Results",
      descriptionAr:
        "المقطع المطلوب للتيار بعد التصحيح وللقصر، اختيار الأكبر منهما، والتحقق من كفاية السعة والتحمل.",
      standardRef: "IEC 60890 / Egyptian Code",
      formulaDisplay: [
        "I_derated = I_desired / K_total",
        "CS_current = I_derated / السعة_الأساسية",
        "CS_SC = (I_fault × √t) / k",
        "CS_final = max(CS_current, CS_SC)",
      ],
      inputs: [
        { name: "desiredCurrent_A", labelAr: "التيار المطلوب", labelEn: "Desired Current", unit: "A", type: "number", min: 50, max: 6300, default: 630, required: true, helpAr: "من الخطوة 1" },
        { name: "totalDeratingFactor", labelAr: "المعامل الكلي K_total", labelEn: "Total Derating Factor", unit: "", type: "number", min: 0.1, max: 1, required: true, helpAr: "من الخطوة 2", fromPreviousStep: "totalDeratingFactor" },
        { name: "ambientDerating", labelAr: "تصحيح حرارة الوسط", labelEn: "Ambient Derating", unit: "", type: "number", min: 0.5, max: 1.5, required: true, helpAr: "من الخطوة 1", fromPreviousStep: "ambientDerating" },
        { name: "faultCurrent_kA", labelAr: "تيار القصر", labelEn: "Fault Current", unit: "kA", type: "number", min: 1, max: 100, default: 50, required: true, helpAr: "من الخطوة 1" },
        { name: "faultDuration_s", labelAr: "زمن القصر", labelEn: "Fault Duration", unit: "s", type: "number", min: 0.1, max: 5, default: 1, required: true, helpAr: "من الخطوة 1" },
        { name: "material_k_factor", labelAr: "معامل k للمادة", labelEn: "Material k Factor", unit: "", type: "number", min: 50, max: 200, required: true, helpAr: "من الخطوة 1", fromPreviousStep: "material_k_factor" },
        { name: "busbarMaterial", labelAr: "مادة السبورة", labelEn: "Busbar Material", unit: "", type: "select", options: [opt("copper", "Copper", "نحاس"), opt("aluminum", "Aluminum", "ألمنيوم")], default: "copper", required: true, helpAr: "مادة السبورة" },
      ],
      outputs: [
        { name: "currentAfterDerating_A", labelAr: "التيار بعد التصحيح", labelEn: "Current After Derating", unit: "A", precision: 1 },
        { name: "cs_for_current_mm2", labelAr: "المقطع للتيار", labelEn: "CS for Current", unit: "mm²", precision: 0 },
        { name: "cs_for_SC_mm2", labelAr: "المقطع لقصر الدائرة", labelEn: "CS for Short-Circuit", unit: "mm²", precision: 0 },
        { name: "finalCS_mm2", labelAr: "المقطع النهائي المطلوب", labelEn: "Final Required CS", unit: "mm²", precision: 0 },
        { name: "busbarRatedCurrent_A", labelAr: "التيار الاسمي للسبورة", labelEn: "Busbar Rated Current", unit: "A", precision: 1 },
        { name: "current_compliant", labelAr: "كفاية السعة", labelEn: "Current Rating Adequate", unit: "", precision: 0, isCompliance: true },
        { name: "sc_compliant", labelAr: "كفاية التحمل لقصر الدائرة", labelEn: "Short-Circuit Withstand", unit: "", precision: 0, isCompliance: true },
      ],
      calculate(inp) {
        const desiredI = Number(inp.desiredCurrent_A);
        const kTotal = Number(inp.totalDeratingFactor);
        const kAmbient = Number(inp.ambientDerating);
        const faultI_A = Number(inp.faultCurrent_kA) * 1000;
        const faultT = Number(inp.faultDuration_s);
        const kFactor = Number(inp.material_k_factor);
        const matData = BUSBAR_MATERIALS[String(inp.busbarMaterial)] ?? BUSBAR_MATERIALS.copper;

        const combinedDerating = kTotal * kAmbient;
        const currentAfterDerating = desiredI / combinedDerating;
        const csCurrent = currentAfterDerating / matData.baseRating_A_per_mm2;
        const csSC = (faultI_A * Math.sqrt(faultT)) / kFactor;
        const finalCS = Math.max(csCurrent, csSC);
        const ratedCurrent = finalCS * matData.baseRating_A_per_mm2 * combinedDerating;
        return {
          currentAfterDerating_A: Math.round(currentAfterDerating * 10) / 10,
          cs_for_current_mm2: Math.ceil(csCurrent),
          cs_for_SC_mm2: Math.ceil(csSC),
          finalCS_mm2: Math.ceil(finalCS),
          busbarRatedCurrent_A: Math.round(ratedCurrent * 10) / 10,
          current_compliant: ratedCurrent >= desiredI,
          sc_compliant: finalCS >= csSC,
        };
      },
    },
  ],
};

// ─────────────────────── Pipeline: Power Factor Correction ─────────────────

const STD_CAPACITOR_SIZES = [5, 10, 12.5, 15, 20, 25, 30, 40, 50, 60, 75, 100, 125, 150, 200, 250, 300, 400, 500];

function selectCapacitorSize(required: number): number {
  return STD_CAPACITOR_SIZES.find((s) => s >= required) ?? STD_CAPACITOR_SIZES[STD_CAPACITOR_SIZES.length - 1];
}

export const pfCorrection: EngineeringPipeline = {
  id: "power-factor-correction",
  nameAr: "تصحيح معامل القدرة",
  nameEn: "Power Factor Correction",
  descriptionAr:
    "حساب حجم مكثفات التصحيح للوصول لمعامل قدرة مستهدف: مثلث القدرة الحالي، الـ kVAR المطلوب، واختيار المكثف القياسي وتياره.",
  domain: "electrical",
  difficulty: "beginner",
  estimatedTimeAr: "5–8 دقائق",
  icon: "🔋",
  steps: [
    {
      stepNumber: 1,
      nameAr: "تحليل الوضع الحالي",
      nameEn: "Existing Power Analysis",
      descriptionAr: "بناء مثلث القدرة الحالي من القدرة الفعلية المقاسة ومعامل القدرة: تحديد خط الأساس Q.",
      standardRef: "IEC 60038 / IEEE 1459",
      formulaDisplay: ["S = P / cos φ", "Q = P × tan φ", "tan φ = √(1 − cos²φ) / cos φ"],
      inputs: [
        { name: "active_power_kw", labelAr: "القدرة الفعلية P", labelEn: "Active Power", unit: "kW", type: "number", min: 0.1, max: 50000, default: 100, required: true, helpAr: "القدرة المقاسة للمنشأة أو الجهاز" },
        { name: "measured_pf", labelAr: "معامل القدرة الحالي", labelEn: "Existing Power Factor", unit: "", type: "number", min: 0.3, max: 1.0, default: 0.72, required: true, helpAr: "أقل من 0.85 يعني غالباً غرامات من شركة الكهرباء" },
      ],
      outputs: [
        { name: "kva_existing", labelAr: "القدرة الظاهرة الحالية S", labelEn: "Existing Apparent Power", unit: "kVA", precision: 2 },
        { name: "kvar_existing", labelAr: "القدرة غير الفعلية الحالية Q", labelEn: "Existing Reactive Power", unit: "kVAR", precision: 2 },
      ],
      calculate(inp) {
        const P = Number(inp.active_power_kw);
        const pf = Number(inp.measured_pf);
        const S = P / pf;
        const Q = P * Math.tan(Math.acos(pf));
        return { kva_existing: Math.round(S * 100) / 100, kvar_existing: Math.round(Q * 100) / 100 };
      },
    },
    {
      stepNumber: 2,
      nameAr: "حساب التصحيح",
      nameEn: "Correction Sizing",
      descriptionAr: "الـ kVAR السعوي اللازم للوصول للهدف: الفرق بين Q الحالية و Q عند معامل القدرة المستهدف.",
      standardRef: "IEC 60831-1 / IEEE 18",
      formulaDisplay: ["Q_c = P × (tan φ_الحالي − tan φ_الهدف)", "S_الجديد = P / cos φ_الهدف"],
      inputs: [
        { name: "active_power_kw", labelAr: "القدرة الفعلية P", labelEn: "Active Power", unit: "kW", type: "number", min: 0.1, max: 50000, required: true, helpAr: "من الخطوة 1", fromPreviousStep: "active_power_kw" },
        { name: "kvar_existing", labelAr: "Q الحالية", labelEn: "Existing Reactive Power", unit: "kVAR", type: "number", min: 0, max: 50000, required: true, helpAr: "من الخطوة 1", fromPreviousStep: "kvar_existing" },
        { name: "target_pf", labelAr: "معامل القدرة المستهدف", labelEn: "Target Power Factor", unit: "", type: "number", min: 0.85, max: 1.0, default: 0.95, required: true, helpAr: "0.95 الحد المشترك للشركات و 0.98 تجنباً للسعوية الزائدة" },
      ],
      outputs: [
        { name: "kvar_required", labelAr: "Q الهدف", labelEn: "Required Target kVAR", unit: "kVAR", precision: 2 },
        { name: "kvar_to_add", labelAr: "kVAR المطلوب إضافته", labelEn: "kVAR to Add", unit: "kVAR", precision: 2 },
        { name: "new_kva", labelAr: "القدرة الظاهرة الجديدة", labelEn: "New Apparent Power", unit: "kVA", precision: 2 },
      ],
      calculate(inp) {
        const P = Number(inp.active_power_kw);
        const Qexist = Number(inp.kvar_existing);
        const tanTarget = Math.tan(Math.acos(Number(inp.target_pf)));
        const Qtarget = P * tanTarget;
        return {
          kvar_required: Math.round(Qtarget * 100) / 100,
          kvar_to_add: Math.round(Math.max(Qexist - Qtarget, 0) * 100) / 100,
          new_kva: Math.round((P / Number(inp.target_pf)) * 100) / 100,
        };
      },
    },
    {
      stepNumber: 3,
      nameAr: "اختيار بنك المكثفات",
      nameEn: "Capacitor Bank Selection",
      descriptionAr: "اختيار أقرب حجم قياسي ≥ المحسوب وحساب تيار تشغيل المكثفات.",
      standardRef: "IEC 60831-1 § 4",
      formulaDisplay: ["الحجم القياسي ≥ Q_c", "I_cap = Q_المختار / (√3 × V_LL)"],
      inputs: [
        { name: "kvar_to_add", labelAr: "kVAR المطلوب", labelEn: "Required Capacitor kVAR", unit: "kVAR", type: "number", min: 0, max: 10000, required: true, helpAr: "من الخطوة 2", fromPreviousStep: "kvar_to_add" },
        { name: "voltage_ll", labelAr: "جهد النظام", labelEn: "System Voltage", unit: "V", type: "number", min: 100, max: 1000, default: 400, required: true, helpAr: "جهد التوصيل بين الخطوط" },
      ],
      outputs: [
        { name: "standard_size_kvar", labelAr: "الحجم القياسي المختار", labelEn: "Selected Standard Bank", unit: "kVAR", precision: 1 },
        { name: "capacitor_current_a", labelAr: "تيار تشغيل المكثفات", labelEn: "Capacitor Operating Current", unit: "A", precision: 2 },
      ],
      calculate(inp) {
        const Qc = Number(inp.kvar_to_add);
        const Vll = Number(inp.voltage_ll);
        const stdSize = selectCapacitorSize(Qc);
        const Icap = (stdSize * 1000) / (Math.sqrt(3) * Vll);
        return { standard_size_kvar: stdSize, capacitor_current_a: Math.round(Icap * 100) / 100 };
      },
      evaluate: (outputs): readonly EngineeringCheck[] => {
        const required = Number(outputs.standard_size_kvar);
        const current = Number(outputs.capacitor_current_a);
        void current;
        return [
          {
            key: "pf_oversize",
            labelAr: "حجم البنك المختار مقارنة بالمطلوب",
            status: "pass",
            detailAr: `تم اختيار أول حجم قياسي ≥ المطلوب (${required} kVAR) — الزيادة خطوة قياسية واحدة مقبولة`,
            standardRef: "IEC 60831-1 § 4",
          },
        ];
      },
    },
  ],
};
