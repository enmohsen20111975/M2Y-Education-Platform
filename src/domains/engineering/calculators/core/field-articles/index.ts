/**
 * Deep Field Articles registry (Wave S2 — Edge). Aggregates the
 * discipline-split article files into ONE canonical source keyed 1:1 to the
 * calculator registry (Constitution §4/§8) and exposes the pure FAQPage
 * JSON-LD builder used by /engineering/[slug] for Google rich snippets
 * (docs/08 — competitive strategy). Coverage of all 20 slugs is enforced by
 * tests/s2-edge-calculator-field-articles.test.ts.
 */

import type { FieldArticle, FieldArticleFaq } from "./types";
import { ELECTRICAL_FIELD_ARTICLES } from "./electrical-articles";
import { MECHANICAL_FIELD_ARTICLES } from "./mechanical-articles";
import { CIVIL_FLUID_FIELD_ARTICLES } from "./civil-fluid-articles";
import { HVAC_RELIABILITY_FIELD_ARTICLES } from "./hvac-reliability-articles";

const FIELD_ARTICLE_LIST: readonly FieldArticle[] = [
  ...ELECTRICAL_FIELD_ARTICLES,
  ...MECHANICAL_FIELD_ARTICLES,
  ...CIVIL_FLUID_FIELD_ARTICLES,
  ...HVAC_RELIABILITY_FIELD_ARTICLES,
];

const BY_SLUG = new Map<string, FieldArticle>();
for (const article of FIELD_ARTICLE_LIST) {
  if (BY_SLUG.has(article.slug)) {
    throw new Error(`Duplicate field article slug "${article.slug}".`);
  }
  BY_SLUG.set(article.slug, article);
}

/** Field article lookup by calculator slug — `undefined` when unknown. */
export function getFieldArticle(slug: string): FieldArticle | undefined {
  return BY_SLUG.get(slug);
}

export function listFieldArticles(): readonly FieldArticle[] {
  return FIELD_ARTICLE_LIST;
}

export type { FieldArticle, FieldArticleFaq, WorkedCase, WorkedCaseStep } from "./types";

/** Supported JSON-LD output locales (matches the platform Locale model). */
export type FaqJsonLdLocale = "ar" | "en";

export interface FaqPageJsonLd {
  "@context": "https://schema.org";
  "@type": "FAQPage";
  inLanguage: string;
  /** Canonical page URL — present when `pageUrl` was provided. */
  url?: string;
  mainEntity: Array<{
    "@type": "Question";
    name: string;
    acceptedAnswer: { "@type": "Answer"; text: string };
  }>;
}

/**
 * Pure FAQPage JSON-LD builder for Google rich snippets. Deterministic over
 * its inputs (no env, no DOM) so tests can validate the structure directly.
 * `pageUrl` is optional — when provided it becomes the item's `url`.
 */
export function buildFaqPageJsonLd(options: {
  slug: string;
  faqs: readonly FieldArticleFaq[];
  locale: FaqJsonLdLocale;
  pageUrl?: string;
}): FaqPageJsonLd {
  const { slug, faqs, locale, pageUrl } = options;
  if (!slug) throw new Error("buildFaqPageJsonLd: slug is required.");
  if (!Array.isArray(faqs) || faqs.length === 0) {
    throw new Error(`buildFaqPageJsonLd: slug "${slug}" has no FAQs.`);
  }

  const mainEntity: FaqPageJsonLd["mainEntity"] = faqs.map((faq, index) => {
    const question = locale === "ar" ? faq.qAr : faq.qEn;
    const answer = locale === "ar" ? faq.aAr : faq.aEn;
    if (!question?.trim() || !answer?.trim()) {
      throw new Error(
        `buildFaqPageJsonLd: slug "${slug}" FAQ #${index + 1} has empty ${locale} text.`,
      );
    }
    return {
      "@type": "Question" as const,
      name: question,
      acceptedAnswer: { "@type": "Answer" as const, text: answer },
    };
  });

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: locale,
    ...(pageUrl ? { url: pageUrl } : {}),
    mainEntity,
  };
}
