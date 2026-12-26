import type { Metadata } from "next";
import { GradesExplorer } from "./grades-explorer";

export const metadata: Metadata = {
  title: "حزم أولى وثانية ثانوي — رياضيات وفيزياء عميقة | M2Y",
  description:
    "24 درساً عميقاً و120 سؤالاً مصححاً لرياضيات وفيزياء أولى وثانية ثانوي بأسلوب مدرس مصري: تشبيهات من الحياة، معادلات KaTeX نظيفة، أمثلة محلولة، وتدريب فوري بفخاخ امتحانية — إصدار المنهج 2025/2026.",
};

/** Grade 10/11 curriculum explorer page (Wave S3-EDGE). */
export default function SchoolGradesPage() {
  return <GradesExplorer />;
}
