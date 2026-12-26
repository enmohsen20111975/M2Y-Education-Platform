import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReportBuilderView } from "./report-builder-view";
import { ConversionCta } from "../conversion-cta";

export const metadata: Metadata = {
  title: "منشئ التقارير التفاعلية (BI) | M2Y Education",
  description:
    "منشئ تقارير BI بصري 100% داخل المتصفح: اربط بيانات CSV، أضف مؤشرات KPI ورسوماً أعمدة/خطية/دائرية وجداول واستنتاجات، مع 3 قوالب جاهزة (صيانة مصنع، ملخص مالي، تحليلات امتحانات) وتصدير JSON/HTML/طباعة PDF.",
  alternates: { canonical: "/free-tools/report-builder" },
};

/** Visual BI report builder route (P2-Pro-Tools wave) over the pure report domain. */
export default function ReportBuilderPage() {
  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ms-2">
        <Link href="/free-tools">
          <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          عودة إلى الأدوات المجانية
        </Link>
      </Button>
      <ReportBuilderView />
      <ConversionCta />
    </div>
  );
}
