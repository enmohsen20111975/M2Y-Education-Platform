/**
 * Bilingual chrome labels for the AC/RLC + Pipe Network Lab (S3-OPERA
 * MEGA-F). Engine summary items carry their own bilingual labels; this
 * dictionary covers chrome, tabs, guidance and export actions.
 */

export interface AcPipeChromeLabels {
  badge: string;
  title: string;
  subtitle: string;
  tabAc: string;
  tabPipe: string;
  paramsTitle: string;
  formulasTitle: string;
  summaryTitle: string;
  chartAcTitle: string;
  chartPipeTitle: string;
  phasorTitle: string;
  exportCsv: string;
  reset: string;
  computeError: string;
  guidanceAc: string;
  guidancePipe: string;
  correctionTitle: string;
  correctionBody: string;
  correctionNone: string;
  offlineNote: string;
  logAxisNote: string;
}

export const AC_PIPE_LABELS: Readonly<Record<"ar" | "en", AcPipeChromeLabels>> = {
  ar: {
    badge: "مختبر كهربية وهيدروليكا صناعي",
    title: "مختبر AC/RLC وتصحيح معامل القدرة وشبكات المواسير",
    subtitle:
      "محركان حتميان 100% داخل متصفحك: حل دوائر RLC تواليًا وتوازيًا (XL، XC، |Z|، φ، التيار، مثلث القدرات، الرنين f₀ وعامل الجودة) مع حساب بنك المكثفات kVAR/µF اللازم لرفع معامل القدرة إلى هدفك، وشبكة مواسير بدارسي-فايسباخ وعامل احتكاك Swamee-Jain مع حل توازي الفرعين بالتنصيف وخطوط الطاقة EGL/HGL فوق ECharts.",
    tabAc: "دائرة AC/RLC وتصحيح معامل القدرة",
    tabPipe: "شبكة المواسير والفواقد",
    paramsTitle: "معاملات المحرك",
    formulasTitle: "المعادلات المستخدمة",
    summaryTitle: "نتائج الحساب اللحظية",
    chartAcTitle: "منحنيات الممانعة والطور حول الرنين (مقياس لوغاريتمي)",
    chartPipeTitle: "خط الطاقة EGL والخط الهيدروليكي HGL",
    phasorTitle: "أشعة الجهد والتيار (V على المحور الحقيقي، I بزاوية −φ)",
    exportCsv: "تصدير CSV",
    reset: "إعادة الضبط",
    computeError: "قيم المعاملات خارج النطاق الفيزيائي — اضبط المؤشرات وأعد المحاولة.",
    guidanceAc:
      "دليل ميداني: معامل قدرة 0.70 عند حمل صناعي يعني فواقد وفواتير أعلى وغرامات من شركة الكهرباء؛ اسحب المؤشرات حتى تقرأ Qc المطلوبة بالـkVAR ثم اختر بنك مكثفات قريب من قيمة C المحسوبة. عند الرنين (f = f₀) تكون XL = XC فتسقط الممانعة إلى R في التوالي وترتفع إلى قيمة قصوى في التوازي — نفس الرياضيات التي تحكم مرشحات التوزيات ومفاعلات الإشعال.",
    guidancePipe:
      "دليل ميداني: في التوالي يمر التدفق نفسه بكل الخطوط فتتراكم الفواقد؛ في التوازي يتوزع التدفق حتى يتساوى فقد الرأس بين الفرعين — القيمتان Q₁ وQ₂ المحسوبتان بالتنصيف هما الحل الهندسي الفعلي. راقب رقم رينولدز ونمط الجريان: صفائحي تحت 2300، انتقالي حتى 4000، مضطرب فوقه، وSwamee-Jain يعطي عامل الاحتكاك مباشرة من الخشونة ورينولدز.",
    correctionTitle: "تصحيح معامل القدرة — بنك المكثفات",
    correctionBody: "لرفع معامل القدرة من القيمة الحالية إلى الهدف نحتاج بنك مكثفات يولّد القدرة غير الفعالة الناقصة:",
    correctionNone: "معامل القدرة الحالي عند الهدف أو أعلى منه بالفعل — لا حاجة لمكثفات عند هذه النقطة.",
    offlineNote: "كل الحسابات والرسوم تعمل في متصفحك بمعادلات مغلقة الصيغة — صفر خوادم، صفر ادعاءات ذكاء اصطناعي.",
    logAxisNote: "المحور الأفقي لوغاريتمي حول تردد الرنين f₀ (من f₀/10 إلى 10·f₀).",
  },
  en: {
    badge: "Industrial electrical & hydraulics lab",
    title: "AC/RLC, Power-Factor Correction & Pipe Network Lab",
    subtitle:
      "Two 100% deterministic in-browser engines: series/parallel RLC solution (XL, XC, |Z|, φ, current, power triangle, resonance f₀ and quality factor) with exact capacitor-bank kVAR/µF sizing to reach your PF target, plus a Darcy-Weisbach / Swamee-Jain pipe network with bisection-solved 2-branch parallel flow balance and EGL/HGL grade lines on ECharts.",
    tabAc: "AC/RLC circuit & PF correction",
    tabPipe: "Pipe network & head losses",
    paramsTitle: "Engine parameters",
    formulasTitle: "Formulas used",
    summaryTitle: "Live computed results",
    chartAcTitle: "Impedance & phase around resonance (log scale)",
    chartPipeTitle: "Energy Grade Line (EGL) & Hydraulic Grade Line (HGL)",
    phasorTitle: "Voltage & current phasors (V on the real axis, I at −φ)",
    exportCsv: "Export CSV",
    reset: "Reset",
    computeError: "Parameters are outside the physical range — adjust the sliders and retry.",
    guidanceAc:
      "Field guidance: a 0.70 PF on an industrial load means higher losses, bills and utility penalties; move the sliders until you read the required Qc in kVAR, then pick a capacitor bank near the computed C. At resonance (f = f₀), XL = XC so impedance collapses to R in series and peaks in parallel — the same math behind detuning filters and reactor coils.",
    guidancePipe:
      "Field guidance: in series the same flow passes every pipe and losses accumulate; in parallel flow splits until both branches share equal head loss — the Q₁/Q₂ from bisection IS the engineering solution. Watch Reynolds and the regime: laminar below 2300, transitional to 4000, turbulent above, with Swamee-Jain giving f directly from roughness and Re.",
    correctionTitle: "Power-factor correction — capacitor bank",
    correctionBody: "To raise PF from the current value to the target you need a capacitor bank supplying the missing reactive power:",
    correctionNone: "Current PF is already at/above the target — no capacitors needed at this operating point.",
    offlineNote: "All computation and plotting run in your browser with closed-form equations — zero servers, zero AI claims.",
    logAxisNote: "The frequency axis is logarithmic around resonance f₀ (f₀/10 → 10·f₀).",
  },
};

export function acPipeLabels(locale: string): AcPipeChromeLabels {
  return AC_PIPE_LABELS[locale === "en" ? "en" : "ar"];
}
