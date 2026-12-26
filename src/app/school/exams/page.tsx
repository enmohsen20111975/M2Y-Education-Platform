import type { Metadata } from "next";
import { ExamsCenter } from "./exams-center";

export const metadata: Metadata = {
  title: "امتحانات محاكية مؤقتة — أولى وثانية وثالثة ثانوي | M2Y",
  description:
    "مركز الامتحانات التجريبية: امتحان كامل 20 سؤالاً في 30 دقيقة، تدريب سريع 10 أسئلة، وتركيز وحدة — بعداد زمن حقيقي وتصحيح فوري وتحليل نقاط الضعف بالوحدات ومراجعة حلول خطوة بخطوة من مناهج أولى وثانية وثالثة ثانوي رياضيات وفيزياء.",
};

/** Mock-exams center page (Wave S3-EDGE) — server wrapper for the client view. */
export default function SchoolExamsPage() {
  return <ExamsCenter />;
}
