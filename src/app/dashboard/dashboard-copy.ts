/**
 * S3-DRAGON dashboard-local bilingual copy for the CertificatesCard
 * (Constitution §5.6: all user-facing text flows through i18n — this
 * module follows the W8-A Content Studio pattern because src/lib is
 * outside this wave's allowed scope). Identical ar/en shape selected by
 * the active locale from useLocale().
 */
export type DashboardLocale = "ar" | "en";

const ar = {
  cardTitle: "شهاداتي المكتسبة وسجل الامتحانات",
  cardDescription: "حمّل شهادة إتمام PDF رسمية لكل امتحان شهادة اجتزته بنجاح — جاهزة للسيرة الذاتية و LinkedIn.",
  passedCertificates: "الشهادات المكتسبة",
  totalAttempts: "إجمالي المحاولات",
  bestScore: "أفضل نتيجة",
  noCertificatesTitle: "لم تُصدر أي شهادة بعد",
  noCertificatesMessage: "اجتز امتحان إحدى الشهادات الدولية السبع بنجاح ثم عد هنا لتحميل شهادتك الرسمية فوراً.",
  exploreCertifications: "استكشف الشهادات الدولية",
  scoreLabel: "النتيجة",
  downloadCertificate: "تحميل الشهادة PDF",
  downloadAria: "تحميل الشهادة",
  issuanceNote:
    "تُصدر الشهادة الرسمية فقط للاشتراكات المكتملة بعد اجتياز الامتحان — يتم التحقق من الأهلية على الخادم عند كل تحميل، ويحمل ملف الـ PDF رقم تحقق فريداً ثابتاً لهذه المحاولة.",
  activeSubscriptions: "حالة اشتراكاتك النشطة",
  untilLabel: "حتى",
};

const en: typeof ar = {
  cardTitle: "My earned certificates & exam record",
  cardDescription: "Download an official PDF completion certificate for every certification exam you passed — ready for your CV and LinkedIn.",
  passedCertificates: "Earned certificates",
  totalAttempts: "Total attempts",
  bestScore: "Best score",
  noCertificatesTitle: "No certificate issued yet",
  noCertificatesMessage: "Pass one of the seven international certification exams, then come back here to download your official certificate instantly.",
  exploreCertifications: "Explore the international certifications",
  scoreLabel: "Score",
  downloadCertificate: "Download PDF certificate",
  downloadAria: "Download certificate",
  issuanceNote:
    "The official certificate is issued only for completed subscriptions after passing the exam — eligibility is re-verified server-side on every download, and the PDF file carries a unique, fixed verification number for this attempt.",
  activeSubscriptions: "Your active subscriptions",
  untilLabel: "until",
};

export const DASHBOARD_CARD_COPY: Record<DashboardLocale, typeof ar> = { ar, en };
