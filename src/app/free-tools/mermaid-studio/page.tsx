import type { Metadata } from "next";
import { MermaidStudioView } from "./mermaid-studio-view";

export const metadata: Metadata = {
  title: "استوديو Mermaid — مخططات هندسية ككود جاهزة | M2Y Education",
  description:
    "استوديو المخططات ككود: عشرة قوالب هندسية وتعليمية جاهزة لـ Mermaid (دورة RCM، مخطط أحادي كهربائي، تشخيص مضخة، تسلسل بدء، آلة حالة PLC، جدول Gantt، خريطة ذهنية، قاعدة بيانات ER، شجرة قرار فيزياء، دورة DMAIC) مع معاينة حية ووضع أمان صارم وتصدير SVG/PNG محلي 100%.",
};

/** Mermaid Diagram-as-Code Studio page (S3-OPERA) — client-only rendering. */
export default function MermaidStudioPage() {
  return <MermaidStudioView />;
}
