import type { Metadata } from "next";
import { FoundationsStudio } from "./foundations-view";

export const metadata: Metadata = {
  title: "معسكر التأسيس التراكمي — من ابتدائي إلى ثانوي | M2Y Education",
  description:
    "12 وحدة تراكمية لمن نسى أساسياته: الكسور والنسب، قوانين الأسس والجذور، الضرب والتحليل الجبري، المعادلات والمتباينات، اللوغاريتمات، المساحات والحجوم، المثلثات والتشابه وإقليدس، الدائرة، حساب المثلثات ودائرة الوحدة، الهندسة التحليلية، البادئات والوحدات، وتحليل المتجهات — كل وحدة بشرح افهمها في دقيقتين ورسم SVG وقوانين KaTeX ومثالين وغلطة بتضيّع درجات وفحص سريع.",
};

/** S3-FOX Part 1 — cumulative foundations bootcamp (Elementary → High School). */
export default function SchoolFoundationsPage() {
  return <FoundationsStudio />;
}
