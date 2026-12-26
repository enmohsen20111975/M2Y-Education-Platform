import type { Metadata } from "next";
import { getEssayBankOverview, listEssayProblems } from "@/domains/school/essay-bank/essay-bank-service";
import { EssayBankView } from "./essay-bank-view";

export const metadata: Metadata = {
  title: "بنك الأسئلة المقالية والمستويات العليا — الثانوية العامة | M2Y Education",
  description:
    "ورشة حل تفاعلية للثانوية العامة المصرية: 48 مسألة مقالية ومستوى أعلى في الرياضيات والفيزياء بجواب نموذجي مفصّل وتوزيع درجات وزاري، وطريقة اختصار MCQ، وتحذير من الخطأ الشائع، وتقييم ذاتي خطوة بخطوة.",
};

/** Essay-bank page (Wave S2-CHROME) — server-loaded canonical packs, client workbench. */
export default function EssayBankPage() {
  const overview = getEssayBankOverview();
  const problems = listEssayProblems();
  return <EssayBankView overview={overview} problems={problems} />;
}
