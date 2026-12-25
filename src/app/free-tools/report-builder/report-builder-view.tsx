"use client";

import * as React from "react";
import { BarChart3, Download, Printer, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { StatusBanner } from "@/components/shared/status-banner";
import {
  renderReportHtml,
  REPORT_AGGREGATES,
  REPORT_TEMPLATES,
  REPORT_WIDGET_TYPES,
  ReportValidationError,
  validateReportDoc,
  parseDatasetCsv,
  type ReportAggregate,
  type ReportDoc,
  type ReportWidget,
  type ReportWidgetType,
} from "@/domains/free-tools/report-builder";
import { ReportPreview } from "./report-preview";

/**
 * Visual BI report builder view (P2-Pro-Tools wave): template gallery, CSV
 * data binding, six widget types with live preview and JSON/HTML/Print
 * export — all rendering through the pure domain engine, 100% client-side.
 */

const WIDGET_LABELS: Record<ReportWidgetType, string> = {
  kpi: "بطاقة مؤشر KPI",
  bar: "رسم أعمدة",
  line: "رسم خطي",
  pie: "رسم دائري",
  table: "جدول بيانات",
  text: "نص/استنتاجات",
};

const CHART_TYPES: readonly ReportWidgetType[] = ["bar", "line", "pie"];

/** Compact native select bound to dataset columns / aggregates. */
function MiniSelect({ id, value, onChange, options }: { id: string; value: string; onChange: (value: string) => void; options: readonly string[] }) {
  return (
    <select
      id={id}
      className="h-9 w-full rounded-md border border-input bg-transparent px-2 text-sm"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      {options.map((option) => (
        <option key={option} value={option}>{option}</option>
      ))}
    </select>
  );
}

function csvToText(dataset: ReportDoc["dataset"]): string {
  return [dataset.columns.join(","), ...dataset.rows.map((row) => row.join(","))].join("\n");
}

export function ReportBuilderView() {
  const [title, setTitle] = React.useState(REPORT_TEMPLATES[0].doc.title);
  const [subtitle, setSubtitle] = React.useState(REPORT_TEMPLATES[0].doc.subtitle ?? "");
  const [csvText, setCsvText] = React.useState(() => csvToText(REPORT_TEMPLATES[0].doc.dataset));
  const [widgets, setWidgets] = React.useState<ReportWidget[]>(REPORT_TEMPLATES[0].doc.widgets);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const widgetCounter = React.useRef(widgets.length + 1);

  // Derived (no setState in render): parse/validate errors surface as data.
  const [doc, parseError] = React.useMemo<[ReportDoc | null, string | null]>(() => {
    try {
      return [validateReportDoc({ title, subtitle, dataset: parseDatasetCsv(csvText), widgets }), null];
    } catch (caught) {
      return [null, caught instanceof ReportValidationError ? caught.message : "تقرير غير صالح — تحقق من CSV والودجات."];
    }
  }, [title, subtitle, csvText, widgets]);
  const error = parseError;

  function loadTemplate(templateId: string) {
    const template = REPORT_TEMPLATES.find((candidate) => candidate.id === templateId);
    if (!template) return;
    setTitle(template.doc.title);
    setSubtitle(template.doc.subtitle ?? "");
    setCsvText(csvToText(template.doc.dataset));
    setWidgets(template.doc.widgets);
    setSelectedId(null);
  }

  function addWidget(type: ReportWidgetType) {
    const dataset = doc?.dataset ?? parseDatasetCsv(csvText);
    const widget: ReportWidget = { id: `w${widgetCounter.current++}`, type, title: WIDGET_LABELS[type] };
    if (type === "kpi" || CHART_TYPES.includes(type)) {
      widget.column = dataset.columns[0];
      widget.aggregate = "sum";
    }
    if (CHART_TYPES.includes(type)) {
      widget.categoryColumn = dataset.columns[0];
      widget.column = dataset.columns[1] ?? dataset.columns[0];
    }
    if (type === "text") widget.text = "اكتب استنتاجاتك هنا…";
    setWidgets((current) => [...current, widget]);
    setSelectedId(widget.id);
  }

  function updateWidget(widgetId: string, patch: Partial<ReportWidget>) {
    setWidgets((current) => current.map((widget) => (widget.id === widgetId ? { ...widget, ...patch } : widget)));
  }

  function removeSelected() {
    if (!selectedId) return;
    setWidgets((current) => current.filter((widget) => widget.id !== selectedId));
    setSelectedId(null);
  }

  function download(content: string, filename: string, mime: string) {
    const url = URL.createObjectURL(new Blob([content], { type: mime }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function printReport() {
    if (!doc) return;
    const frame = document.createElement("iframe");
    frame.style.cssText = "position:fixed;inset:0;width:0;height:0;border:0;";
    frame.srcdoc = renderReportHtml(doc);
    frame.onload = () => {
      frame.contentWindow?.focus();
      frame.contentWindow?.print();
      window.setTimeout(() => frame.remove(), 4000);
    };
    document.body.appendChild(frame);
  }

  const selected = widgets.find((widget) => widget.id === selectedId) ?? null;
  const datasetColumns = doc?.dataset.columns ?? [];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="space-y-2">
          <CardTitle className="flex flex-wrap items-center gap-2 text-lg">
            <BarChart3 className="h-5 w-5" aria-hidden="true" />
            منشئ التقارير التفاعلية (BI)
            <Badge variant="outline">100% داخل المتصفح</Badge>
          </CardTitle>
          <CardDescription>
            اختر قالباً جاهزاً أو ابدأ من صفر: اربط بيانات CSV، أضف ودجات (مؤشرات، رسوم، جداول، استنتاجات)، ثم
            صدّر JSON أو HTML أو اطبع مباشرة كـPDF — لا يُرفع أي شيء لأي خادم.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {REPORT_TEMPLATES.map((template) => (
              <Button key={template.id} size="sm" variant="outline" onClick={() => loadTemplate(template.id)}>
                {template.title}
              </Button>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="rb-title">عنوان التقرير</Label>
              <Input id="rb-title" value={title} onChange={(event) => setTitle(event.target.value)} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="rb-subtitle">العنوان الفرعي</Label>
              <Input id="rb-subtitle" value={subtitle} onChange={(event) => setSubtitle(event.target.value)} />
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="rb-csv">بيانات CSV (سطر أول = العناوين)</Label>
            <Textarea id="rb-csv" dir="ltr" rows={6} className="font-mono text-xs" value={csvText} onChange={(event) => setCsvText(event.target.value)} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">الودجات ({widgets.length})</CardTitle>
          <CardDescription>أضف ودجات، اختر واحدة لتعديلها، وشاهد المعاينة الحية أسفل الصفحة.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="إضافة ودجة">
            {(REPORT_WIDGET_TYPES as readonly ReportWidgetType[]).map((type) => (
              <Button key={type} size="sm" variant="outline" onClick={() => addWidget(type)}>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                {WIDGET_LABELS[type]}
              </Button>
            ))}
          </div>
          <ul className="flex flex-wrap gap-2">
            {widgets.map((widget) => (
              <li key={widget.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(widget.id === selectedId ? null : widget.id)}
                  className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${widget.id === selectedId ? "border-primary bg-primary/10 font-semibold" : "border-border hover:bg-muted"}`}
                >
                  {widget.title}
                  <span className="ms-1 text-xs text-muted-foreground">({WIDGET_LABELS[widget.type]})</span>
                </button>
              </li>
            ))}
          </ul>

          {selected ? (
            <div className="grid gap-3 rounded-lg border border-dashed p-4 sm:grid-cols-3">
              <div className="grid gap-1.5">
                <Label htmlFor="w-title">عنوان الودجة</Label>
                <Input id="w-title" value={selected.title} onChange={(event) => updateWidget(selected.id, { title: event.target.value })} />
              </div>
              {(selected.type === "kpi" || CHART_TYPES.includes(selected.type)) && (
                <>
                  <div className="grid gap-1.5">
                    <Label htmlFor="w-col">عمود القيم</Label>
                    <MiniSelect id="w-col" value={selected.column ?? datasetColumns[0] ?? ""} onChange={(value) => updateWidget(selected.id, { column: value })} options={datasetColumns} />
                  </div>
                  <div className="grid gap-1.5">
                    <Label htmlFor="w-agg">التجميع</Label>
                    <MiniSelect id="w-agg" value={selected.aggregate ?? "sum"} onChange={(value) => updateWidget(selected.id, { aggregate: value as ReportAggregate })} options={REPORT_AGGREGATES} />
                  </div>
                </>
              )}
              {CHART_TYPES.includes(selected.type) && (
                <div className="grid gap-1.5 sm:col-span-3">
                  <Label htmlFor="w-cat">عمود الفئات</Label>
                  <MiniSelect id="w-cat" value={selected.categoryColumn ?? datasetColumns[0] ?? ""} onChange={(value) => updateWidget(selected.id, { categoryColumn: value })} options={datasetColumns} />
                </div>
              )}
              {selected.type === "text" && (
                <div className="grid gap-1.5 sm:col-span-3">
                  <Label htmlFor="w-text">نص الاستنتاجات</Label>
                  <Textarea id="w-text" rows={4} value={selected.text ?? ""} onChange={(event) => updateWidget(selected.id, { text: event.target.value })} />
                </div>
              )}
              <div className="sm:col-span-3">
                <Button size="sm" variant="destructive" onClick={removeSelected}>
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  حذف الودجة
                </Button>
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" disabled={!doc} onClick={() => { if (doc) download(JSON.stringify(doc, null, 2) + "\n", "m2y-report.json", "application/json"); }}>
              تصدير JSON
            </Button>
            <Button size="sm" variant="secondary" disabled={!doc} onClick={() => { if (doc) download(renderReportHtml(doc), "m2y-report.html", "text/html"); }}>
              <Download className="h-4 w-4" aria-hidden="true" />
              تصدير HTML
            </Button>
            <Button size="sm" disabled={!doc} onClick={printReport}>
              <Printer className="h-4 w-4" aria-hidden="true" />
              طباعة / حفظ PDF
            </Button>
          </div>
          {error ? <StatusBanner state="error" message={error} /> : null}
        </CardContent>
      </Card>

      {doc ? <ReportPreview doc={doc} /> : null}
    </div>
  );
}
