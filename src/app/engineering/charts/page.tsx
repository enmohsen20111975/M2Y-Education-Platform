import type { Metadata } from "next";
import { ChartsView } from "./charts-view";

export const metadata: Metadata = {
  title: "منضدة منحنيات الهندسة — مضخة، Weibull، محرك حثي، بود | M2Y Education",
  description:
    "منضدة منحنيات هندسية تفاعلية بمحركات حسابية حتمية 100% داخل المتصفح: أداء المضخة الطردية ومنحنى المنظومة ونقطة التشغيل، تحليل الموثوقية Weibull ومعدل الخطر وعمر B10، عزم وتيار المحرك الحثي ثلاثي الأطوار، ومخططات بود للرتبة الأولى والثانية — مع تصدير PNG/SVG/CSV فورًا.",
};

/**
 * Engineering Curves Workbench page (S3-OPERA): four deterministic engines
 * (pump, Weibull, motor, Bode) rendered with Apache ECharts — client-only.
 */
export default function EngineeringChartsPage() {
  return <ChartsView />;
}
