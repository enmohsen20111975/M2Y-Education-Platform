import { siteUrlFor } from "@/core/security/site-url";
import { EGYPTIAN_CURRICULUM_REGISTRY } from "@/lib/curriculum-version";

/**
 * AboutPage JSON-LD enhancement (Wave S2-BRAVE). Renders server-side only on
 * /about and links the page into the canonical EducationalOrganization node
 * declared by the root layout (`#organization`) — additive Graph reference,
 * no duplication of the organization facts themselves (Constitution §8).
 */
export function AboutJsonLd() {
  const origin = siteUrlFor("/");
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "AboutPage",
        "@id": `${origin}/about#aboutpage`,
        url: `${origin}/about`,
        name: "عن المنهجية والخبراء — هيئة التحرير الهندسية والتعليمية | M2Y Education",
        inLanguage: ["ar", "en"],
        isPartOf: { "@id": `${origin}#website` },
        about: { "@id": `${origin}#organization` },
        publisher: { "@id": `${origin}#organization` },
        lastReviewed: EGYPTIAN_CURRICULUM_REGISTRY.lastVerifiedAt,
        description:
          "صفحة الخبرة والثقة: الخلفية الهندسية الميدانية، سياسة الصدق التقني (حسابات حتمية بلا وعود غير مدعومة)، المعايير الدولية المرجعية (SMRP، ISO 55000، IEC، NEC، ASME، API)، منهجية الثانوية العامة المصرية، وعملية المراجعة التحريرية الموثقة.",
      },
      {
        "@type": "EducationalOrganization",
        "@id": `${origin}/about#editorial-board`,
        name: "هيئة التحرير الهندسية والتعليمية — M2Y",
        alternateName: "M2Y Engineering & Teaching Editorial Board",
        parentOrganization: { "@id": `${origin}#organization` },
        url: `${origin}/about`,
        knowsAbout: [
          "Maintenance & Reliability (SMRP / CMRP)",
          "ISO 55000 Asset Management",
          "IEC 60364 Electrical Installations",
          "US National Electrical Code (NEC / NFPA 70)",
          "ASME Mechanical Standards",
          "API Rotating Equipment Standards",
          "Egyptian Thanaweya Amma Mathematics & Physics Curriculum",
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
