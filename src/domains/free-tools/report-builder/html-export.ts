import { AGGREGATE_LABELS_AR } from "./types";
import type { ChartSeries, ReportDataset, ReportDoc, ReportWidget } from "./types";
import { computeKpi, computeSeries, tableRows } from "./report-service";

/**
 * Pure HTML/SVG report renderer for the BI report builder (P2-Pro-Tools
 * wave, adapted from the staged ExportManager + advanced-charts). Produces a
 * standalone RTL HTML document (inline CSS, zero external assets) with live
 * SVG bar/line/pie charts, KPI cards, data tables and a print button — used
 * both for the live preview and the HTML/Print export. No dependencies.
 */

const SVG_W = 560;
const SVG_H = 300;
const PALETTE = ["#2563eb", "#16a34a", "#d97706", "#db2777", "#0891b2", "#7c3aed", "#65a30d", "#dc2626"];

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatNumber(value: number): string {
  return Number.isInteger(value) ? value.toLocaleString("en-US") : value.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

function polar(cx: number, cy: number, r: number, angleDeg: number): [number, number] {
  const radians = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(radians), cy + r * Math.sin(radians)];
}

function pieSlicePath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const [x1, y1] = polar(cx, cy, r, endDeg);
  const [x2, y2] = polar(cx, cy, r, startDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 0 ${x2} ${y2} Z`;
}

/** Renders one chart widget as an inline SVG string. */
export function chartSvg(series: ChartSeries, kind: "bar" | "line" | "pie", title: string): string {
  const parts: string[] = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SVG_W} ${SVG_H}" width="100%" role="img" aria-label="${escapeHtml(title)}" font-family="Segoe UI, Tahoma, sans-serif">`,
  );
  if (series.categories.length === 0 || series.values.every((value) => value === 0)) {
    parts.push(`<text x="${SVG_W / 2}" y="${SVG_H / 2}" text-anchor="middle" font-size="13" fill="#64748b">لا توجد قيم قابلة للرسم</text></svg>`);
    return parts.join("\n");
  }

  if (kind === "pie") {
    const total = series.values.reduce((sum, value) => sum + Math.max(value, 0), 0) || 1;
    let angle = 0;
    const cx = SVG_W / 2;
    const cy = SVG_H / 2;
    const r = Math.min(cx, cy) - 30;
    series.values.forEach((value, index) => {
      const sweep = (Math.max(value, 0) / total) * 360;
      if (sweep <= 0) return;
      const end = angle + sweep;
      parts.push(`<path d="${pieSlicePath(cx, cy, r, angle, end)}" fill="${PALETTE[index % PALETTE.length]}" stroke="#ffffff" stroke-width="2"/>`);
      const [lx, ly] = polar(cx, cy, r * 0.62, angle + sweep / 2);
      parts.push(
        `<text x="${lx}" y="${ly}" text-anchor="middle" font-size="11" fill="#ffffff" font-weight="600">${escapeHtml(series.categories[index])} ${((sweep / 360) * 100).toFixed(0)}%</text>`,
      );
      angle = end;
    });
    parts.push("</svg>");
    return parts.join("\n");
  }

  const max = Math.max(...series.values, 0.0001);
  const min = Math.min(...series.values, 0);
  const plotW = SVG_W - 60;
  const plotH = SVG_H - 60;
  const step = plotW / Math.max(series.values.length, 1);
  parts.push(`<line x1="50" y1="${SVG_H - 40}" x2="${SVG_W - 10}" y2="${SVG_H - 40}" stroke="#cbd5e1"/>`);
  parts.push(`<line x1="50" y1="20" x2="50" y2="${SVG_H - 40}" stroke="#cbd5e1"/>`);
  series.values.forEach((value, index) => {
    const normalized = (value - min) / (max - min || 1);
    const height = Math.max(normalized * plotH, 2);
    const x = 50 + index * step;
    const y = SVG_H - 40 - height;
    if (kind === "bar") {
      parts.push(`<rect x="${x + step * 0.15}" y="${y}" width="${step * 0.7}" height="${height}" rx="4" fill="${PALETTE[index % PALETTE.length]}"/>`);
    } else {
      if (index > 0) {
        const prev = 50 + (index - 1) * step;
        const prevH = Math.max(((series.values[index - 1] - min) / (max - min || 1)) * plotH, 2);
        parts.push(`<line x1="${prev + step / 2}" y1="${SVG_H - 40 - prevH}" x2="${x + step / 2}" y2="${y}" stroke="#2563eb" stroke-width="2.4"/>`);
      }
      parts.push(`<circle cx="${x + step / 2}" cy="${y}" r="4" fill="#2563eb"/>`);
    }
    parts.push(
      `<text x="${x + step / 2}" y="${SVG_H - 22}" text-anchor="middle" font-size="10" fill="#475569">${escapeHtml(series.categories[index].slice(0, 14))}</text>`,
    );
    parts.push(`<text x="${x + step / 2}" y="${y - 6}" text-anchor="middle" font-size="10" fill="#0f172a">${formatNumber(value)}</text>`);
  });
  parts.push("</svg>");
  return parts.join("\n");
}

function widgetBody(doc: ReportDoc, widget: ReportWidget): string {
  switch (widget.type) {
    case "kpi": {
      const kpi = computeKpi(doc.dataset, widget);
      return `<div class="kpi"><span class="kpi-value">${formatNumber(kpi.value)}</span><span class="kpi-label">${escapeHtml(widget.title)} — ${AGGREGATE_LABELS_AR[widget.aggregate ?? "sum"]} (${kpi.sampleSize} قيمة)</span></div>`;
    }
    case "bar":
    case "line":
    case "pie": {
      const series = computeSeries(doc.dataset, widget);
      return `<div class="chart">${chartSvg(series, widget.type, widget.title)}</div>`;
    }
    case "table": {
      const slice = tableRows(doc.dataset);
      const head = slice.columns.map((column) => `<th>${escapeHtml(column)}</th>`).join("");
      const body = slice.rows
        .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`)
        .join("");
      return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
    }
    case "text": {
      return `<p class="findings">${escapeHtml(widget.text ?? "")}</p>`;
    }
  }
}

/** Renders the full standalone RTL HTML document for a validated report. */
export function renderReportHtml(doc: ReportDoc): string {
  const widgets = doc.widgets
    .map((widget) => `<section class="widget widget-${widget.type}"><h3>${escapeHtml(widget.title)}</h3>${widgetBody(doc, widget)}</section>`)
    .join("\n");
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${escapeHtml(doc.title)}</title>
<style>
  body { font-family: "Segoe UI", Tahoma, sans-serif; margin: 0; background: #f8fafc; color: #0f172a; }
  main { max-width: 960px; margin: 0 auto; padding: 32px 20px 48px; }
  header { border-bottom: 3px solid #2563eb; padding-bottom: 14px; margin-bottom: 26px; }
  header h1 { margin: 0 0 6px; font-size: 26px; }
  header p { margin: 0; color: #475569; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
  .widget { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px 18px; }
  .widget h3 { margin: 0 0 10px; font-size: 15px; color: #334155; }
  .widget-kpi { display: inline-block; min-width: 220px; }
  .kpi { display: flex; flex-direction: column; gap: 4px; }
  .kpi-value { font-size: 34px; font-weight: 800; color: #2563eb; }
  .kpi-label { font-size: 12px; color: #64748b; }
  .chart svg { max-width: 100%; height: auto; }
  .table-wrap { overflow-x: auto; }
  table { border-collapse: collapse; width: 100%; font-size: 13px; }
  th, td { border: 1px solid #e2e8f0; padding: 6px 10px; text-align: center; }
  th { background: #f1f5f9; }
  .findings { white-space: pre-wrap; line-height: 1.9; margin: 0; }
  .toolbar { display: flex; justify-content: flex-start; margin-bottom: 18px; }
  button { padding: 8px 18px; border: 0; border-radius: 8px; background: #2563eb; color: #fff; font-size: 14px; cursor: pointer; }
  @media print { .toolbar { display: none; } body { background: #fff; } main { padding: 0; } }
</style>
</head>
<body>
<main>
  <div class="toolbar"><button onclick="window.print()">طباعة / حفظ PDF</button></div>
  <header>
    <h1>${escapeHtml(doc.title)}</h1>
    ${doc.subtitle ? `<p>${escapeHtml(doc.subtitle)}</p>` : ""}
    <p style="margin-top:6px;font-size:12px;">عدد الصفوف: ${doc.dataset.rows.length} · الأعمدة: ${doc.dataset.columns.join(" · ")} · مولَّد داخل المتصفح عبر M2Y Report Builder</p>
  </header>
  <div class="grid">
${widgets}
  </div>
</main>
</body>
</html>
`;
}

export function datasetSummary(dataset: ReportDataset): { rows: number; columns: string[] } {
  return { rows: dataset.rows.length, columns: dataset.columns };
}
