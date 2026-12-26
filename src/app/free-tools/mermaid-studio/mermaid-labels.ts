/**
 * Bilingual chrome labels for the Mermaid Diagram-as-Code Studio (S3-OPERA).
 * Template names/descriptions live in the domain catalog; this dictionary
 * covers the studio chrome consumed by the client view.
 */

export interface MermaidChromeLabels {
  badge: string;
  title: string;
  subtitle: string;
  templatesAria: string;
  editorTitle: string;
  previewTitle: string;
  renderError: string;
  structureError: string;
  downloadSvg: string;
  downloadPng: string;
  copyCode: string;
  copied: string;
  themeLabel: string;
  strictBadge: string;
  offlineNote: string;
  kindBadge: string;
  linesLabel: string;
}

export const MERMAID_LABELS: Readonly<Record<"ar" | "en", MermaidChromeLabels>> = {
  ar: {
    badge: "استوديو المخططات ككود",
    title: "استوديو Mermaid — مخططاتك ككود جاهز للنسخ",
    subtitle:
      "عشرة قوالب هندسية وتعليمية جاهزة (RCM، مخطط أحادي، تشخيص مضخة، تسلسل بدء، آلة حالة PLC، Gantt، خريطة ذهنية، قاعدة بيانات، شجرة قرار فيزياء، DMAIC) — عدّل الكود وشاهد المعاينة لحظيًا وصدّر SVG/PNG. التشغيل محلي 100% داخل متصفحك مع وضع أمان صارم يعزل أي محتوى غير آمن.",
    templatesAria: "اختيار قالب جاهز",
    editorTitle: "كود المخطط (Mermaid)",
    previewTitle: "المعاينة الحية",
    renderError: "خطأ في صيغة Mermaid — راجع الكود (المعاينة تحتفظ بآخر إطار سليم):",
    structureError: "الكود مرفوض قبل الرسم لأسباب أمنية أو صيغة غير معروفة.",
    downloadSvg: "تحميل SVG",
    downloadPng: "تحميل PNG",
    copyCode: "نسخ الكود",
    copied: "تم النسخ ✓",
    themeLabel: "سمة الرسم",
    strictBadge: "أمان صارم",
    offlineNote: "الرسم يعمل بلا خوادم إطلاقًا — الكود يُرسم في متصفحك بمحرك Mermaid مع securityLevel: strict.",
    kindBadge: "النوع",
    linesLabel: "سطرًا",
  },
  en: {
    badge: "Diagram-as-Code Studio",
    title: "Mermaid Studio — diagrams as ready-to-copy code",
    subtitle:
      "Ten ready engineering & education templates (RCM, single-line, pump troubleshooting, start-up sequence, PLC state machine, Gantt, mindmap, ER database, physics decision tree, DMAIC) — edit the code, watch the live preview, export SVG/PNG. Renders 100% locally with a strict security sandbox.",
    templatesAria: "Pick a ready template",
    editorTitle: "Diagram code (Mermaid)",
    previewTitle: "Live preview",
    renderError: "Mermaid syntax error — check the code (preview keeps the last valid frame):",
    structureError: "Code rejected before rendering for security or unknown syntax.",
    downloadSvg: "Download SVG",
    downloadPng: "Download PNG",
    copyCode: "Copy code",
    copied: "Copied ✓",
    themeLabel: "Render theme",
    strictBadge: "Strict security",
    offlineNote: "Rendering never touches a server — your code is drawn in-browser by Mermaid with securityLevel: strict.",
    kindBadge: "Kind",
    linesLabel: "lines",
  },
};

export function mermaidLabels(locale: string): MermaidChromeLabels {
  return MERMAID_LABELS[locale === "en" ? "en" : "ar"];
}

export const MERMAID_THEMES: readonly string[] = ["default", "neutral", "dark", "forest"];
