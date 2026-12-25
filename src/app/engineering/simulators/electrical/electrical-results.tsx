"use client";

import * as React from "react";
import { StatusBanner } from "@/components/shared/status-banner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ElectricalSolveResult } from "@/domains/engineering/simulators/electrical";
import { IssuesList } from "../shared/issues-list";
import { MetricTable } from "../shared/metric-table";

/**
 * Explicit results surface for the electrical simulator (Wave W8-C):
 * structured tables, node potentials, and solver issues — never synthetic
 * numbers (Constitution §11.6).
 */
const ELEMENT_COLUMNS = [
  { key: "label", labelAr: "العنصر" },
  { key: "kind", labelAr: "النوع" },
  { key: "current", labelAr: "التيار", unit: "A" },
  { key: "drop", labelAr: "فرق الجهد", unit: "V" },
  { key: "power", labelAr: "القدرة", unit: "W" },
  { key: "detail", labelAr: "تفاصيل" },
];

const NODE_COLUMNS = [
  { key: "label", labelAr: "العقدة" },
  { key: "voltage", labelAr: "الجهد", unit: "V" },
];

export function ElectricalResults({ result, error }: { result: ElectricalSolveResult | null; error: string | null }) {
  if (error) {
    return <StatusBanner state="error" title="تعذر حل الدائرة" message={error} />;
  }
  if (!result) {
    return (
      <StatusBanner
        state="empty"
        title="لا توجد نتائج بعد"
        message="اضبط الدائرة ثم اضغط «تشغيل المحاكاة» لعرض التيارات والجهود والقدرات."
      />
    );
  }

  const openCircuit = result.status === "open-circuit";
  return (
    <div className="space-y-4">
      {openCircuit ? (
        <StatusBanner state="error" title="دائرة مفتوحة" message="لا يمر تيار في الدائرة — الأرقام أدناه تُظهر الجهود الساكنة فقط." />
      ) : null}

      {!openCircuit ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">المقاومة المكافئة</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold tabular-nums" dir="ltr">
                {result.equivalentResistanceOhms === null ? "—" : `${result.equivalentResistanceOhms.toFixed(3)} Ω`}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">القدرة الكلية المسلّمة</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold tabular-nums" dir="ltr">
                {result.totalDeliveredPowerW.toFixed(2)} W
              </p>
            </CardContent>
          </Card>
        </div>
      ) : null}

      <MetricTable
        columns={ELEMENT_COLUMNS}
        captionAr="جدول التيارات والجهود والقدرات لكل عنصر"
        rows={result.elements.map((element) => ({
          label: element.label,
          kind: element.kind,
          current: element.currentA,
          drop: element.voltageDropV,
          power: element.powerW,
          detail: element.detailAr,
        }))}
      />

      <MetricTable
        columns={NODE_COLUMNS}
        captionAr="جدول جهود العقد"
        rows={result.nodes.map((node) => ({ label: node.label, voltage: node.voltageV }))}
      />

      <IssuesList issues={result.issues} />
    </div>
  );
}
