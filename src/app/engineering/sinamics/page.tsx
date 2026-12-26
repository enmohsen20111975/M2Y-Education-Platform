import type { Metadata } from "next";
import { SinamicsMasterclass } from "./sinamics-view";

export const metadata: Metadata = {
  title: "الماستر كلاس الكامل لمحوّلات Siemens SINAMICS — منهج ومختبرات | M2Y Education",
  description:
    "منهج صناعي ثنائي اللغة كامل لمحوّلات التردد SINAMICS: شرح مدرس عميق بالعربية مع المصطلحات الصناعية الإنجليزية، جدول معايرة P1080/P1120/P1121/P1300، قاعدة أعطال، اختبار إتقان، وثلاثة مختبرات حتمية حية — فيزياء العاكس PWM، مختبر المحرك V/f والتحكم الشعاعي، ومختبر الضبط الحلقي P1460/P1462.",
  alternates: { canonical: "/engineering/sinamics" },
};

/** Siemens SINAMICS VFD MasterClass — Wave S3-BRAVE. */
export default function SinamicsPage() {
  return <SinamicsMasterclass />;
}
