"use client";

import * as React from "react";
import Link from "next/link";
import { Crown, FileDown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBanner } from "@/components/shared/status-banner";
import { fetchJson } from "@/lib/http-client";
import type { CalculatorResult } from "@/lib/calculator-helpers";
import { DISCIPLINE_LABELS_AR, type ToolMeta } from "../engineering-ui-helpers";

/**
 * Pro Engineering Calculation PDF Report export (Wave PRO-REPORTS).
 * Entitlement is decided server-side via GET /api/v1/products (per-user
 * access state) — the PDF itself is generated 100% client-side with pdf-lib
 * (zero server CPU) and only for users holding an active ENGINEERING
 * subscription; everyone else sees an honest Pro upgrade prompt.
 */

interface ProductsAccessPayload {
  authenticated: boolean;
  products: Array<{ slug: string; access: { hasAccess: boolean } }>;
}

type AccessState = "checking" | "entitled" | "locked" | "anonymous";

/** Formats a result value with the canonical precision rule (ratio → 4 decimals). */
function formatResultValue(tool: ToolMeta, values: Record<string, number>, key: string): string {
  const field = tool.outputFields.find((item) => item.key === key);
  const value = values[key];
  if (!Number.isFinite(value)) return "—";
  const precision = field?.unit === "ratio" ? 4 : 3;
  return value.toFixed(precision);
}

function downloadBytes(filename: string, bytes: Uint8Array): void {
  const buffer = new Uint8Array(bytes);
  const blob = new Blob([buffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function ReportExportButton({
  tool,
  inputs,
  result,
}: {
  tool: ToolMeta;
  inputs: Record<string, number> | null;
  result: CalculatorResult | null;
}) {
  const [access, setAccess] = React.useState<AccessState>("checking");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    fetchJson<ProductsAccessPayload>("/api/v1/products")
      .then((payload) => {
        if (!active) return;
        const engineering = payload.products.find((product) => product.slug === "ENGINEERING");
        if (payload.authenticated && engineering?.access.hasAccess) setAccess("entitled");
        else if (payload.authenticated) setAccess("locked");
        else setAccess("anonymous");
      })
      .catch(() => {
        if (active) setAccess("locked");
      });
    return () => {
      active = false;
    };
  }, []);

  const hasRun = inputs !== null && result !== null;

  async function handleExport() {
    if (!hasRun || !inputs || !result) return;
    setBusy(true);
    setError(null);
    try {
      const { generateEngineeringReportPdf } = await import("@/domains/engineering/report-pdf");
      const bytes = await generateEngineeringReportPdf({
        toolTitle: tool.nameAr,
        toolTitleEn: tool.nameEn,
        discipline: DISCIPLINE_LABELS_AR[tool.discipline],
        generatedAt: new Date(),
        inputs: tool.inputFields
          .filter((field) => field.key in inputs)
          .map((field) => ({ label: field.labelAr, value: String(inputs[field.key]), unit: field.unit })),
        results: tool.outputFields
          .filter((field) => field.key in result.values)
          .map((field) => ({
            label: field.labelAr,
            value: formatResultValue(tool, result.values, field.key),
            unit: field.unit,
          })),
      });
      downloadBytes(`M2Y-Report-${tool.slug}.pdf`, bytes);
    } catch {
      setError("تعذر توليد تقرير الـ PDF، حاول تشغيل الحساب مرة أخرى.");
    } finally {
      setBusy(false);
    }
  }

  if (!hasRun) return null;

  return (
    <div className="space-y-2">
      {access === "entitled" ? (
        <>
          <Button type="button" className="w-full" onClick={() => void handleExport()} disabled={busy}>
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <FileDown className="h-4 w-4" aria-hidden="true" />
            )}
            {busy ? "جارٍ توليد التقرير..." : "تصدير تقرير PDF هندسي"}
          </Button>
          <p className="text-xs text-muted-foreground">
            ورقة حسابية رسمية بالمدخلات والنتائج والوحدات — جاهزة للإرفاق في مستندات العملاء والمصانع.
          </p>
        </>
      ) : (
        <div className="rounded-lg border border-dashed border-amber-500/50 bg-amber-500/5 p-4">
          <p className="flex items-center gap-2 text-sm font-medium">
            <Crown className="h-4 w-4 text-amber-600" aria-hidden="true" />
            تقارير PDF الهندسية الاحترافية
          </p>
          <p className="mt-1 text-xs leading-6 text-muted-foreground">
            ميزة اشتراك Engineering Pro: صدّر كل حساب كورقة حسابية هندسية منسقة بعنوان الحاسبة والمدخلات
            والنتائج والتحذيرات — {access === "anonymous" ? "سجّل الدخول أولاً لتفعيل الميزة." : "ترقية الاشتراك من لوحة المتعلم."}
          </p>
          <Button asChild size="sm" variant="secondary" className="mt-2">
            <Link href={access === "anonymous" ? "/login" : "/dashboard"}>
              {access === "anonymous" ? "تسجيل الدخول" : "ترقية الاشتراك"}
            </Link>
          </Button>
        </div>
      )}
      {error ? <StatusBanner state="error" message={error} /> : null}
    </div>
  );
}
