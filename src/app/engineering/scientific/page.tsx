import type { Metadata } from "next";
import { ScientificView } from "./scientific-view";

export const metadata: Metadata = {
  title: "المحطة العلمية والميكانيكية | M2Y Education",
  description:
    "محطة عمل هندسية شاملة: محول وحدات (14 فئة مع الحرارة المطلقة)، ثوابت فيزيائية CODATA وجداول ميكانيكية، حلّال متجهات ومعادلات وتفاضل/تكامل عددي، ومختبر كيمياء بموازن تفاعلات.",
};

/**
 * Scientific & mechanical workbench portal (P2-EQUATIONS-SCIENTIFIC).
 */
export default function EngineeringScientificPage() {
  return <ScientificView />;
}
