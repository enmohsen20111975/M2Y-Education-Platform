import { siteUrlFor } from "@/core/security/site-url";

/**
 * Canonical Schema.org JSON-LD structured data for Google Search & AI engines.
 * Server-rendered once in the root layout so crawlers immediately understand
 * M2Y Education Platform's organization identity, 7 certifications, engineering
 * tools, and high school science offerings.
 */
export function OrganizationJsonLd() {
  const origin = siteUrlFor("/");
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "EducationalOrganization",
        "@id": `${origin}#organization`,
        name: "M2Y Education Platform",
        alternateName: "منصة M2Y التعليمية والهندسية",
        url: origin,
        logo: {
          "@type": "ImageObject",
          url: `${origin}/m2y-logo.jpg`,
          width: 1024,
          height: 1024,
        },
        sameAs: ["https://m2y.net"],
        description:
          "منصة عربية ثنائية اللغة تجمع 7 شهادات هندسية وإدارية دولية (CMRP, CAMA, CRE, PMP, Six Sigma, MLT, CRL)، و20 حاسبة ومحاكيات PLC والهيدروليك، ومنهج الثانوية العامة العلمي والمختبرات التفاعلية.",
      },
      {
        "@type": "WebSite",
        "@id": `${origin}#website`,
        url: origin,
        name: "M2Y Education Platform",
        inLanguage: ["ar", "en"],
        publisher: { "@id": `${origin}#organization` },
      },
      {
        "@type": "ItemList",
        name: "M2Y Educational Tracks & Tools",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            item: {
              "@type": "Course",
              name: "International Engineering & Management Certifications (CMRP, CAMA, CRE, PMP, Six Sigma, MLT, CRL)",
              description: "7 global certification preparation packs with KaTeX lessons, FSRS flashcards, exam banks, and PDF certificates.",
              url: `${origin}/certifications`,
              provider: { "@id": `${origin}#organization` },
            },
          },
          {
            "@type": "ListItem",
            position: 2,
            item: {
              "@type": "SoftwareApplication",
              name: "M2Y Engineering Calculators, Pipelines & PLC/Circuit Simulators",
              applicationCategory: "EducationalApplication",
              operatingSystem: "Web",
              url: `${origin}/engineering`,
              offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            },
          },
          {
            "@type": "ListItem",
            position: 3,
            item: {
              "@type": "Course",
              name: "الثانوية العامة العلمية — رياضيات وفيزياء ومختبرات تفاعلية",
              description: "منهج الثانوية العامة الكامل في الرياضيات والفيزياء بأسلوب المدرس المحترف مع 4 مختبرات تفاعلية.",
              url: `${origin}/school`,
              provider: { "@id": `${origin}#organization` },
            },
          },
          {
            "@type": "ListItem",
            position: 4,
            item: {
              "@type": "SoftwareApplication",
              name: "M2Y Free Browser Tools (PDF Studio, CSV Data Analyzer, Diagram Studio)",
              applicationCategory: "UtilitiesApplication",
              operatingSystem: "Web",
              url: `${origin}/free-tools`,
              offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            },
          },
        ],
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
    />
  );
}
