import { SectionState } from "@/components/shared/section-state";

export default function CertificationsPage() {
  return (
    <SectionState
      waveLabel="Wave 4 — First Commercial Vertical"
      title="الشهادات المهنية (CMRP)"
      description="المسار التجاري الأول للمنصة. سيتم استخراج وتنقية بنك أسئلة CMRP والمحتوى المرجعي بدون تكرار وربطه بالمحرك الموحد."
      plannedItems={[
        "صفحة تعريف وبيع CMRP والاشتراك المحدد المدة",
        "وحدات التعلم وبنك الأسئلة المصفى من EngiSuite-Analytics وeng_Educations وport-prime-cmrp",
        "الامتحانات التجريبية وتحليل الأداء والتقدم عبر Learning/Exam Core الموحد",
      ]}
    />
  );
}
