import type { Metadata } from "next";
import { listCertificationCatalog } from "@/domains/certifications/catalog-registry";
import { isPackDirectoryPresent } from "@/domains/certifications/multi-cert-content";
import { CertificationsCatalogView } from "./catalog-view";

export const metadata: Metadata = {
  title: "أكاديمية الشهادات الدولية — M2Y Education",
  description:
    "سبع شهادات مهنية عالمية: CMRP وCAMA وCRE وMLT وCRL وPMP وLean Six Sigma — دروس معمقة، بنوك امتحانات، بطاقات مراجعة، معادلات ودراسات حالة.",
};

/**
 * Certifications academy hub (/certifications): the vibrant 7-credential
 * catalog grouped by track. Content availability is resolved server-side
 * from the content pack directories (cmrp is always available via its
 * dedicated legacy experience).
 */
export default function CertificationsPage() {
  const entries = listCertificationCatalog();
  const availability = Object.fromEntries(
    entries.map((entry) => [
      entry.slug,
      entry.legacyRoute ? true : isPackDirectoryPresent(entry.slug),
    ]),
  );
  return <CertificationsCatalogView entries={[...entries]} availability={availability} />;
}
