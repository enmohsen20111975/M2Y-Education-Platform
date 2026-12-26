import type { Metadata } from "next";
import { CERTIFICATION_SLUGS, listCertificationCatalog } from "@/domains/certifications/catalog-registry";
import { isPackDirectoryPresent } from "@/domains/certifications/multi-cert-content";
import { computeCertificationLanguageProfiles } from "@/domains/certifications/language-profile";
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
 * dedicated legacy experience). Wave S1-Chrome adds the computed content-
 * language transparency profile per pack — measured from the real on-disk
 * content, never declared.
 */
export default function CertificationsPage() {
  const entries = listCertificationCatalog();
  const availability = Object.fromEntries(
    entries.map((entry) => [
      entry.slug,
      entry.legacyRoute ? true : isPackDirectoryPresent(entry.slug),
    ]),
  );
  const languageProfiles = computeCertificationLanguageProfiles(CERTIFICATION_SLUGS);
  return (
    <CertificationsCatalogView
      entries={[...entries]}
      availability={availability}
      languageProfiles={languageProfiles}
    />
  );
}
