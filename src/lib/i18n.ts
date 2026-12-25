export type Locale = "ar" | "en";

export interface PlatformCopy {
  brand: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  nav: {
    home: string;
    certifications: string;
    engineering: string;
    school: string;
    dashboard: string;
    admin: string;
  };
  actions: {
    explore: string;
    getStarted: string;
  };
  footer: string;
}

export const COPY: Record<Locale, PlatformCopy> = {
  ar: {
    brand: "M2Y Education",
    tagline: "منصة علمية وهندسية متكاملة",
    heroTitle: "منصة واحدة للتعلم والتدريب الهندسي والشهادات المهنية",
    heroSubtitle:
      "حساب واحد يمنحك الوصول إلى شهادات CMRP المهنية، الأدوات والحاسبات الهندسية، ومناهج الثانوية العامة (علمي رياضة) داخل نظام موحد.",
    nav: {
      home: "الرئيسية",
      certifications: "الشهادات المهنية",
      engineering: "الأدوات الهندسية",
      school: "الثانوية العامة",
      dashboard: "لوحة المتعلم",
      admin: "الإدارة",
    },
    actions: {
      explore: "استكشف القسم",
      getStarted: "ابدأ الآن",
    },
    footer: "M2Y Education Platform — بنية معمارية موحدة وفق الدستور المعتمد",
  },
  en: {
    brand: "M2Y Education",
    tagline: "Unified Learning & Engineering Platform",
    heroTitle: "One Platform for Professional Certifications, Engineering Tools, and School",
    heroSubtitle:
      "A single account connecting CMRP certification prep, engineering calculators and simulators, and high-school math & physics.",
    nav: {
      home: "Home",
      certifications: "Certifications",
      engineering: "Engineering",
      school: "School",
      dashboard: "Dashboard",
      admin: "Admin",
    },
    actions: {
      explore: "Explore Track",
      getStarted: "Get Started",
    },
    footer: "M2Y Education Platform — Unified Modular Monolith",
  },
};

export function getCopy(locale: Locale = "ar"): PlatformCopy {
  return COPY[locale];
}
