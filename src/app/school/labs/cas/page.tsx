import type { Metadata } from "next";
import { CasWorkbench } from "./cas-workbench";

export const metadata: Metadata = {
  title: "آلة الجبر الرمزي CAS — تبسيط وتحليل واشتقاق وتكامل وحل معادلات | M2Y",
  description:
    "مختبر الجبر الرمزي التفاعلي لطلاب الثانوية العامة والهندسة: تبسيط وفتح أقواس وتحليل إلى عوامل واشتقاق من الرتبة الأولى والثانية وتكامل وحل معادلات بصيغة KaTeX ولوحة رياضية مرئية و12 مثالاً جاهزاً — حتمي 100% داخل المتصفح.",
};

/** CAS workbench page (Wave S3-EDGE) — server wrapper for the client view. */
export default function SchoolLabsCasPage() {
  return <CasWorkbench />;
}
