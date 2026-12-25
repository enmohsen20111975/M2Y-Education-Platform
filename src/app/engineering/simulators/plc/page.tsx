import type { Metadata } from "next";
import { PlcLabView } from "./plc-lab-view";

export const metadata: Metadata = {
  title: "مختبر PLC والسلم المنطقي | محاكيات M2Y الهندسية",
  description:
    "محاكي PLC تفاعلي بدورة مسح حية: محرر سلم منطقي، لوحة مفاتيح ولمبات I/O، راسم موجات رقمي، وخمسة برامج صناعية جاهزة (قفل بدء/إيقاف، نجمة/دلتا، عدّاد سير، ضخ خزان، قفل أمان).",
};

/** PLC & Ladder Logic lab page — Wave SIM-PLC-ARMY. */
export default function PlcLabPage() {
  return <PlcLabView />;
}
