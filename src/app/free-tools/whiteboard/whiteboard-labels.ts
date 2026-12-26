/**
 * Bilingual chrome labels for the Freehand Engineering Whiteboard
 * (S3-OPERA MEGA-F). Honest positioning: a deterministic vector sketch tool
 * running entirely in the browser — no AI, no cloud, no accounts.
 */

export interface WhiteboardChromeLabels {
  badge: string;
  title: string;
  subtitle: string;
  toolsAria: string;
  toolSelect: string;
  toolStroke: string;
  toolLine: string;
  toolArrow: string;
  toolRect: string;
  toolEllipse: string;
  toolBlock: string;
  toolText: string;
  colorLabel: string;
  widthLabel: string;
  snap: string;
  zoomIn: string;
  zoomOut: string;
  zoomReset: string;
  undo: string;
  redo: string;
  deleteSelected: string;
  clearAll: string;
  sketchesTitle: string;
  sketchFeeder: string;
  sketchPiping: string;
  sketchFreebody: string;
  sketchBlank: string;
  exportTitle: string;
  exportSvg: string;
  exportPng: string;
  saveJson: string;
  loadJson: string;
  glyphsTitle: string;
  textEditTitle: string;
  textEditHint: string;
  loadError: string;
  elementsCount: string;
  offlineNote: string;
  glyphLabels: Readonly<Record<"motor" | "pump" | "valve" | "resistor" | "capacitor" | "plc", string>>;
}

export const WHITEBOARD_LABELS: Readonly<Record<"ar" | "en", WhiteboardChromeLabels>> = {
  ar: {
    badge: "سبورة هندسية حرة",
    title: "السبورة الهندسية الحرة — رسم متجهي SVG داخل متصفحك",
    subtitle:
      "ارسم بحرية بخط اليد، خطوط وأسهم ومستطيلات ودوائر، وكتل هندسية جاهزة (محرك، مضخة صمام، مقاومة، مكثف، PLC) وملاحظات ثنائية اللغة — مع تراجع/إعادة، محاذاة للشبكة، 4 مخططات جاهزة بنقرة، وتصدير SVG/PNG/JSON. محرك متجهي حتمي 100% بدون أي خادم أو ذكاء اصطناعي.",
    toolsAria: "اختيار أداة الرسم",
    toolSelect: "تحديد",
    toolStroke: "خط حر",
    toolLine: "خط",
    toolArrow: "سهم",
    toolRect: "مستطيل",
    toolEllipse: "دائرة",
    toolBlock: "كتلة هندسية",
    toolText: "ملاحظة نصية",
    colorLabel: "اللون",
    widthLabel: "السماكة",
    snap: "محاذاة الشبكة",
    zoomIn: "تكبير",
    zoomOut: "تصغير",
    zoomReset: "إعادة العرض",
    undo: "تراجع",
    redo: "إعادة",
    deleteSelected: "حذف المحدد",
    clearAll: "مسح الكل",
    sketchesTitle: "مخططات جاهزة",
    sketchFeeder: "مغذي كهربائي",
    sketchPiping: "توصيلات مضخة",
    sketchFreebody: "مخطط الجسم الحر",
    sketchBlank: "شبكة فارغة",
    exportTitle: "تصدير وحفظ",
    exportSvg: "تصدير SVG",
    exportPng: "تصدير PNG",
    saveJson: "حفظ JSON",
    loadJson: "فتح JSON",
    glyphsTitle: "الكتل الهندسية",
    textEditTitle: "تحرير الملاحظة",
    textEditHint: "عدّل نص الملاحظة المحددة هنا (يدعم أسطرًا متعددة).",
    loadError: "ملف JSON غير صالح — تحقق من أن الملف حُفظ من هذه السبورة.",
    elementsCount: "عنصرًا",
    offlineNote: "الرسم والتصدير يعملان بالكامل في متصفحك — ملفك لا يُرفع لأي خادم إطلاقًا.",
    glyphLabels: { motor: "محرك", pump: "مضخة", valve: "صمام", resistor: "مقاومة", capacitor: "مكثف", plc: "PLC" },
  },
  en: {
    badge: "Freehand engineering whiteboard",
    title: "Engineering Whiteboard — freehand vector SVG in your browser",
    subtitle:
      "Sketch freely with the pen, lines, arrows, rectangles and ellipses, ready engineering blocks (motor, pump, valve, resistor, capacitor, PLC) and bilingual text notes — with undo/redo, snap-to-grid, 4 one-click starter sketches and SVG/PNG/JSON export. A 100% deterministic vector engine with no server and no AI.",
    toolsAria: "Pick a drawing tool",
    toolSelect: "Select",
    toolStroke: "Freehand",
    toolLine: "Line",
    toolArrow: "Arrow",
    toolRect: "Rectangle",
    toolEllipse: "Ellipse",
    toolBlock: "Engineering block",
    toolText: "Text note",
    colorLabel: "Color",
    widthLabel: "Stroke width",
    snap: "Snap to grid",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    zoomReset: "Reset view",
    undo: "Undo",
    redo: "Redo",
    deleteSelected: "Delete selected",
    clearAll: "Clear all",
    sketchesTitle: "Starter sketches",
    sketchFeeder: "Electrical feeder",
    sketchPiping: "Pump piping",
    sketchFreebody: "Free-body diagram",
    sketchBlank: "Blank grid",
    exportTitle: "Export & save",
    exportSvg: "Export SVG",
    exportPng: "Export PNG",
    saveJson: "Save JSON",
    loadJson: "Open JSON",
    glyphsTitle: "Engineering blocks",
    textEditTitle: "Edit note",
    textEditHint: "Edit the selected text note here (multi-line supported).",
    loadError: "Invalid JSON file — make sure it was saved from this whiteboard.",
    elementsCount: "elements",
    offlineNote: "Drawing and export run entirely in your browser — your file never touches a server.",
    glyphLabels: { motor: "Motor", pump: "Pump", valve: "Valve", resistor: "Resistor", capacitor: "Capacitor", plc: "PLC" },
  },
};

export function whiteboardLabels(locale: string): WhiteboardChromeLabels {
  return WHITEBOARD_LABELS[locale === "en" ? "en" : "ar"];
}

/** Block default sizes + bilingual default labels inserted by the tool. */
export const WB_BLOCK_PRESETS: Readonly<Record<string, { width: number; height: number; labelAr: string; labelEn: string }>> = {
  motor: { width: 110, height: 80, labelAr: "محرك", labelEn: "Motor" },
  pump: { width: 110, height: 80, labelAr: "مضخة", labelEn: "Pump" },
  valve: { width: 90, height: 60, labelAr: "صمام", labelEn: "Valve" },
  resistor: { width: 120, height: 40, labelAr: "مقاومة", labelEn: "Resistor" },
  capacitor: { width: 90, height: 60, labelAr: "مكثف", labelEn: "Capacitor" },
  plc: { width: 120, height: 80, labelAr: "وحدة تحكم", labelEn: "PLC unit" },
};
