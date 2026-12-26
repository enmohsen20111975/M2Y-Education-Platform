import type { Metadata } from "next";
import { MechanicalCivilWorkbench } from "./mc-view";

export const metadata: Metadata = {
  title: "ورشة المحاكيات الصناعية 13 في 1 — ميكانيكا ومدني وكهرباء مترددة | M2Y Education",
  description:
    "13 محاكي هندسي حتمي 100% في ورشة واحدة: ترخيم الجوائز، الإجهاد والانفعال، ضغط الخرسانة، تصميم الخلطات، التروس، العزم، المكبس الحراري، استمرارية التدفق، رفع الجنح، محرك كارنو، الموجة الجيبية، المحول الكهربائي، وأشكال ليساجو — قراءات حية ومعادلات KaTeX وملاحظات ميدانية عربية من مواقع حقيقية.",
  alternates: { canonical: "/engineering/simulators/mechanical-civil" },
};

/** 13-in-1 mechanical/civil/AC simulator workbench — Wave S3-BRAVE. */
export default function MechanicalCivilSimulatorsPage() {
  return <MechanicalCivilWorkbench />;
}
