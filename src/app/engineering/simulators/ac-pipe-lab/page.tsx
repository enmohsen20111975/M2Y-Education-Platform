import type { Metadata } from "next";
import { AcPipeLabView } from "./ac-pipe-lab-view";

export const metadata: Metadata = {
  title: "مختبر AC/RLC وتصحيح معامل القدرة وشبكات المواسير | M2Y Education",
  description:
    "مختبر هندسي تفاعلي بمحركين حتميين 100% في المتصفح: دوائر RLC تواليًا وتوازيًا مع الرنين وعامل الجودة ومثلث القدرات وحساب بنك المكثفات kVAR/µF لرفع معامل القدرة، وشبكة مواسير توالية وتوازية بدارسي-فايسباخ وSwamee-Jain مع توازن الفرعين بالتنصيف وخطوط EGL/HGL فوق ECharts — بدون خوادم وبدون ذكاء اصطناعي.",
};

/** AC/RLC + Pipe Network Lab page (S3-OPERA MEGA-F) — client-only. */
export default function AcPipeLabPage() {
  return <AcPipeLabView />;
}
