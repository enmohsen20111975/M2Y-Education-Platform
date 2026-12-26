/**
 * Deep Field Article contract (Wave S2 — Edge). Types shared by every
 * discipline-split article file under `field-articles/` and by the
 * `field-article-section.tsx` UI on /engineering/[slug]. One article per
 * calculator slug in the canonical registry (core/registry.ts) — 100%
 * coverage is enforced by tests/s2-edge-calculator-field-articles.test.ts.
 */

/**
 * One step of a worked industrial case. `text` supports inline `$...$`
 * KaTeX segments (rendered by the shared MathText engine); `latex` holds an
 * optional display-mode equation rendered by MathFormula.
 */
export interface WorkedCaseStep {
  text: string;
  latex?: string;
}

/** A complete, numerically consistent worked industrial example. */
export interface WorkedCase {
  title: string;
  /** Real plant setup narrative before the math starts. */
  setup: string;
  steps: readonly WorkedCaseStep[];
  /** Engineering takeaway in plain site language. */
  conclusion: string;
}

/** One authentic engineer FAQ (real search query → real answer). */
export interface FieldArticleFaq {
  qAr: string;
  aAr: string;
  qEn: string;
  aEn: string;
}

/**
 * OmniCalculator-style deep field article for one calculator: human practical
 * context, a real plant war story, a fully worked industrial case and three
 * authentic FAQs — all bilingual, zero templated boilerplate (docs/08).
 */
export interface FieldArticle {
  /** Must match CalculatorDefinition.slug exactly (core/registry.ts). */
  slug: string;
  fieldContextAr: string;
  fieldContextEn: string;
  plantWarStoryAr: string;
  plantWarStoryEn: string;
  workedCaseAr: WorkedCase;
  workedCaseEn: WorkedCase;
  faqs: readonly FieldArticleFaq[];
}
