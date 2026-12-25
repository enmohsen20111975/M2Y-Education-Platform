import { SectionState } from "@/components/shared/section-state";

export default function SchoolPage() {
  return (
    <SectionState
      waveLabel="Wave 6 — School Vertical"
      title="الثانوية العامة — علمي رياضة (رياضيات وفيزياء)"
      description="مناهج منظمة للرياضيات والفيزياء مربوطة بنفس محرك التعلم والامتحانات المشترك، مع فصل المحتوى عن الكود."
      plannedItems={[
        "الرياضيات (الجبر، التفاضل والتكامل، الهندسة)",
        "الفيزياء (الوحدات، الدروس، المحاكاة التفاعلية، المسائل)",
        "بنوك الأسئلة والامتحانات ومتابعة تقدم الطالب",
      ]}
    />
  );
}
