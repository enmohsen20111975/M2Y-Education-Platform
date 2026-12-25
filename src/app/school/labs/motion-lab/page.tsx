import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MotionLab } from "./motion-lab";

export const metadata: Metadata = {
  title: "مختبر الحركة والمقذوفات التفاعلي | M2Y Education",
  description:
    "مختبر فيزياء تفاعلي: عدّل السرعة الابتدائية وزاوية الإطلاق والجاذبية والكتلة وشاهد المسار والمدى والارتفاع وشريطي الطاقة لحظة بلحظة.",
};

/** Motion & projectile lab page — Wave C2 active learning. */
export default function MotionLabPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">مختبر الحركة والمقذوفات التفاعلي</h1>
        <p className="max-w-3xl text-muted-foreground">
          اضبط السرعة الابتدائية وزاوية الإطلاق والجاذبية والكتلة، وشاهد المقذوف يطير على مساره
          القطعي المكافئ مع سهم السرعة اللحظية وتحول الطاقة بين الحركية والوضعية في الوقت الحقيقي.
        </p>
        <Button asChild variant="ghost" size="sm" className="mt-1 px-2">
          <Link href="/school/labs">
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            كل المعاملات التفاعلية
          </Link>
        </Button>
      </header>
      <MotionLab />
    </div>
  );
}
