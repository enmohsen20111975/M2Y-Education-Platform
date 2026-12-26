import { describe, expect, it } from "vitest";
import { CALCULATORS } from "@/domains/engineering/calculators/core/registry";
import {
  buildFaqPageJsonLd,
  getFieldArticle,
  listFieldArticles,
  type FieldArticle,
  type FieldArticleFaq,
} from "@/domains/engineering/calculators/core/field-articles";

/**
 * Wave S2 — Edge: every calculator in the canonical registry must carry a
 * complete, human-voice deep field article — practical context, a real plant
 * war story, a fully worked industrial case with KaTeX equations and three
 * authentic FAQs (60 total) — with zero templated boilerplate openings
 * (docs/08 anti-template rule) and a valid FAQPage JSON-LD builder.
 */

const BANNED_BOILERPLATE = [
  "في هذا الدرس",
  "سنتعلم",
  "يُعد هذا الموضوع",
  "من أهم الموضوعات",
  "الدرس ده هنغطي",
  "In this article we will",
  "This topic covers",
  "we will learn",
];

/** Key verified results that MUST appear in each worked case (AR + EN). */
const EXPECTED_NUMBERS: Record<string, string[]> = {
  "three-phase-power": ["42.9", "36.9", "21.9"],
  "voltage-drop": ["15.4", "3.85", "11.4", "2.84"],
  "transformer-sizing": ["682.4", "817.4", "980.9", "1250"],
  "power-factor-correction": ["227", "240"],
  "cable-fault-current": ["38.5", "19.2"],
  "shaft-torque-power": ["291", "335", "437"],
  "pump-power": ["12.3", "17.0", "19.6", "22"],
  "belt-pulley-drive": ["725", "15.2", "161"],
  "gear-train": ["181", "197.6", "1487"],
  "bearing-l10-life": ["465", "9127", "102"],
  "pipe-head-loss": ["3.18", "29", "23"],
  "hydraulic-cylinder": ["50", "80", "159", "212"],
  "orifice-flow": ["7.30", "31.5"],
  "pump-npsha": ["7.05", "3.85", "4.2"],
  "rc-beam-bending": ["1234", "1257"],
  "concrete-mix-volume": ["54.43", "57.15", "58"],
  "cooling-load": ["11.0", "3.13", "3.44", "3.5"],
  "duct-sizing": ["0.333", "650", "6.0"],
  "oee-calculator": ["87.8", "80.2", "0.961", "67.7"],
  "mtbf-reliability": ["347", "13", "96.4"],
};

function whole(article: FieldArticle, locale: "Ar" | "En"): string {
  const workedCase = locale === "Ar" ? article.workedCaseAr : article.workedCaseEn;
  return [
    locale === "Ar" ? article.fieldContextAr : article.fieldContextEn,
    locale === "Ar" ? article.plantWarStoryAr : article.plantWarStoryEn,
    workedCase.title,
    workedCase.setup,
    workedCase.steps.map((step) => `${step.text} ${step.latex ?? ""}`).join(" "),
    workedCase.conclusion,
  ].join(" ");
}

describe("field-articles — 100% registry coverage", () => {
  it("provides a complete article for every calculator slug in the registry", () => {
    expect(CALCULATORS.length).toBe(20);
    for (const calculator of CALCULATORS) {
      const article = getFieldArticle(calculator.slug);
      expect(article, `missing field article for "${calculator.slug}"`).toBeDefined();
      expect(article?.slug).toBe(calculator.slug);
    }
  });

  it("has exactly 20 articles with no slug drift against the registry", () => {
    const registrySlugs = [...CALCULATORS.map((calculator) => calculator.slug)].sort();
    const articleSlugs = [...listFieldArticles().map((article) => article.slug)].sort();
    expect(articleSlugs).toEqual(registrySlugs);
    expect(articleSlugs.length).toBe(20);
  });

  it("returns undefined for unknown slugs without throwing", () => {
    expect(getFieldArticle("does-not-exist")).toBeUndefined();
  });
});

describe("field-articles — content richness and bilingual parity", () => {
  it("keeps context and war story substantial in both locales", () => {
    for (const article of listFieldArticles()) {
      expect(article.fieldContextAr.length).toBeGreaterThanOrEqual(200);
      expect(article.fieldContextEn.length).toBeGreaterThanOrEqual(200);
      expect(article.plantWarStoryAr.length).toBeGreaterThanOrEqual(250);
      expect(article.plantWarStoryEn.length).toBeGreaterThanOrEqual(250);
    }
  });

  it("keeps every worked case a real multi-step industrial example with KaTeX", () => {
    for (const article of listFieldArticles()) {
      for (const locale of ["Ar", "En"] as const) {
        const workedCase = locale === "Ar" ? article.workedCaseAr : article.workedCaseEn;
        expect(workedCase.title.trim().length).toBeGreaterThanOrEqual(10);
        expect(workedCase.setup.length).toBeGreaterThanOrEqual(100);
        expect(workedCase.conclusion.length).toBeGreaterThanOrEqual(60);
        expect(workedCase.steps.length).toBeGreaterThanOrEqual(3);
        const latexSteps = workedCase.steps.filter((step) => step.latex);
        expect(latexSteps.length, `${article.slug} (${locale}) needs ≥2 KaTeX steps`).toBeGreaterThanOrEqual(2);
        for (const step of latexSteps) {
          expect(step.latex).not.toMatch(/\n/);
          expect(step.latex!.trim().length).toBeGreaterThanOrEqual(10);
        }
        for (const step of workedCase.steps) {
          expect(step.text.trim().length).toBeGreaterThanOrEqual(20);
        }
      }
    }
  });

  it("contains the verified worked-case numbers in both locales", () => {
    for (const [slug, numbers] of Object.entries(EXPECTED_NUMBERS)) {
      const article = getFieldArticle(slug);
      expect(article, `article missing for number check "${slug}"`).toBeDefined();
      for (const number of numbers) {
        expect(whole(article!, "Ar"), `${slug} AR missing ${number}`).toContain(number);
        expect(whole(article!, "En"), `${slug} EN missing ${number}`).toContain(number);
      }
    }
  });
});

describe("field-articles — 60 authentic FAQs", () => {
  it("provides exactly 3 FAQs per calculator with non-empty bilingual fields", () => {
    let total = 0;
    for (const article of listFieldArticles()) {
      expect(article.faqs.length, `${article.slug} FAQ count`).toBe(3);
      total += article.faqs.length;
      for (const faq of article.faqs) {
        for (const field of ["qAr", "aAr", "qEn", "aEn"] as const) {
          expect(faq[field].trim().length, `${article.slug}.${field}`).toBeGreaterThan(0);
        }
        expect(faq.qAr.length).toBeGreaterThanOrEqual(10);
        expect(faq.qEn.length).toBeGreaterThanOrEqual(10);
        expect(faq.aAr.length).toBeGreaterThanOrEqual(80);
        expect(faq.aEn.length).toBeGreaterThanOrEqual(80);
      }
    }
    expect(total).toBe(60);
  });

  it("never duplicates a question across the whole suite", () => {
    const allQuestions: string[] = listFieldArticles().flatMap((article) =>
      article.faqs.flatMap((faq: FieldArticleFaq) => [faq.qAr, faq.qEn]),
    );
    expect(new Set(allQuestions).size).toBe(allQuestions.length);
  });
});

describe("field-articles — anti-template human voice (docs/08)", () => {
  it("contains zero robotic boilerplate phrases anywhere", () => {
    for (const article of listFieldArticles()) {
      const blob = JSON.stringify(article);
      for (const phrase of BANNED_BOILERPLATE) {
        expect(blob.includes(phrase), `${article.slug} contains "${phrase}"`).toBe(false);
      }
    }
  });

  it("opens every article with a distinct, non-templated hook in both locales", () => {
    const articles = listFieldArticles();
    const arOpenings = articles.map((article) => article.fieldContextAr.slice(0, 30));
    const enOpenings = articles.map((article) => article.fieldContextEn.slice(0, 30));
    expect(new Set(arOpenings).size).toBe(20);
    expect(new Set(enOpenings).size).toBe(20);
  });

  it("grounds every war story in a real setting with concrete numbers", () => {
    for (const article of listFieldArticles()) {
      expect(/\d/.test(article.plantWarStoryAr)).toBe(true);
      expect(/\d/.test(article.plantWarStoryEn)).toBe(true);
      expect(article.plantWarStoryAr).not.toBe(article.plantWarStoryEn);
    }
  });
});

describe("field-articles — FAQPage JSON-LD builder", () => {
  const sample = getFieldArticle("three-phase-power")!;

  it("builds a valid FAQPage graph with 3 questions per locale", () => {
    for (const locale of ["ar", "en"] as const) {
      const jsonLd = buildFaqPageJsonLd({ slug: sample.slug, faqs: sample.faqs, locale });
      expect(jsonLd["@context"]).toBe("https://schema.org");
      expect(jsonLd["@type"]).toBe("FAQPage");
      expect(jsonLd.inLanguage).toBe(locale);
      expect(jsonLd.mainEntity.length).toBe(3);
      for (const entity of jsonLd.mainEntity) {
        expect(entity["@type"]).toBe("Question");
        expect(entity.name.trim().length).toBeGreaterThan(5);
        expect(entity.acceptedAnswer["@type"]).toBe("Answer");
        expect(entity.acceptedAnswer.text.trim().length).toBeGreaterThan(20);
      }
    }
  });

  it("selects the requested locale text (not a mix)", () => {
    const ar = buildFaqPageJsonLd({ slug: sample.slug, faqs: sample.faqs, locale: "ar" });
    const en = buildFaqPageJsonLd({ slug: sample.slug, faqs: sample.faqs, locale: "en" });
    ar.mainEntity.forEach((entity, index) => {
      expect(entity.name).toBe(sample.faqs[index].qAr);
    });
    en.mainEntity.forEach((entity, index) => {
      expect(entity.name).toBe(sample.faqs[index].qEn);
    });
  });

  it("is deterministic and honours the optional pageUrl", () => {
    const options = {
      slug: sample.slug,
      faqs: sample.faqs,
      locale: "en" as const,
      pageUrl: "https://m2y.net/engineering/three-phase-power",
    };
    const first = buildFaqPageJsonLd(options);
    const second = buildFaqPageJsonLd(options);
    expect(JSON.stringify(first)).toBe(JSON.stringify(second));
    expect(first.url).toBe("https://m2y.net/engineering/three-phase-power");
    expect(buildFaqPageJsonLd({ ...options, pageUrl: undefined }).url).toBeUndefined();
  });

  it("fails loudly on empty FAQ sets (Constitution §11 — no silent success)", () => {
    expect(() => buildFaqPageJsonLd({ slug: "x", faqs: [], locale: "ar" })).toThrow();
  });
});
