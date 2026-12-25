import type { Metadata } from "next";
import { DiagramStudioView } from "./diagram-studio-view";

export const metadata: Metadata = {
  title: "استوديو المخططات الهندسية | أدوات M2Y المجانية",
  description:
    "ارسم مخططات سير ومخططات هندسية تفاعلية مجاناً: قوالب كهربائية وميكانيكية وشجرة RCA، تصدير واستيراد JSON — يعمل بالكامل في المتصفح.",
  alternates: { canonical: "/free-tools/diagram-studio" },
};

/** Free diagram studio — Wave W7 (100% client-side @xyflow/react). */
export default function DiagramStudioPage() {
  return <DiagramStudioView />;
}
