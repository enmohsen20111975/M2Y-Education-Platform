"use client";

import * as React from "react";
import { StatusBanner } from "@/components/shared/status-banner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { HydraulicSolveResult } from "@/domains/engineering/simulators/hydraulic";
import { IssuesList } from "../shared/issues-list";
import { MetricTable } from "../shared/metric-table";

/**
 * Explicit results surface for the hydraulic simulator (Wave W8-C):
 * pressures, flows, cylinder states and structured issues — never synthetic
 * numbers (Constitution §11.6).
 */
const ELEMENT_COLUMNS = [
  { key: "label", labelAr: "العنصر" },
  { key: "kind", labelAr: "النوع" },
  { key: "flow", labelAr: "التدفق", unit: "ل/د" },
  { key: "drop", labelAr: "فرق الضغط", unit: "bar" },
  { key: "detail", labelAr: "تفاصيل" },
];

const CYLINDER_COLUMNS = [
  { key: "label", labelAr: "الأسطوانة" },
  { key: "state", labelAr: "الحالة" },
  { key: "force", labelAr: "القوة", unit: "N" },
  { key: "velocity", labelAr: "السرعة", unit: "mm/s" },
  { key: "required", labelAr: "الضغط المطلوب", unit: "bar" },
  { key: "achieved", labelAr: "الضغط المتاح", unit: "bar" },
];

const NODE_COLUMNS = [
  { key: "label", labelAr: "العقدة" },
  { key: "pressure", labelAr: "الضغط", unit: "bar" },
];

export function HydraulicResults({ result, error }: { result: HydraulicSolveResult | null; error: string | null }) {
  if (error) {
    return <StatusBanner state="error" title="تعذر حل الدائرة الهيدروليكية" message={error} />;
  }
  if (!result) {
    return (
      <StatusBanner
        state="empty"
        title="لا توجد نتائج بعد"
        message="اضبط الدائرة ثم اضغط «تشغيل المحاكاة» لعرض الضغوط والتدفقات وقوى الأسطوانات."
      />
    );
  }

  const blocked = result.status === "blocked";
  return (
    <div className="space-y-4">
      {blocked ? (
        <StatusBanner state="error" title="نظام مسدود (Dead-Head)" message="المضخة عند حد الضغط الأقصى دون مسار تشغيل — راجع التنبيهات أدناه." />
      ) : null}

      {!blocked ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <SummaryCard titleAr="ضغط خرج المضخة" valueAr={`${result.pumpOutletPressureBar.toFixed(1)} bar`} />
          <SummaryCard titleAr="التدفق الكلي" valueAr={`${result.totalPumpFlowLMin.toFixed(1)} ل/د`} />
          <SummaryCard titleAr="القدرة الهيدروليكية" valueAr={`${result.totalHydraulicPowerKw.toFixed(2)} kW`} />
        </div>
      ) : null}

      <MetricTable
        columns={ELEMENT_COLUMNS}
        captionAr="جدول التدفقات وفروق الضغط لكل عنصر"
        rows={result.elements.map((element) => ({
          label: element.label,
          kind: element.kind,
          flow: element.flowLMin,
          drop: element.pressureDropBar,
          detail: element.detailAr,
        }))}
      />

      <MetricTable
        columns={CYLINDER_COLUMNS}
        captionAr="جدول حالة الأسطوانات"
        rows={result.cylinders.map((cylinder) => ({
          label: cylinder.label,
          state: cylinder.state === "moving" ? "تتحرك" : "متوقفة",
          force: cylinder.forceN,
          velocity: cylinder.velocityMmS,
          required: cylinder.requiredPressureBar,
          achieved: cylinder.achievedPressureBar,
        }))}
      />

      <MetricTable
        columns={NODE_COLUMNS}
        captionAr="جدول ضغوط العقد"
        rows={result.nodes.map((node) => ({ label: node.label, pressure: node.pressureBar }))}
      />

      <IssuesList issues={result.issues} />
    </div>
  );
}

function SummaryCard({ titleAr, valueAr }: { titleAr: string; valueAr: string }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{titleAr}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold tabular-nums" dir="ltr">{valueAr}</p>
      </CardContent>
    </Card>
  );
}
