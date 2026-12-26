import type { Metadata } from "next";
import { InteractiveSuiteView } from "./suite-view";

export const metadata: Metadata = {
  title: "جناح المحاكيات التفاعلية المدرسية — فيزياء ورياضيات وكيمياء وأحياء | M2Y Education",
  description:
    "16 محاكيًا تفاعليًا حتميًا للثانوية: المغناطيسية، البصريات، الاحتكاك، الجهد الكهربائي، المحول، شق يونغ، المشتقات، المساحة تحت المنحنى، المتجهات، حساب المثلثات، الجدول الدوري، الحمضيات والقواعد، الاتزان الكيميائي، الخلية، DNA، والبناء الضوئي — مؤشرات تحكم حية ورسوم SVG ومحركات رياضية حتمية تعمل في المتصفح بلا اشتراكات.",
};

/** S3-FOX Part 3 — 16 deterministic simulators harvested from staging sources. */
export default function InteractiveSuitePage() {
  return <InteractiveSuiteView />;
}
