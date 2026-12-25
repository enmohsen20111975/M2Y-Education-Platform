import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LogicSimulatorView } from "./logic-sim-view";

export const metadata: Metadata = {
  title: "محاكي البوابات المنطقية الرقمية | M2Y Education",
  description:
    "محاكي دوائر المنطق التوافقي التفاعلي: بوابات AND/OR/NOT/NAND/NOR/XOR/XNOR وكتل الجمع، خمس دوائر جاهزة (نصف وآخر جامع، مضاعف 2→1، قفل أمان، مفحوص زوجية)، مفاتيح ومصابيح حية وجدول حقيقة تلقائي دقيق.",
  alternates: { canonical: "/engineering/simulators/logic" },
};

/** Digital logic simulator route (P2-Pro-Tools wave) over the pure logic domain. */
export default function LogicSimulatorPage() {
  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ms-2">
        <Link href="/engineering/simulators">
          <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          عودة إلى المحاكيات الهندسية
        </Link>
      </Button>
      <LogicSimulatorView />
    </div>
  );
}
