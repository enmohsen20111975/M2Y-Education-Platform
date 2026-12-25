import type { Metadata } from "next";
import { SimulatorsView } from "./simulators-view";

export const metadata: Metadata = {
  title: "المحاكيات الهندسية التفاعلية | M2Y Education",
  description:
    "محاكي دوائر كهربائية DC وهيدروليكية تفاعلي: ارسم المخطط على لوحة xyflow، عدّل المعاملات، وشغّل محاكاة حتمية لرؤية التيارات والجهود والقدرات وضغوط النظام وتدفقاته — مع قوالب جاهزة وتصدير JSON.",
  alternates: { canonical: "/engineering/simulators" },
};

/** Engineering simulators — Wave W8-C over the canonical solver domains. */
export default function EngineeringSimulatorsPage() {
  return <SimulatorsView />;
}
