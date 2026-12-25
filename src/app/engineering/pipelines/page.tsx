import type { Metadata } from "next";
import { PipelinesView } from "./pipelines-view";

export const metadata: Metadata = {
  title: "خطوط الأنابيب الهندسية والجداول المرجعية | M2Y Education",
  description:
    "سلاسل حسابية هندسية متسلسلة متعددة الخطوات (IEC/NEC/Eurocode/ASHRAE) مع جداول مرجعية قياسية قابلة للبحث الفوري.",
};

/**
 * Engineering pipelines portal (ENG-PIPELINES-AND-ACADEMY): interactive
 * step-by-step runner + the IEC/NEC cable & motor reference tables tab.
 */
export default function EngineeringPipelinesPage() {
  return <PipelinesView />;
}
