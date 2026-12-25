import type { Metadata } from "next";
import { TrainingLabView } from "./training-lab-view";

export const metadata: Metadata = {
  title: "التدريب التفاعلي وكتالوج المعدات | محاكيات M2Y الهندسية",
  description:
    "اثنتا عشرة درصة تدريبية تفاعلية في الهيدروليكا والهوائيات ومنطق PLC مع كتالوج قابل للبحث لقواطع الدوائر الكهربائية والمحركات الصناعية ببيانات مرجعية حقيقية.",
};

/** Interactive training & equipment catalog page — Wave SIM-PLC-ARMY. */
export default function TrainingLabPage() {
  return <TrainingLabView />;
}
