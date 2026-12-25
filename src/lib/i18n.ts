export type Locale = "ar" | "en";

import { COPY_AR } from "./i18n-copy-ar";
import { COPY_EN } from "./i18n-copy-en";

/**
 * Canonical i18n module (Constitution §5.6: all user-facing text flows through
 * i18n; §5.2: split by responsibility — translation bodies live in
 * ./i18n-copy-ar.ts and ./i18n-copy-en.ts, full ar/en key parity is tested in
 * tests/ui/i18n.test.ts).
 */

export const LOCALES: readonly Locale[] = ["ar", "en"];
export const DEFAULT_LOCALE: Locale = "ar";

export function resolveLocale(value: string | null | undefined): Locale {
  return value === "en" ? "en" : "ar";
}

export function oppositeLocale(locale: Locale): Locale {
  return locale === "ar" ? "en" : "ar";
}

/** Reading direction per locale — drives <html dir> toggling. */
export function dirFor(locale: Locale): "rtl" | "ltr" {
  return locale === "ar" ? "rtl" : "ltr";
}

export function localeLabel(locale: Locale): string {
  return locale === "ar" ? "العربية" : "English";
}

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
    freeTools: string;
    dashboard: string;
    admin: string;
    login: string;
    logout: string;
    register: string;
  };
  actions: {
    explore: string;
    getStarted: string;
    submit: string;
    cancel: string;
    retry: string;
    back: string;
    next: string;
    previous: string;
  };
  common: {
    loading: string;
    empty: string;
    error: string;
    forbidden: string;
    forbiddenHint: string;
    networkError: string;
    requiredLogin: string;
    language: string;
    currency: string;
    minutes: string;
    questions: string;
    question: string;
    passScore: string;
    yes: string;
    no: string;
    close: string;
    confirm: string;
  };
  auth: {
    loginTitle: string;
    registerTitle: string;
    loginSubtitle: string;
    registerSubtitle: string;
    email: string;
    password: string;
    name: string;
    namePlaceholder: string;
    loginCta: string;
    registerCta: string;
    switchToRegister: string;
    switchToLogin: string;
    invalidCredentials: string;
    emailTaken: string;
    accountDisabled: string;
    invalidInput: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    courses: string;
    progress: string;
    completedLessons: string;
    totalLessons: string;
    attempts: string;
    payments: string;
    access: string;
    accessGranted: string;
    accessLocked: string;
    noCourses: string;
    noAttempts: string;
    noPayments: string;
    exam: string;
    score: string;
    passed: string;
    failed: string;
    date: string;
    status: string;
    amount: string;
    course: string;
    openCourse: string;
  };
  cmrp: {
    badge: string;
    title: string;
    titleEn: string;
    subtitle: string;
    pricingTitle: string;
    requestAccess: string;
    accessPending: string;
    accessActive: string;
    startLearning: string;
    curriculum: string;
    pillars: string;
    pillarLabel: string;
    lesson: string;
    lessons: string;
    freePreview: string;
    locked: string;
    unlockCta: string;
    paymentMethodsTitle: string;
    method: string;
    reference: string;
    referencePlaceholder: string;
    submitRequest: string;
    requestSent: string;
    requestSentHint: string;
    examTitle: string;
    examCta: string;
    examSubtitle: string;
    startExam: string;
    submitExam: string;
    timeRemaining: string;
    answered: string;
    results: string;
    yourScore: string;
    pillarPerformance: string;
    correctAnswer: string;
    yourAnswer: string;
    noAnswer: string;
    explanation: string;
    reviewTitle: string;
    retakeExam: string;
    lessonCompleted: string;
    markComplete: string;
    readingTime: string;
    references: string;
    backToCourse: string;
    nextLesson: string;
    previousLesson: string;
    attemptsHistory: string;
    notPublished: string;
  };
  admin: {
    title: string;
    subtitle: string;
    pendingPayments: string;
    verifiedPayments: string;
    rejectedPayments: string;
    allPayments: string;
    auditLog: string;
    verify: string;
    reject: string;
    rejectReason: string;
    rejectReasonPlaceholder: string;
    user: string;
    action: string;
    entity: string;
    actor: string;
    noPayments: string;
    noAudit: string;
    verifySuccess: string;
    rejectSuccess: string;
    amount: string;
    createdAt: string;
    paymentStatus: string;
  };
  freeTools: {
    hubBadge: string;
    hubTitle: string;
    hubSubtitle: string;
    toolsHeading: string;
    openTool: string;
    backToHub: string;
    ctaTitle: string;
    ctaBody: string;
    ctaCmrp: string;
    ctaEngineering: string;
    analyzer: {
      title: string;
      subtitle: string;
      uploadLabel: string;
      uploadHint: string;
      pasteLabel: string;
      pastePlaceholder: string;
      loadSample: string;
      analyze: string;
      clear: string;
      invalidCsv: string;
      analyzed: string;
      previewTitle: string;
      statsTitle: string;
      correlationsTitle: string;
      correlationNone: string;
      rows: string;
      columns: string;
      delimiter: string;
      warnings: string;
      exportJson: string;
      numericOnly: string;
    };
    pdf: {
      title: string;
      subtitle: string;
      privacyNote: string;
      inspectTitle: string;
      inspectHint: string;
      inspectButton: string;
      pageCount: string;
      pageSize: string;
      pageWord: string;
      mergeTitle: string;
      mergeHint: string;
      mergeButton: string;
      mergeDone: string;
      splitTitle: string;
      splitHint: string;
      splitRangeLabel: string;
      splitRangePlaceholder: string;
      splitButton: string;
      splitDone: string;
      removeFile: string;
      clearFiles: string;
      pickSingle: string;
      pickMultiple: string;
      downloadMerged: string;
      downloadSplit: string;
    };
    diagram: {
      title: string;
      subtitle: string;
      canvasHint: string;
      presetLabel: string;
      presetElectrical: string;
      presetProcess: string;
      presetRca: string;
      addNode: string;
      renameSelected: string;
      deleteSelected: string;
      clearCanvas: string;
      connectHint: string;
      nodeLabelLabel: string;
      nodeKindLabel: string;
      renameTitle: string;
      save: string;
      exportJson: string;
      exportDone: string;
      importJson: string;
      importPlaceholder: string;
      importButton: string;
      invalidJson: string;
      selectedEmpty: string;
      nodesCount: string;
      edgesCount: string;
    };
  };
  footer: string;
}

export const COPY: Record<Locale, PlatformCopy> = {
  ar: COPY_AR,
  en: COPY_EN,
};

export function getCopy(locale: Locale = DEFAULT_LOCALE): PlatformCopy {
  return COPY[locale];
}
