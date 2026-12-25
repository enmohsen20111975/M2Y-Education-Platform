import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FunctionPlotterLab } from "./plotter-lab";

export const metadata: Metadata = {
  title: "راسم الدوال التفاعلي — معامل الرياضيات | M2Y Education",
  description:
    "مختبر تفاعلي لرسم الدوال الخطية والتربيعية والتكعيبية والمثلثية مع المماس والجذور والرأس وتقدير المساحة تحت المنحنى.",
};

/** Function plotter lab page — Wave C2 active learning. */
export default function FunctionPlotterLabPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">راسم الدوال التفاعلي</h1>
        <p className="max-w-3xl text-muted-foreground">
          حرّك المعاملات a و b و c وشاهد المنحنى يتغير فوراً: الجذور بالأحمر، رأس الدالة التربيعية
          بالأزرق، ومماس المشتقة البرتقالي عند النقطة x₀ مع تقدير المساحة تحت المنحنى من الصفر.
        </p>
        <Button asChild variant="ghost" size="sm" className="mt-1 px-2">
          <Link href="/school/labs">
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            كل المعاملات التفاعلية
          </Link>
        </Button>
      </header>
      <FunctionPlotterLab />
    </div>
  );
}
