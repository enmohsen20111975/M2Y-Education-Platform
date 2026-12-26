import type { Metadata } from "next";
import { listCheatsheets } from "@/domains/school/cheatsheets/cheatsheets-service";
import { CheatsheetsStudio } from "./cheatsheets-studio";

export const metadata: Metadata = {
  title: "بطاقات التلخيص البصرية — ثانوية عامة رياضيات وفيزياء | M2Y Education",
  description:
    "استوديو بطاقات التلخيص البصرية لمنهج الثانوية العامة المصرية 2025/2026: 8 وحدات أساسية من الرياضيات والفيزياء، كل وحدة إنفوجرافيك A4 يحمل زتونة ليلة الامتحان وجداول القوانين والوحدات وخريطة متى تستخدم أي قانون وأخطر الفخاخ واختصارات MCQ — تحميل PNG/SVG أو طباعة ومشاركة فورية.",
};

/**
 * Visual Infographic Cheat-Sheets Studio (S2-OPERA): the server page passes
 * the 8 validated unit sheets to the client studio; all exports (PNG via
 * Canvas, SVG download, A4 print) run 100% in the browser.
 */
export default function SchoolCheatsheetsPage() {
  return <CheatsheetsStudio sheets={listCheatsheets()} />;
}
