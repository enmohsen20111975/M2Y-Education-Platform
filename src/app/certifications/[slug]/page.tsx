import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getCatalogEntry } from "@/domains/certifications/catalog-registry";
import { computeCertificationLanguageProfiles } from "@/domains/certifications/language-profile";
import { MultiCertExperience } from "./multi-cert-experience";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = getCatalogEntry(slug);
  if (!entry) return { title: "شهادة غير معروفة — M2Y Education" };
  return {
    title: `${entry.titleAr} (${entry.code}) — M2Y Education`,
    description: entry.summaryAr,
  };
}

/**
 * Dynamic certification page (/certifications/[slug]). CMRP forwards to its
 * dedicated legacy experience (kept 100% intact); the remaining six render
 * the interactive tab experience when their content pack exists, or the
 * explicit coming-soon state when it does not. Wave S1-Chrome attaches the
 * computed content-language transparency profile to the experience.
 */
export default async function CertificationPage({ params }: PageProps) {
  const { slug } = await params;
  const entry = getCatalogEntry(slug);
  if (!entry) notFound();
  if (entry.legacyRoute) redirect(entry.legacyRoute);
  const languageProfiles = computeCertificationLanguageProfiles([slug]);
  return <MultiCertExperience slug={slug} languageProfile={languageProfiles[slug] ?? null} />;
}
