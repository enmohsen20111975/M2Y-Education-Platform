import type { Metadata } from "next";
import { EquationsView } from "./equations-view";

export const metadata: Metadata = {
  title: "موسوعة المعادلات الهندسية | M2Y Education",
  description:
    "أكثر من 290 معادلة هندسية موثقة (كهربائية، ميكانيكية، مدني، كيميائية، رياضيات) بحل مباشر للمتغيرات عبر مقيّم آمن بدون eval.",
};

/**
 * Engineering equations encyclopedia portal (P2-EQUATIONS-SCIENTIFIC):
 * searchable discipline-filtered library with live variable evaluation.
 */
export default function EngineeringEquationsPage() {
  return <EquationsView />;
}
