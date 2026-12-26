import type { PlatformCopy } from "./i18n";

/**
 * Wave UX-2 additive extension: separated commercial portal labels (navbar
 * pillars, mobile drawer, rich footer, BiDi-safe user chrome). The canonical
 * `PlatformCopy` contract in ./i18n stays untouched — extended keys are added
 * alongside it so existing consumers keep typechecking unchanged.
 */
export interface PortalCopyExtension {
  portals: {
    primaryNav: string;
    menu: string;
    closeMenu: string;
    engineers: string;
    engineersTagline: string;
    school: string;
    schoolTagline: string;
    freeTools: string;
    freeToolsTagline: string;
    myDashboard: string;
    adminPanel: string;
    signedInAs: string;
    certifications: string;
    calculators: string;
    pipelines: string;
    equations: string;
    scientific: string;
    simulators: string;
    academy: string;
    curriculum: string;
    videos: string;
    labs: string;
    dataAnalyzer: string;
    pdfStudio: string;
    diagramStudio: string;
    reportBuilder: string;
    footerEngineers: string;
    footerSchool: string;
    footerFreeTools: string;
    footerAccount: string;
    footerAbout: string;
    footerTagline: string;
    footerNote: string;
    footerCmrp: string;
    footerMath: string;
    footerPhysics: string;
    footerFunctionLab: string;
    footerMotionLab: string;
  };
}

/** Platform copy including the UX-2 portal extension keys. */
export type ExtendedPlatformCopy = PlatformCopy & PortalCopyExtension;

/**
 * Widens `PlatformCopy` to `ExtendedPlatformCopy` at the type level. Safe:
 * both registered runtime copies (COPY_AR / COPY_EN) carry the extension keys.
 */
export function portalCopyOf(copy: PlatformCopy): ExtendedPlatformCopy {
  return copy as ExtendedPlatformCopy;
}

/** Arabic copy — canonical translation source (Constitution §5.6: i18n for all user-facing text). */
export const COPY_AR: ExtendedPlatformCopy = {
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
    freeTools: "أدوات مجانية",
    dashboard: "لوحة المتعلم",
    admin: "الإدارة",
    login: "تسجيل الدخول",
    logout: "تسجيل الخروج",
    register: "إنشاء حساب",
  },
  actions: {
    explore: "استكشف القسم",
    getStarted: "ابدأ الآن",
    submit: "إرسال",
    cancel: "إلغاء",
    retry: "إعادة المحاولة",
    back: "رجوع",
    next: "التالي",
    previous: "السابق",
  },
  common: {
    loading: "جارٍ التحميل...",
    empty: "لا توجد بيانات للعرض بعد",
    error: "حدث خطأ غير متوقع",
    forbidden: "غير مصرح بالوصول",
    forbiddenHint: "تحتاج إلى اشتراك مُوثّق للوصول إلى هذا المحتوى.",
    networkError: "تعذر الاتصال بالخادم",
    requiredLogin: "سجّل الدخول للمتابعة",
    language: "اللغة",
    currency: "ج.م",
    minutes: "دقيقة",
    questions: "سؤال",
    question: "سؤال",
    passScore: "درجة النجاح",
    yes: "نعم",
    no: "لا",
    close: "إغلاق",
    confirm: "تأكيد",
  },
  auth: {
    loginTitle: "تسجيل الدخول",
    registerTitle: "إنشاء حساب جديد",
    loginSubtitle: "حساب واحد يفتح لك كل أقسام المنصة.",
    registerSubtitle: "أنشئ حسابك الموحد للبدء في التعلم أو طلب الاشتراكات.",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    name: "الاسم (اختياري)",
    namePlaceholder: "اسمك كما تريد أن يظهر",
    loginCta: "دخول",
    registerCta: "إنشاء الحساب",
    switchToRegister: "ليس لديك حساب؟ أنشئ حساباً",
    switchToLogin: "لديك حساب بالفعل؟ سجّل الدخول",
    invalidCredentials: "البريد الإلكتروني أو كلمة المرور غير صحيحة",
    emailTaken: "هذا البريد الإلكتروني مسجل بالفعل",
    accountDisabled: "هذا الحساب معطل",
    invalidInput: "تحقق من البيانات المدخلة",
  },
  dashboard: {
    title: "لوحة المتعلم",
    subtitle: "مقرراتك وامتحاناتك واشتراكاتك في مكان واحد.",
    courses: "مقرراتي",
    progress: "التقدم",
    completedLessons: "دروس مكتملة",
    totalLessons: "إجمالي الدروس",
    attempts: "آخر الامتحانات",
    payments: "المدفوعات",
    access: "حالة الوصول للمنتجات",
    accessGranted: "مُتاح",
    accessLocked: "غير مُتاح",
    noCourses: "لم تُسجل في أي مقرر بعد",
    noAttempts: "لا توجد محاولات امتحانات بعد",
    noPayments: "لا توجد مدفوعات بعد",
    exam: "الامتحان",
    score: "النتيجة",
    passed: "ناجح",
    failed: "غير ناجح",
    date: "التاريخ",
    status: "الحالة",
    amount: "المبلغ",
    course: "المقرر",
    openCourse: "فتح المقرر",
  },
  cmrp: {
    badge: "المنتج التجاري الأول",
    title: "شهادة CMRP — التخطيط الاحترافي للامتحان",
    titleEn: "CMRP — Certified Maintenance & Reliability Professional",
    subtitle:
      "مسار متكامل يغطي محاور SMRP الخمسة بدروس منظمة وبنك أسئلة مصفى وامتحان تجريبي بتحليل أداء لكل محور، مع وصول مشروط بالتحقق اليدوي من الدفع.",
    pricingTitle: "تفاصيل الاشتراك",
    requestAccess: "طلب الاشتراك",
    accessPending: "طلبك قيد المراجعة (PENDING)",
    accessActive: "وصول مُفعّل",
    startLearning: "ابدأ التعلم",
    curriculum: "المنهج — محاور SMRP الخمسة",
    pillars: "المحاور",
    pillarLabel: "المحور",
    lesson: "درس",
    lessons: "دروس",
    freePreview: "معاينة مجانية",
    locked: "مغلق — يتطلب اشتراكاً",
    unlockCta: "افتح الوصول",
    paymentMethodsTitle: "طرق الدفع المتاحة",
    method: "طريقة الدفع",
    reference: "رقم مرجع التحويل",
    referencePlaceholder: "مثال: رقم عملية الإنستاباي أو المحفظة",
    submitRequest: "إرسال طلب الاشتراك",
    requestSent: "تم استلام طلبك بنجاح",
    requestSentHint:
      "طلبك الآن بحالة PENDING. سيراجع المشرف التحويل ويعتمده يدوياً، وبعدها يُفتح الوصول تلقائياً من لوحة المتعلم.",
    examTitle: "الامتحان التجريبي الشامل",
    examCta: "اذهب للامتحان",
    examSubtitle: "٣٠ سؤالاً تغطي المحاور الخمسة، بتصحيح فوري وتحليل لكل محور.",
    startExam: "بدء الامتحان",
    submitExam: "تسليم الامتحان",
    timeRemaining: "الوقت المتبقي",
    answered: "مُجاب",
    results: "النتيجة",
    yourScore: "نتيجتك",
    pillarPerformance: "الأداء حسب المحور",
    correctAnswer: "الإجابة الصحيحة",
    yourAnswer: "إجابتك",
    noAnswer: "لم تُجب",
    explanation: "التوضيح",
    reviewTitle: "مراجعة الأسئلة",
    retakeExam: "إعادة الامتحان",
    lessonCompleted: "أكملت هذا الدرس",
    markComplete: "تحديد الدرس كمكتمل",
    readingTime: "زمن القراءة",
    references: "المراجع",
    backToCourse: "رجوع إلى المقرر",
    nextLesson: "الدرس التالي",
    previousLesson: "الدرس السابق",
    attemptsHistory: "محاولاتك السابقة",
    notPublished: "غير منشور",
  },
  admin: {
    title: "لوحة الإدارة",
    subtitle: "مراجعة المدفوعات المعلقة وسجل العمليات — محمية بصلاحيات server-side.",
    pendingPayments: "المدفوعات المعلقة",
    verifiedPayments: "المدفوعات المعتمدة",
    rejectedPayments: "المدفوعات المرفوضة",
    allPayments: "كل المدفوعات",
    auditLog: "سجل العمليات",
    verify: "اعتماد",
    reject: "رفض",
    rejectReason: "سبب الرفض",
    rejectReasonPlaceholder: "اذكر سبب رفض التحويل (يُسجل في التدقيق)",
    user: "المستخدم",
    action: "الإجراء",
    entity: "الكيان",
    actor: "المُنفذ",
    noPayments: "لا توجد مدفوعات في هذه الحالة",
    noAudit: "سجل العمليات فارغ",
    verifySuccess: "تم الاعتماد وفتح الوصول",
    rejectSuccess: "تم رفض الدفعة",
    amount: "المبلغ",
    createdAt: "التاريخ",
    paymentStatus: "حالة الدفعة",
  },
  freeTools: {
    hubBadge: "مجاني 100% — يعمل داخل متصفحك",
    hubTitle: "الأدوات المجانية",
    hubSubtitle:
      "أدوات فورية لا تحتاج حساباً ولا رفع ملفات لأي سيرفر: محلل بيانات CSV، استوديو PDF، استوديو مخططات هندسية، ومنشئ تقارير BI — كلها خطوة أولى نحو الأدوات الاحترافية المدفوعة.",
    toolsHeading: "اختر أداة للبدء",
    openTool: "افتح الأداة",
    backToHub: "رجوع إلى الأدوات المجانية",
    ctaTitle: "جاهز للانتقال إلى المستوى الاحترافي؟",
    ctaBody:
      "الأدوات المجانية جزء من منظومة M2Y: شهادة CMRP لإدارة الصيانة والموثوقية، والأدوات الهندسية الاحترافية للحسابات والمحاكيات المتقدمة.",
    ctaCmrp: "استكشف شهادة CMRP",
    ctaEngineering: "الأدوات الهندسية الاحترافية",
    analyzer: {
      title: "محلل البيانات السريع (CSV)",
      subtitle: "ارفع ملف CSV أو الصق بياناتك واحصل على إحصاءات وصفية وفورية داخل المتصفح.",
      uploadLabel: "ارفع ملف CSV",
      uploadHint: "حتى 10,000 صف و100 عمود — يتم التحليل محلياً بالكامل.",
      pasteLabel: "أو الصق البيانات",
      pastePlaceholder: "name,age,city\nAhmed,30,Cairo\nSara,25,Aswan",
      loadSample: "جرّب بيانات تجريبية",
      analyze: "حلّل البيانات",
      clear: "تفريغ",
      invalidCsv: "تعذر تحليل الملف: تحقق من تنسيق CSV وحجم البيانات.",
      analyzed: "تم التحليل بنجاح",
      previewTitle: "معاينة البيانات",
      statsTitle: "الإحصاءات الوصفية للأعمدة الرقمية",
      correlationsTitle: "معاملات الارتباط (بيرسون)",
      correlationNone: "لا توجد أعمدة رقمية كافية لحساب ارتباطات.",
      rows: "الصفوف",
      columns: "الأعمدة",
      delimiter: "الفاصل",
      warnings: "تنبيهات التحليل",
      exportJson: "تصدير النتائج JSON",
      numericOnly: "عمود نصي — لا توجد إحصاءات رقمية",
    },
    pdf: {
      title: "استوديو PDF المجاني",
      subtitle: "فحص ودمج وتقسيم ملفات PDF داخل متصفحك — لا يُرفع أي ملف إلى أي سيرفر.",
      privacyNote: "خصوصية كاملة: المعالجة تجري في متصفحك فقط عبر مكتبة pdf-lib.",
      inspectTitle: "فحص ملف PDF",
      inspectHint: "اعرض عدد الصفحات ومقاس كل صفحة.",
      inspectButton: "فحص الملف",
      pageCount: "عدد الصفحات",
      pageSize: "المقاس (نقاط PDF)",
      pageWord: "صفحة",
      mergeTitle: "دمج ملفات PDF",
      mergeHint: "اختر ملفين أو أكثر — سيتم دمجها بترتيب الاختيار.",
      mergeButton: "دمج وتنزيل",
      mergeDone: "تم الدمج وتجهيز ملف التنزيل",
      splitTitle: "تقسيم / استخراج صفحات",
      splitHint: "استخرج نطاق صفحات إلى ملف مستقل دون تعديل الأصل.",
      splitRangeLabel: "نطاق الصفحات",
      splitRangePlaceholder: "مثال: 1-3,5",
      splitButton: "استخراج وتنزيل",
      splitDone: "تم الاستخراج وتجهيز ملف التنزيل",
      removeFile: "إزالة",
      clearFiles: "مسح الملفات",
      pickSingle: "اختر ملف PDF",
      pickMultiple: "اختر ملفات PDF",
      downloadMerged: "تنزيل الملف المدموج",
      downloadSplit: "تنزيل الملف المستخرج",
    },
    diagram: {
      title: "استوديو المخططات الهندسية",
      subtitle: "ارسم مخطط سير ومخططات هندسية تفاعلية وصدّرها JSON — مبني على React Flow.",
      canvasHint: "اسحب من مقبض العقدة لربطها بعقدة أخرى، وانقر نقراً مزدوجاً على العقدة لإعادة تسميتها.",
      presetLabel: "قوالب جاهزة",
      presetElectrical: "مخطط كهربائي أحادي الخط",
      presetProcess: "مسار سريان مضخة",
      presetRca: "شجرة تحليل أعطال RCA",
      addNode: "إضافة عقدة",
      renameSelected: "إعادة تسمية المحددة",
      deleteSelected: "حذف المحددة",
      clearCanvas: "رسم جديد فارغ",
      connectHint: "اسحب بين المقبض لإنشاء وصلة",
      nodeLabelLabel: "اسم العقدة",
      nodeKindLabel: "نوع العقدة",
      renameTitle: "تعديل العقدة",
      save: "حفظ",
      exportJson: "تصدير JSON",
      exportDone: "تم تصدير الرسم كملف JSON",
      importJson: "استيراد JSON",
      importPlaceholder: "الصق محتوى ملف JSON المصدّر هنا",
      importButton: "استيراد وعرض",
      invalidJson: "ملف الرسم غير صالح — تحقق من المحتوى.",
      selectedEmpty: "لم تحدد أي عقدة بعد",
      nodesCount: "العقد",
      edgesCount: "الوصلات",
    },
  },
  portals: {
    primaryNav: "التنقل الرئيسي",
    menu: "القائمة",
    closeMenu: "إغلاق القائمة",
    engineers: "بوابة المهندسين والشهادات",
    engineersTagline: "شهادات دولية وحاسبات ومعادلات ومحاكيات وأكاديمية بـ 22 مقرراً",
    school: "بوابة الثانوية العامة",
    schoolTagline: "رياضيات وفيزياء بأسلوب المدرس المحترف مع أكاديمية فيديو ومختبرات تفاعلية",
    freeTools: "الأدوات المجانية",
    freeToolsTagline: "أربع أدوات احترافية تعمل بالكامل داخل متصفحك — بدون تسجيل",
    myDashboard: "لوحتي",
    adminPanel: "لوحة الإدارة",
    signedInAs: "مسجّل باسم",
    certifications: "الشهادات الدولية (7 مسارات)",
    calculators: "الحاسبات الهندسية (20 أداة)",
    pipelines: "خطوط الحساب وجداول IEC/NEC",
    equations: "موسوعة المعادلات (298 معادلة)",
    scientific: "المنصة العلمية والكيمياء",
    simulators: "المحاكيات الصناعية التفاعلية",
    academy: "أكاديمية الأسس (22 مقرراً)",
    curriculum: "منهج الرياضيات والفيزياء",
    videos: "أكاديمية الفيديو (400+ فيديو)",
    labs: "المختبرات والمحاكاة التفاعلية",
    footerEngineers: "مسار المهندسين والشهادات الـ 7",
    footerSchool: "مسار الثانوية والمختبرات",
    footerFreeTools: "الأدوات المجانية",
    footerAccount: "الحساب والدعم",
    footerAbout: "عن المنهجية والخبراء",
    footerTagline: "بوابات واضحة للمهندسين وطلاب الثانوية والأدوات المجانية — علم موثق وأدوات حية وصفر بيانات وهمية.",
    footerNote: "كل المحتوى والأدوات تعمل وفق الدستور المعماري المعتمد، وحالات نقص البيانات تُعرض بصراحة كاملة.",
    footerCmrp: "شهادة CMRP",
    footerMath: "الرياضيات",
    footerPhysics: "الفيزياء",
    footerFunctionLab: "مختبر الدوال التفاعلي",
    footerMotionLab: "مختبر الحركة التفاعلي",
    dataAnalyzer: "محلل البيانات",
    pdfStudio: "استوديو PDF",
    diagramStudio: "استوديو المخططات",
    reportBuilder: "منشئ تقارير BI",
  },
  footer: "M2Y Education Platform — بنية معمارية موحدة وفق الدستور المعتمد",
};
