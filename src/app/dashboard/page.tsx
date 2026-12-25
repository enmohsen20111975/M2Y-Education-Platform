import { SectionState } from "@/components/shared/section-state";

export default function DashboardPage() {
  return (
    <SectionState
      waveLabel="Wave 2 & Wave 3 — Unified Account"
      title="لوحة المتعلم الموحدة"
      description="حساب واحد يجمع مقرراتك وامتحاناتك وأدواتك الهندسية المحفوظة واشتراكاتك بدون أنظمة تسجيل دخول منفصلة."
      plannedItems={[
        "مقرراتي واستكمال آخر درس",
        "امتحاناتي ونتائجي وتحليل المستوى",
        "حساباتي الهندسية المحفوظة واشتراكاتي الفعالة",
      ]}
    />
  );
}
