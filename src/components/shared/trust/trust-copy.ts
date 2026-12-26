import type { Locale } from "@/lib/i18n";

/**
 * Bilingual copy for the reusable E-E-A-T trust badges (Wave S2-BRAVE).
 * Presentation strings for shared UI must live in one canonical data module
 * (Constitution §5.6) — the badge components below render, they never own
 * copy. Wording is written once, in both locales, and the honesty phrasing
 * is guard-tested to stay claim-free (tests/s2-brave-eeat-and-honesty).
 */

export interface TrustCopy {
  /** Editorial authorship line (E-E-A-T author identity). */
  editorialBoard: string;
  reviewedLabel: string;
  /** Deterministic-engineering honesty chip. */
  deterministicChip: string;
  /** Anti-fake-AI honesty chip (negation phrasing — never a claim). */
  honestAiChip: string;
  /** Link into the /about authority page. */
  methodologyLink: string;
  /** Curriculum-version badge strings. */
  curriculumAuthorityLabel: string;
  academicYearLabel: string;
  statusLabel: string;
  verifiedLabel: string;
  /** Accessible label prefixes. */
  editorialAriaLabel: string;
  curriculumAriaLabel: string;
}

/**
 * Arabic trust-badge copy — canonical translation source (Constitution §5.6).
 */
export const TRUST_COPY_AR: TrustCopy = {
  editorialBoard: "هيئة التحرير الهندسية والتعليمية — M2Y",
  reviewedLabel: "آخر مراجعة تحريرية",
  deterministicChip: "حسابات ومحاكاة حتمية 100% — نتائج قابلة للتحقق",
  honestAiChip: "صفر وعود ذكاء اصطناعي غير مدعومة",
  methodologyLink: "عن المنهجية والخبراء",
  curriculumAuthorityLabel: "منهج وزارة التربية والتعليم",
  academicYearLabel: "العام الدراسي",
  statusLabel: "الحالة",
  verifiedLabel: "تحقق تحريري",
  editorialAriaLabel: "بطاقة الثقة التحريرية",
  curriculumAriaLabel: "بطاقة إصدار المنهج المصري",
};

/** English trust-badge copy — full key parity with the Arabic source. */
export const TRUST_COPY_EN: TrustCopy = {
  editorialBoard: "M2Y Engineering & Teaching Editorial Board",
  reviewedLabel: "Last editorial review",
  deterministicChip: "100% deterministic calculations — verifiable results",
  honestAiChip: "Zero unbacked AI promises",
  methodologyLink: "About the methodology & experts",
  curriculumAuthorityLabel: "Ministry of Education syllabus",
  academicYearLabel: "Academic year",
  statusLabel: "Status",
  verifiedLabel: "Editorially verified",
  editorialAriaLabel: "Editorial trust badge",
  curriculumAriaLabel: "Egyptian curriculum version badge",
};

export const TRUST_COPY: Record<Locale, TrustCopy> = {
  ar: TRUST_COPY_AR,
  en: TRUST_COPY_EN,
};

/** Resolves the trust-badge copy for the active locale (defaults to Arabic). */
export function trustCopyFor(locale: Locale): TrustCopy {
  return TRUST_COPY[locale];
}
