import { type Cheatsheet } from "./types";

/**
 * Pure-SVG A4 infographic poster renderer (S2-OPERA). Builds the exam-night
 * cheat-sheet poster as an XML-valid SVG string with zero dependencies: all
 * text is XML-escaped, Arabic lines run RTL via `direction="rtl"`, formulas
 * use their SVG-safe `plain` rendering (never raw LaTeX), and the poster is
 * branded `M2Y Education — smarteducation.sbs`. The same string powers the
 * in-page preview, the SVG download, the Canvas-API PNG export and A4 print.
 */

export const POSTER_WIDTH = 1000;
export const POSTER_HEIGHT = 1414; // A4 aspect ratio (1 : √2)
export const POSTER_BRAND = "M2Y Education — smarteducation.sbs";

const FONT = "'Segoe UI', Tahoma, 'Noto Sans Arabic', 'Noto Naskh Arabic', sans-serif";

const POSTER_LABELS: Record<"ar" | "en", Record<string, string>> = {
  ar: {
    summary: "زتونة الوحدة ليلة الامتحان",
    formulas: "القوانين الأساسية والوحدات",
    colFormula: "القانون",
    colMeaning: "المعنى",
    colUnit: "الوحدة",
    decision: "متى تستخدم أي قانون؟",
    traps: "أشهر 5 فخاخ امتحانية",
    shortcuts: "اختصارات سريعة للـMCQ",
    footer: "مراجعة ليلة الامتحان — بطاقة تلخيص بصرية",
  },
  en: {
    summary: "Exam-night summary",
    formulas: "Core formulas & SI units",
    colFormula: "Formula",
    colMeaning: "Meaning",
    colUnit: "Unit",
    decision: "Which law to use?",
    traps: "Top 5 exam traps",
    shortcuts: "Quick MCQ shortcuts",
    footer: "Exam-night visual revision card",
  },
};

/** Escapes a string for safe XML/SVG embedding (all five XML entities). */
export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** Word-wraps Arabic/latin text by an estimated glyph width — SVG has no auto-wrap. */
export function wrapPosterText(text: string, maxWidth: number, fontSize: number): string[] {
  const charWidth = fontSize * 0.5;
  const maxChars = Math.max(10, Math.floor(maxWidth / charWidth));
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

interface TextOptions {
  x: number;
  y: number;
  size: number;
  fill?: string;
  weight?: number;
  anchor?: "start" | "middle" | "end";
  rtl?: boolean;
  opacity?: number;
}

function text({ x, y, size, fill = "#0f172a", weight = 400, anchor = "start", rtl = false, opacity }: TextOptions, content: string): string {
  const direction = rtl ? ' direction="rtl"' : "";
  const opacityAttr = opacity === undefined ? "" : ` opacity="${opacity}"`;
  return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${direction}${opacityAttr} font-family="${FONT}">${escapeXml(content)}</text>`;
}

function rect(x: number, y: number, w: number, h: number, fill: string, stroke?: string, rx = 12, strokeDasharray?: string): string {
  const strokeAttr = stroke ? ` stroke="${stroke}" stroke-width="1.5"` : "";
  const dashAttr = strokeDasharray ? ` stroke-dasharray="${strokeDasharray}"` : "";
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"${strokeAttr}${dashAttr}/>`;
}

/** Builds the complete A4 cheat-sheet poster SVG for one unit. */
export function buildPosterSvg(sheet: Cheatsheet, locale: "ar" | "en" = "ar"): string {
  const labels = POSTER_LABELS[locale];
  const subjectLabel = sheet.subject === "math" ? "الرياضيات" : "الفيزياء";
  const W = POSTER_WIDTH;
  const margin = 36;
  const inner = W - margin * 2;
  const right = margin + inner;
  const parts: string[] = [];
  const push = (svg: string) => parts.push(svg);

  // ── Page frame + header gradient ────────────────────────────────────────
  push(`<defs><linearGradient id="hdr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4338ca"/><stop offset="1" stop-color="#7c3aed"/></linearGradient></defs>`);
  push(rect(0, 0, W, POSTER_HEIGHT, "#ffffff", "#e2e8f0", 0));
  push(rect(0, 0, W, 132, "url(#hdr)", undefined, 0));
  push(text({ x: margin + 6, y: 40, size: 13, fill: "#ffffff", weight: 700, anchor: "start", rtl: true }, subjectLabel));
  push(text({ x: margin + 6, y: 62, size: 12, fill: "#ffffff", weight: 600, anchor: "start", rtl: true, opacity: 0.9 }, sheet.titleEn));
  push(text({ x: margin + inner - 6, y: 40, size: 13, fill: "#ffffff", weight: 700, anchor: "end", rtl: true }, sheet.curriculumYear));
  push(text({ x: margin + inner - 6, y: 62, size: 12, fill: "#ffffff", weight: 600, anchor: "end", rtl: true, opacity: 0.9 }, "ثانوية عامة مصرية"));
  push(text({ x: W / 2, y: 104, size: 27, fill: "#ffffff", weight: 800, anchor: "middle", rtl: true }, sheet.titleAr));

  let y = 132 + 26;

  // ── Section 1: exam-night summary ───────────────────────────────────────
  const summaryLines = wrapPosterText(sheet.summaryAr, inner - 48, 14.5);
  const summaryH = 56 + summaryLines.length * 24;
  push(rect(margin, y, inner, summaryH, "#fffbeb", "#f59e0b", 14));
  push(rect(margin, y, 6, summaryH, "#d97706", undefined, 3));
  push(text({ x: margin + 22, y: y + 32, size: 15, fill: "#b45309", weight: 800, anchor: "start", rtl: true }, labels.summary));
  summaryLines.forEach((line, index) => {
    push(text({ x: right - 20, y: y + 58 + index * 24, size: 14.5, fill: "#1f2937", weight: 500, anchor: "end", rtl: true }, line));
  });
  y += summaryH + 16;

  // ── Section 2: formulas table ───────────────────────────────────────────
  const colFormula = margin + 18;
  const colMeaning = margin + inner * 0.46;
  const colUnit = right - 18;
  const rowH = 33;
  const tableH = 40 + sheet.formulas.length * rowH;
  push(rect(margin, y, inner, tableH, "#f8fafc", "#cbd5e1", 14));
  push(rect(margin, y, inner, 40, "#4338ca", undefined, 14));
  push(rect(margin, y + 27, inner, 13, "#4338ca", undefined, 0));
  push(text({ x: W / 2, y: y + 26, size: 15, fill: "#ffffff", weight: 800, anchor: "middle", rtl: true }, labels.formulas));
  sheet.formulas.forEach((formula, index) => {
    const rowY = y + 40 + index * rowH;
    if (index % 2 === 1) push(rect(margin + 1, rowY, inner - 2, rowH, "#eef2ff", undefined, 0));
    push(text({ x: colFormula, y: rowY + 21, size: 13, fill: "#1e293b", weight: 700, anchor: "start" }, formula.plain));
    push(text({ x: colMeaning, y: rowY + 21, size: 12, fill: "#334155", weight: 500, anchor: "end", rtl: true }, formula.meaningAr));
    push(text({ x: colUnit, y: rowY + 21, size: 11.5, fill: "#6366f1", weight: 700, anchor: "end", rtl: true }, formula.unitSi));
  });
  y += tableH + 16;

  // ── Section 3: decision flow ────────────────────────────────────────────
  const stepH = sheet.decisionFlow.length * 46;
  push(rect(margin, y, inner, stepH + 44, "#eef2ff", "#6366f1", 14));
  push(text({ x: margin + 20, y: y + 28, size: 15, fill: "#4338ca", weight: 800, anchor: "start", rtl: true }, labels.decision));
  sheet.decisionFlow.forEach((step, index) => {
    const stepY = y + 50 + index * 46;
    push(`<circle cx="${margin + 30}" cy="${stepY - 5}" r="11" fill="#4338ca"/>`);
    push(text({ x: margin + 30, y: stepY, size: 12, fill: "#ffffff", weight: 800, anchor: "middle" }, String(index + 1)));
    push(text({ x: margin + 52, y: stepY, size: 13, fill: "#1e293b", weight: 700, anchor: "end", rtl: true }, `${step.conditionAr} → ${step.useAr}`));
    push(text({ x: right - 20, y: stepY + 19, size: 11, fill: "#64748b", weight: 500, anchor: "end", rtl: true }, step.noteAr));
  });
  y += stepH + 60;

  // ── Section 4: exam traps ───────────────────────────────────────────────
  const trapLines: string[][] = sheet.traps.map((trap) => wrapPosterText(trap.textAr, inner - 80, 12.5).slice(0, 2));
  const trapsH = 40 + trapLines.reduce((sum, lines) => sum + lines.length * 19 + 12, 0);
  push(rect(margin, y, inner, trapsH, "#fff7ed", "#f97316", 14));
  push(text({ x: margin + 20, y: y + 28, size: 15, fill: "#c2410c", weight: 800, anchor: "start", rtl: true }, labels.traps));
  let trapY = y + 50;
  trapLines.forEach((lines) => {
    push(text({ x: margin + 24, y: trapY, size: 13, fill: "#ea580c", weight: 800, anchor: "start" }, "!"));
    lines.forEach((line, lineIndex) => {
      push(text({ x: right - 22, y: trapY + lineIndex * 19, size: 12.5, fill: "#431407", weight: 500, anchor: "end", rtl: true }, line));
    });
    trapY += lines.length * 19 + 12;
  });
  y += trapsH + 16;

  // ── Section 5: MCQ shortcuts chips ──────────────────────────────────────
  const shortcutRows: string[][] = sheet.shortcuts.map((shortcut) => wrapPosterText(shortcut.textAr, inner - 76, 12).slice(0, 2));
  const shortcutsH = 40 + shortcutRows.reduce((sum, lines) => sum + lines.length * 18 + 12, 0);
  push(rect(margin, y, inner, shortcutsH, "#ecfdf5", "#10b981", 14));
  push(text({ x: margin + 20, y: y + 28, size: 15, fill: "#047857", weight: 800, anchor: "start", rtl: true }, labels.shortcuts));
  let chipY = y + 50;
  shortcutRows.forEach((lines) => {
    push(rect(margin + 16, chipY - 14, 4, lines.length * 18 + 6, "#10b981", undefined, 2));
    lines.forEach((line, lineIndex) => {
      push(text({ x: right - 22, y: chipY + lineIndex * 18, size: 12, fill: "#065f46", weight: 600, anchor: "end", rtl: true }, line));
    });
    chipY += lines.length * 18 + 12;
  });
  y += shortcutsH + 14;

  // ── Footer ──────────────────────────────────────────────────────────────
  const footerY = POSTER_HEIGHT - 34;
  push(`<line x1="${margin}" y1="${footerY - 22}" x2="${right}" y2="${footerY - 22}" stroke="#cbd5e1" stroke-width="1.5"/>`);
  push(text({ x: margin + 6, y: footerY, size: 13, fill: "#4338ca", weight: 800, anchor: "start" }, POSTER_BRAND));
  push(text({ x: right - 6, y: footerY, size: 12, fill: "#64748b", weight: 600, anchor: "end", rtl: true }, `${labels.footer} · ${sheet.curriculumYear}`));

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${POSTER_HEIGHT}" viewBox="0 0 ${W} ${POSTER_HEIGHT}" role="img" aria-label="${escapeXml(sheet.titleAr)}">`,
    ...parts,
    `</svg>`,
  ].join("\n");
}
