/**
 * Bilingual chrome labels for the 13-in-1 mechanical/civil/AC workbench
 * (Wave S3-BRAVE). The shell copy files are owned elsewhere, so the workbench
 * owns this canonical AR/EN dictionary — full key parity is asserted by the
 * wave test file.
 */
import type { Locale } from "@/lib/i18n";

export interface WorkbenchLabels {
  badge: string;
  title: string;
  subtitle: string;
  disciplineFilterAria: string;
  simPickerAria: string;
  simsCount: string;
  paramsTitle: string;
  readoutsTitle: string;
  formulaTitle: string;
  fieldNoteTitle: string;
  resetValues: string;
  statusOk: string;
  statusWarning: string;
  statusFailure: string;
  disciplineNames: Record<string, string>;
  honestyChip: string;
  rangeHint: string;
  stallBanner: string;
  failureBanner: string;
}

export const WORKBENCH_LABELS: Readonly<Record<Locale, WorkbenchLabels>> = {
  ar: {
    badge: "ورشة المحاكيات الصناعية 13 في 1",
    title: "ورشة محاكيات الميكانيكا والمدني والكهرباء",
    subtitle:
      "13 محاكي هندسي حتمي 100% من موسوعة الورشة: جوائز وخرسانة وتروس وعزم ومكابس حرارية وتدفق ورفع جنح ومحرك كارنو وموجة جيبية ومحول وأشكال ليساجو — كل قيمة تُحسب بمعادلة معلنة أمامك، فوراً وفي المتصفح.",
    disciplineFilterAria: "تصفية المحاكيات حسب التخصص",
    simPickerAria: "اختيار المحاكي",
    simsCount: "محاكي",
    paramsTitle: "معاملات التشغيل",
    readoutsTitle: "قراءات حية",
    formulaTitle: "المعادلة الحاكمة",
    fieldNoteTitle: "من الميدان",
    resetValues: "استعادة القيم الافتراضية",
    statusOk: "تشغيل سليم",
    statusWarning: "تنبيه ميداني",
    statusFailure: "خطر — تجاوز حد",
    disciplineNames: {
      mechanical: "ميكانيكا",
      civil: "مدني وإنشائي",
      "fluid-thermal": "سيالات وحرارة",
      "ac-electrical": "كهرباء مترددة",
    },
    honestyChip: "محركات حسابية حتمية — صفر وعود غير مدعومة",
    rangeHint: "اسحب المؤشرات وشاهد القراءات والرسم يتحدثان لحظياً",
    stallBanner: "انهيار الرفع (Stall): انخفض الرفع بشدة وارتفعت المقاومة — انزل الزاوية إلى النطاق الأمثل",
    failureBanner: "تجاوز حد الفشل — راجع القيمة قبل المتابعة",
  },
  en: {
    badge: "13-in-1 Industrial Simulator Workbench",
    title: "Mechanical, Civil & AC Electrical Simulators",
    subtitle:
      "13 fully deterministic engineering simulators: beams, concrete, gears, torque, thermal pistons, pipe flow, airfoil lift, the Carnot engine, sine waves, transformers and Lissajous figures — every value computed from a published equation, instantly, in your browser.",
    disciplineFilterAria: "Filter simulators by discipline",
    simPickerAria: "Pick a simulator",
    simsCount: "simulators",
    paramsTitle: "Operating parameters",
    readoutsTitle: "Live readouts",
    formulaTitle: "Governing equation",
    fieldNoteTitle: "From the field",
    resetValues: "Reset to defaults",
    statusOk: "Nominal",
    statusWarning: "Field advisory",
    statusFailure: "Limit exceeded",
    disciplineNames: {
      mechanical: "Mechanical",
      civil: "Civil & Structural",
      "fluid-thermal": "Fluid & Thermal",
      "ac-electrical": "AC Electrical",
    },
    honestyChip: "Deterministic engines — zero unbacked promises",
    rangeHint: "Drag the sliders and watch the readouts and drawing update live",
    stallBanner: "Stall: lift collapsed and drag spiked — bring the angle back to the optimum band",
    failureBanner: "A failure limit was exceeded — review the value before continuing",
  },
};

export function workbenchLabels(locale: Locale): WorkbenchLabels {
  return WORKBENCH_LABELS[locale];
}
