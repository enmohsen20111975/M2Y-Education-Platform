import { SectionState } from "@/components/shared/section-state";

export default function AdminPage() {
  return (
    <SectionState
      waveLabel="Wave 2 & Wave 7 — Server-Side RBAC Admin"
      title="لوحة الإدارة الموحدة"
      description="لوحة إدارة واحدة محمية بصلاحيات server-side لكل الأقسام (المستخدمين، المحتوى، الأسئلة، الأدوات، الاشتراكات، المدفوعات)."
      plannedItems={[
        "إدارة المستخدمين والأدوار والصلاحيات (Super Admin / Editor / Instructor / Student)",
        "إدارة المحتوى والأسئلة والامتحانات والأدوات الهندسية",
        "مراجعة الاشتراكات والمدفوعات وسجل العمليات (Audit Log) وربط ContentStudio",
      ]}
    />
  );
}
