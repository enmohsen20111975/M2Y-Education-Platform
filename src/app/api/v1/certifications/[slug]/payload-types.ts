import type { PillarBreakdownEntry } from "@/lib/quiz-helpers";
import type { LessonBlock } from "@/domains/certifications/content-schema";
import type { MultiCertManifest } from "@/domains/certifications/multi-cert-schema";
import type { StudyAidCounts, StudyAidsSlice } from "@/domains/certifications/multi-cert-content";

/**
 * API payload contracts for the server-gated multi-certification endpoints
 * (/api/v1/certifications/[slug]/**). Types only — builders live in the
 * sibling service files; UI client components import these contracts.
 */

export const CERTIFICATIONS_PRODUCT_SLUG = "CERTIFICATIONS" as const;

export interface MultiCertAccessView {
  hasAccess: boolean;
  reason: string;
  expiresAt: string | null;
}

export interface MultiCertCertificationView {
  slug: string;
  code: string;
  titleAr: string;
  titleEn: string;
  issuingBodyAr: string;
  badgeColor: string;
  track: "reliability" | "management";
  legacyRoute: string | null;
  summaryAr: string;
  targetAudienceAr: string;
  examInfo: { questionsCount: number | null; durationMin: number | null; formatAr: string };
  pricing: { displayPriceAr: string; displayPriceEn: string; productSlug: "CERTIFICATIONS" };
}

export interface MultiCertModuleOutline {
  index: number;
  slug: string;
  titleAr: string;
  titleEn: string;
  weightPercent: number | null;
  summaryAr: string;
  lessons: Array<{
    slug: string;
    titleAr: string;
    titleEn: string;
    estimatedMinutes: number;
    summaryAr: string;
    isFree: boolean;
  }>;
}

export interface MultiCertOverviewPayload {
  certification: MultiCertCertificationView;
  status: "ready" | "coming-soon" | "legacy";
  isAuthenticated: boolean;
  access: MultiCertAccessView;
  manifest: MultiCertManifest | null;
  modules: MultiCertModuleOutline[] | null;
  counts:
    | (StudyAidCounts & {
        lessons: number;
        questions: number;
        totalMinutes: number;
        /** Documented free-preview exam subset served to guests. */
        examPreviewQuestions: number;
      })
    | null;
}

export interface MultiCertLessonDetailPayload {
  certification: { slug: string; code: string; titleAr: string; badgeColor: string };
  lesson: {
    slug: string;
    titleAr: string;
    titleEn: string;
    estimatedMinutes: number;
    summaryAr: string;
    isFree: boolean;
    moduleSlug: string;
    moduleTitleAr: string;
    moduleTitleEn: string;
  };
  blocks: LessonBlock[];
  navigation: {
    prev: { slug: string; titleAr: string } | null;
    next: { slug: string; titleAr: string } | null;
  };
  access: MultiCertAccessView;
}

export interface MultiCertExamGetPayload {
  certification: { slug: string; code: string; titleAr: string; badgeColor: string };
  exam: {
    officialQuestionsCount: number;
    bankQuestionsCount: number;
    servedQuestionsCount: number;
    durationMin: number;
    passScore: number;
    formatAr: string;
  };
  mode: "preview" | "full";
  access: MultiCertAccessView;
  questions: Array<{
    id: string;
    textAr: string;
    options: string[];
    moduleLabel: string;
    difficulty: string;
  }>;
}

export interface MultiCertExamSubmitPayload {
  attempt: { score: number; total: number; percentage: number; passed: boolean };
  passScore: number;
  breakdown: PillarBreakdownEntry[];
  pillarLabels: Record<number, string>;
  review: Array<{
    questionId: string;
    textAr: string;
    options: string[];
    chosenIndex: number | null;
    correctIndex: number;
    isCorrect: boolean;
    explanationAr: string;
    reference: string;
    moduleLabel: string;
  }>;
}

export interface MultiCertStudyAidsPayload {
  certification: { slug: string; code: string; titleAr: string; badgeColor: string };
  mode: "preview" | "full";
  access: MultiCertAccessView;
  flashcards: StudyAidsSlice["flashcards"];
  formulas: StudyAidsSlice["formulas"];
  caseStudies: StudyAidsSlice["caseStudies"];
  cheatsheets: StudyAidsSlice["cheatsheets"];
  counts: { full: StudyAidCounts; preview: StudyAidCounts };
}
