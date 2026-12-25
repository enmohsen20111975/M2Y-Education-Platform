import type { Metadata } from "next";
import { CmrpOverviewView } from "./cmrp/overview-view";

export const metadata: Metadata = {
  title: "الشهادات المهنية (CMRP) — M2Y Education",
  description: "المسار التجاري الأول: تحضير شهادة CMRP عبر محاور SMRP الخمسة.",
};

/** Certifications product landing — the CMRP commercial overview (public). */
export default function CertificationsPage() {
  return <CmrpOverviewView />;
}
