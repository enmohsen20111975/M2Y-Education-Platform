/**
 * Physical & engineering reference data (P2-EQUATIONS-SCIENTIFIC).
 * SI constants use CODATA 2018 exact/derived values; mechanical tables carry
 * the real rows harvested from the staged mechanical-calculator corpus
 * (materials, friction, bolt grades, thermal expansion, pipe schedules,
 * W-shapes, stress concentration).
 */

export interface PhysicalConstant {
  symbol: string;
  nameAr: string;
  nameEn: string;
  value: number;
  /** Exact CODATA 2018 value flag. */
  exact: boolean;
  unit: string;
  /** In-evaluator symbol (usable in equations & solvers via `constantsScope`). */
  key: string;
}

// CODATA 2018 (exact where marked — SI redefinition constants).
export const PHYSICAL_CONSTANTS: readonly PhysicalConstant[] = [
  { key: "c", symbol: "c", nameAr: "سرعة الضوء في الفراغ", nameEn: "Speed of light in vacuum", value: 299792458, exact: true, unit: "m/s" },
  { key: "h", symbol: "h", nameAr: "ثابت بلانك", nameEn: "Planck constant", value: 6.62607015e-34, exact: true, unit: "J·s" },
  { key: "hbar", symbol: "ħ", nameAr: "ثابت بلانك المختزل", nameEn: "Reduced Planck constant", value: 1.054571817e-34, exact: false, unit: "J·s" },
  { key: "e_charge", symbol: "e", nameAr: "شحنة الإلكترون الابتدائية", nameEn: "Elementary charge", value: 1.602176634e-19, exact: true, unit: "C" },
  { key: "NA", symbol: "N_A", nameAr: "عدد أفوجادرو", nameEn: "Avogadro constant", value: 6.02214076e23, exact: true, unit: "1/mol" },
  { key: "kB", symbol: "k_B", nameAr: "ثابت بولتزمان", nameEn: "Boltzmann constant", value: 1.380649e-23, exact: true, unit: "J/K" },
  { key: "G", symbol: "G", nameAr: "ثابت الجذب العام", nameEn: "Newtonian gravitation", value: 6.6743e-11, exact: false, unit: "m³/(kg·s²)" },
  { key: "g", symbol: "g", nameAr: "التسارع الجذبي القياسي", nameEn: "Standard gravity", value: 9.80665, exact: true, unit: "m/s²" },
  { key: "R_gas", symbol: "R", nameAr: "ثابت الغازات العام", nameEn: "Molar gas constant", value: 8.31446261815324, exact: true, unit: "J/(mol·K)" },
  { key: "F_faraday", symbol: "F", nameAr: "ثابت فاراداي", nameEn: "Faraday constant", value: 96485.33212, exact: true, unit: "C/mol" },
  { key: "sigma_SB", symbol: "σ", nameAr: "ثابت ستيفان-بولتزمان", nameEn: "Stefan-Boltzmann constant", value: 5.670374419e-8, exact: false, unit: "W/(m²·K⁴)" },
  { key: "eps0", symbol: "ε₀", nameAr: "نفاذية الفراغ الكهربائية", nameEn: "Vacuum permittivity", value: 8.8541878128e-12, exact: false, unit: "F/m" },
  { key: "mu0", symbol: "μ₀", nameAr: "نفاذية الفراغ المغناطيسية", nameEn: "Vacuum permeability", value: 1.25663706212e-6, exact: false, unit: "N/A²" },
  { key: "me", symbol: "mₑ", nameAr: "كتلة الإلكترون", nameEn: "Electron mass", value: 9.1093837015e-31, exact: false, unit: "kg" },
  { key: "mp", symbol: "mₚ", nameAr: "كتلة البروتون", nameEn: "Proton mass", value: 1.67262192369e-27, exact: false, unit: "kg" },
  { key: "mn", symbol: "mₙ", nameAr: "كتلة النيوترون", nameEn: "Neutron mass", value: 1.67492749804e-27, exact: false, unit: "kg" },
  { key: "u_amu", symbol: "u", nameAr: "وحدة الكتلة الذرية", nameEn: "Atomic mass unit", value: 1.6605390666e-27, exact: false, unit: "kg" },
  { key: "Vm_molar", symbol: "V_m", nameAr: "حجم المول القياسي (غاز مثالي)", nameEn: "Molar volume (STP)", value: 22.414e-3, exact: false, unit: "m³/mol" },
  { key: "P_atm", symbol: "P_atm", nameAr: "الضغط الجوي القياسي", nameEn: "Standard atmosphere", value: 101325, exact: true, unit: "Pa" },
  { key: "rho_water", symbol: "ρ_w", nameAr: "كثافة الماء عند 4°م", nameEn: "Water density (4°C)", value: 999.972, exact: false, unit: "kg/m³" },
];

/** Numeric scope usable with the safe evaluator (constants keys → values). */
export function constantsScope(): Record<string, number> {
  return Object.fromEntries(PHYSICAL_CONSTANTS.map((constant) => [constant.key, constant.value]));
}

export interface MechanicalTable {
  id: string;
  titleAr: string;
  titleEn: string;
  standardRef?: string;
  columns: readonly string[];
  rows: readonly (readonly string[])[];
}

// Rows harvested verbatim from the staged mechanical-calculator corpus.
export const MECHANICAL_TABLES: readonly MechanicalTable[] = [
  {
    id: "common-materials",
    titleAr: "خصائص المعادن الشائعة",
    titleEn: "Properties of Common Metals",
    columns: ["المادة", "معامل يونغ (GPa)", "إجهاد الخضوع (MPa)", "الكثافة (kg/m³)"],
    rows: [
      ["فولاذ إنشائي (A36)", "200", "250", "7850"],
      ["ألمنيوم (6061-T6)", "69", "276", "2700"],
      ["تيتانيوم (Ti-6Al-4V)", "114", "830", "4430"],
      ["نحاس", "117", "70", "8960"],
      ["برونز أصفر (Brass)", "105", "95", "8730"],
    ],
  },
  {
    id: "friction-coefficients",
    titleAr: "معاملات الاحتكاك",
    titleEn: "Coefficients of Friction",
    columns: ["المادة 1", "المادة 2", "احتكاك ساكن μs", "احتكاك حركي μk"],
    rows: [
      ["فولاذ", "فولاذ", "0.74", "0.57"],
      ["فولاذ مُزيّت", "فولاذ مُزيّت", "0.16", "0.09"],
      ["ألمنيوم", "فولاذ", "0.61", "0.47"],
      ["نحاس", "فولاذ", "0.53", "0.36"],
      ["برونز أصفر", "فولاذ", "0.51", "0.44"],
      ["تفلون (PTFE)", "فولاذ", "0.04", "0.04"],
      ["مطاط", "خرسانة جافة", "1.0", "0.8"],
      ["مطاط", "خرسانة مبللة", "0.3", "0.25"],
      ["خشب", "خشب", "0.25–0.5", "0.2"],
    ],
  },
  {
    id: "bolt-grades",
    titleAr: "درجات البراغي والقوة (SAE و ISO)",
    titleEn: "Bolt Grades & Strength",
    standardRef: "SAE J429 / ISO 898-1",
    columns: ["الدرجة/الكلاس", "النظام", "إجهاد الإثبات (MPa)", "إجهاد الخضوع (MPa)", "إجهاد الشد (MPa)"],
    rows: [
      ["SAE Grade 2", "إمبراطوري", "379", "393", "510"],
      ["SAE Grade 5", "إمبراطوري", "586", "634", "827"],
      ["SAE Grade 8", "إمبراطوري", "827", "896", "1034"],
      ["ISO Class 8.8", "متري", "580", "640", "800"],
      ["ISO Class 10.9", "متري", "830", "940", "1040"],
      ["ISO Class 12.9", "متري", "970", "1100", "1220"],
    ],
  },
  {
    id: "stress-concentration",
    titleAr: "معاملات تركيز الإجهاد Kt",
    titleEn: "Stress Concentration Factors",
    columns: ["الشكل الهندسي", "نوع الإجهاد", "Kt (مدى تقريبي)"],
    rows: [
      ["عمود دائري بفلّي", "انحناء", "1.3–2.5"],
      ["عمود دائري بفلّي", "التواء", "1.2–2.0"],
      ["عمود دائري بفتحة مستعرضة", "انحناء", "2.0–3.0"],
      ["شريط مسطح بفلّي", "شد", "1.4–2.8"],
      ["شريط مسطح بفتحة وسطية", "شد", "2.0–3.0"],
    ],
  },
  {
    id: "thermal-expansion",
    titleAr: "معاملات التمدد الحراري",
    titleEn: "Thermal Expansion Coefficients",
    columns: ["المادة", "α [µm/(m·°م)]", "α [µin/(in·°F)]"],
    rows: [
      ["فولاذ إنشائي", "12.0", "6.7"],
      ["فولاذ مقاوم للصدأ (304)", "17.3", "9.6"],
      ["ألمنيوم", "23.1", "12.8"],
      ["نحاس", "16.5", "9.2"],
      ["برونز أصفر", "20.5", "11.4"],
      ["تيتانيوم", "8.6", "4.8"],
      ["زجاج", "9.0", "5.0"],
      ["PVC", "54.0", "30.0"],
    ],
  },
  {
    id: "pipe-schedules",
    titleAr: "جدولة الأنابيب الشائعة",
    titleEn: "Common Pipe Schedules",
    standardRef: "ASME B36.10M",
    columns: ["المقاس الاسمي", "OD جدول 40 (mm)", "سماكة جدول 40 (mm)", "سماكة جدول 80 (mm)"],
    rows: [
      ['1"', "33.4", "3.38", "4.55"],
      ['2"', "60.3", "3.91", "5.54"],
      ['4"', "114.3", "6.02", "8.56"],
      ['6"', "168.3", "7.11", "10.97"],
    ],
  },
  {
    id: "w-shapes",
    titleAr: "مقاسات الجسور W الشائعة",
    titleEn: "Common I-Beam W-Shapes",
    standardRef: "AISC",
    columns: ["التسمية", "المساحة (mm²)", "العمق (mm)", "سماكة الويب (mm)", "عرض الشفة (mm)", "سماكة الشفة (mm)", "Ix (10⁶ mm⁴)"],
    rows: [
      ["W150x22", "2850", "157", "6.6", "103", "9.3", "12.1"],
      ["W200x31", "4000", "207", "6.2", "134", "9.1", "29.9"],
      ["W250x45", "5700", "258", "7.4", "148", "11.8", "66.2"],
      ["W310x52", "6650", "308", "8.4", "166", "11.9", "111"],
      ["W360x64", "8190", "356", "8", "172", "13.5", "178"],
    ],
  },
];

export function getMechanicalTable(id: string): MechanicalTable | undefined {
  return MECHANICAL_TABLES.find((table) => table.id === id);
}
