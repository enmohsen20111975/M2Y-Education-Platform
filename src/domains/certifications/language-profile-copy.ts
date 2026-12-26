/**
 * Pure badge copy and thresholds for the content-language transparency engine
 * (Wave S1-Chrome). This leaf module deliberately contains NO disk/loader
 * imports so client components (the badge) can bundle it safely — the fs-based
 * measuring code lives in language-profile.ts.
 */

export type ContentLanguageMode = "ar-primary" | "bilingual" | "en-ref";

export interface ContentLanguageBadgeSpec {
  mode: ContentLanguageMode;
  labelAr: string;
  labelEn: string;
  descriptionAr: string;
}

/** Canonical badge copy for the three documented language modes. */
export const CONTENT_LANGUAGE_BADGES: Record<ContentLanguageMode, ContentLanguageBadgeSpec> = {
  "ar-primary": {
    mode: "ar-primary",
    labelAr: "عربي + إنجليزي",
    labelEn: "Arabic + English",
    descriptionAr:
      "شرح علمي عربي معلّم أساسي في هذا المسار، مع الإبقاء على المرجع التقني الإنجليزي المعتمد.",
  },
  bilingual: {
    mode: "bilingual",
    labelAr: "ثنائي اللغة",
    labelEn: "Bilingual",
    descriptionAr:
      "مزيج عربي/إنجليزي متوازن: ملخصات تنفيذية وأمثلة محلولة وفخاخ امتحان بالعربية فوق مرجع إنجليزي.",
  },
  "en-ref": {
    mode: "en-ref",
    labelAr: "مرجع إنجليزي بشرح عربي",
    labelEn: "English reference, Arabic coaching",
    descriptionAr:
      "الجسم التقني إنجليزي، ويغطيه ملخص تنفيذي عربي وأمثلة محلولة وفخاخ امتحان ومصطلحات ثنائية اللغة.",
  },
};

/** Documented thresholds: which badge a measured ratio earns. */
export function contentLanguageMode(ratio: number): ContentLanguageMode {
  if (ratio >= 0.55) return "ar-primary";
  if (ratio >= 0.3) return "bilingual";
  return "en-ref";
}

export interface CertificationLanguageProfile {
  slug: string;
  /** 0–100 integer Arabic-character share of the pack's lesson bodies. */
  ratioPercent: number;
  mode: ContentLanguageMode;
  labelAr: string;
  descriptionAr: string;
}
