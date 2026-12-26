/**
 * Bilingual chrome labels for the SINAMICS VFD MasterClass route (Wave
 * S3-BRAVE). Full AR/EN key parity is asserted by the wave test file.
 */
import type { Locale } from "@/lib/i18n";

export interface SinamicsLabels {
  badge: string;
  title: string;
  subtitle: string;
  tabCurriculum: string;
  tabInverter: string;
  tabMotor: string;
  tabPid: string;
  honestyChip: string;
  lessonsBadge: string;
  paramsBadge: string;
  durationBadge: string;
  keyTermsTitle: string;
  formulasTitle: string;
  fieldTipTitle: string;
  lessonMinutes: string;
  openLab: string;
  commissioningTitle: string;
  faultTitle: string;
  quizTitle: string;
  quizCheck: string;
  quizCorrect: string;
  quizWrong: string;
  explanationTitle: string;
  startScope: string;
  stopScope: string;
  autoVf: string;
  manualV: string;
  scopeGridLabel: string;
  scopeDcLabel: string;
  scopePwmLabel: string;
  rippleLabel: string;
  dutyLabel: string;
  runDrive: string;
  stopDrive: string;
  runningLabel: string;
  stoppedLabel: string;
  speedLabel: string;
  loadLabel: string;
  modeVf: string;
  modeSlvc: string;
  advancedTitle: string;
  trendTitle: string;
  enableDrive: string;
  off1: string;
  resetLab: string;
  loadShock: string;
  releaseLoad: string;
  overshootLabel: string;
  droopLabel: string;
  actualLabel: string;
  torqueLabel: string;
}

export const SINAMICS_LABELS: Readonly<Record<Locale, SinamicsLabels>> = {
  ar: {
    badge: "ماستر كلاس SINAMICS الكامل",
    title: "الماستر كلاس الصناعي لمحوّلات SINAMICS",
    subtitle:
      "منهج صناعي كامل بأربع محطات: منهج ثنائي اللغة بشرح مدرس عميق، مختبر فيزياء العاكس (تقويم → ناقل DC → PWM)، مختبر المحرك V/f والتحكم الشعاعي، ومختبر الضبط الحلقي P1460/P1462 — كل المحطات محركات حسابية حتمية تعمل فوراً.",
    tabCurriculum: "المنهج والمعايرة",
    tabInverter: "مختبر العاكس",
    tabMotor: "مختبر المحرك",
    tabPid: "مختبر الضبط الحلقي",
    honestyChip: "محركات حتمية 100% — صفر صندوق أسود",
    lessonsBadge: "دروس",
    paramsBadge: "بارامتر معايرة",
    durationBadge: "ساعة تدريب",
    keyTermsTitle: "المصطلحات الصناعية الإنجليزية",
    formulasTitle: "معادلات أساسية",
    fieldTipTitle: "من الميدان",
    lessonMinutes: "دقيقة",
    openLab: "افتح المختبر المقترن",
    commissioningTitle: "جدول المعايرة الصناعية (p-codes)",
    faultTitle: "قاعدة بيانات أعطال العاكسات",
    quizTitle: "اختبار الإتقان الصناعي",
    quizCheck: "تحقق من الإجابة",
    quizCorrect: "إجابة صحيحة",
    quizWrong: "أعد التفكير — راجع الشرح",
    explanationTitle: "الشرح",
    startScope: "بدء التشغيل",
    stopScope: "إيقاف",
    autoVf: "الوضع: V/f تلقائي",
    manualV: "الوضع: جهذ يدوي",
    scopeGridLabel: "المدخل AC (L1, L2, L3)",
    scopeDcLabel: "ناقل DC (بعد المقوّم)",
    scopePwmLabel: "خرج PWM (IGBT)",
    rippleLabel: "تموج الناقل",
    dutyLabel: "نسبة النبضات النشطة",
    runDrive: "تشغيل المحرك",
    stopDrive: "إيقاف المحرك",
    runningLabel: "يعمل",
    stoppedLabel: "متوقف",
    speedLabel: "التردد المطلوب",
    loadLabel: "الحمل الميكانيكي",
    modeVf: "تحكم V/f",
    modeSlvc: "تحكم شعاعي SLVC",
    advancedTitle: "بارامترات متقدمة",
    trendTitle: "منحنى التشغيل الحي",
    enableDrive: "تسليح العاكس",
    off1: "OFF1 — إيقاف",
    resetLab: "تصفير المختبر",
    loadShock: "صدمة حمل",
    releaseLoad: "فك الحمل",
    overshootLabel: "نسبة التجاوز",
    droopLabel: "الخطأ الساكن",
    actualLabel: "الفعلي",
    torqueLabel: "العزم",
  },
  en: {
    badge: "Complete SINAMICS MasterClass",
    title: "The Industrial SINAMICS VFD MasterClass",
    subtitle:
      "A full industrial curriculum in four stations: a bilingual syllabus with deep instructor notes, the inverter physics lab (rectifier → DC link → PWM), the V/f & sensorless-vector motor lab, and the p1460/p1462 closed-loop tuning lab — all powered by deterministic engines running instantly.",
    tabCurriculum: "Curriculum & Commissioning",
    tabInverter: "Inverter Lab",
    tabMotor: "Motor Lab",
    tabPid: "Closed-Loop Lab",
    honestyChip: "100% deterministic engines — no black box",
    lessonsBadge: "lessons",
    paramsBadge: "commissioning parameters",
    durationBadge: "training hours",
    keyTermsTitle: "English industrial terminology",
    formulasTitle: "Key equations",
    fieldTipTitle: "From the field",
    lessonMinutes: "min",
    openLab: "Open the paired lab",
    commissioningTitle: "Industrial commissioning table (p-codes)",
    faultTitle: "Drive fault-code database",
    quizTitle: "Industrial mastery quiz",
    quizCheck: "Check answer",
    quizCorrect: "Correct",
    quizWrong: "Think again — review the explanation",
    explanationTitle: "Explanation",
    startScope: "Start power",
    stopScope: "Stop",
    autoVf: "Mode: V/f auto",
    manualV: "Mode: manual volts",
    scopeGridLabel: "AC INPUT (L1, L2, L3)",
    scopeDcLabel: "DC LINK BUS",
    scopePwmLabel: "PWM OUTPUT (IGBT)",
    rippleLabel: "Bus ripple",
    dutyLabel: "Active pulse share",
    runDrive: "START DRIVE",
    stopDrive: "STOP DRIVE",
    runningLabel: "RUNNING",
    stoppedLabel: "STOPPED",
    speedLabel: "Frequency setpoint",
    loadLabel: "Mechanical load",
    modeVf: "V/f control",
    modeSlvc: "SLVC (vector)",
    advancedTitle: "Advanced parameters",
    trendTitle: "Live trend",
    enableDrive: "Enable drive",
    off1: "OFF1 (stop)",
    resetLab: "Reset lab",
    loadShock: "Apply load shock",
    releaseLoad: "Release load",
    overshootLabel: "Overshoot",
    droopLabel: "Steady-state error",
    actualLabel: "Actual",
    torqueLabel: "Torque",
  },
};

export function sinamicsLabels(locale: Locale): SinamicsLabels {
  return SINAMICS_LABELS[locale];
}
