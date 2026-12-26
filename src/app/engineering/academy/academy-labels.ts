
/**
 * Bilingual chrome labels for the engineering academy (S1-OPERA wave). The
 * global locale copy files are owned by the shell module, so the academy owns
 * its own label dictionary here — one canonical map, consumed by every client
 * view under /engineering/academy/** via useLocale(). Data content itself
 * stays in the content JSON packs (titleAr/titleEn, Arabic guide layer).
 */

export type AcademyUiLocale = "ar" | "en";

export interface DisciplineLabels {
  electrical: string;
  mechanical: string;
  civil: string;
  chemical: string;
  general: string;
}

export interface AcademyChromeLabels {
  hubBadge: string;
  hubTitle: string;
  hubSubtitle: string;
  coursesBadge: string;
  lessonsBadge: string;
  questionsBadge: string;
  searchPlaceholder: string;
  searchAria: string;
  clearSearch: string;
  filterAria: string;
  filterAll: string;
  noResults: string;
  openCourse: string;
  hoursSuffix: string;
  sourcesSuffix: string;
  guideBadge: string;
  toolsBadge: string;
  disciplines: DisciplineLabels;
  backToCourses: string;
  lessonsGroupAria: string;
  sourcesTitle: string;
  quizTitle: string;
  quizSubmit: string;
  quizRetry: string;
  whyCorrect: string;
  scoreLabel: string;
  nextLesson: string;
  guideSectionTitle: string;
  guideOverviewTitle: string;
  guideObjectivesTitle: string;
  guideConceptsTitle: string;
  guideEquationsTitle: string;
  guideNotesTitle: string;
  guideVariablesSymbol: string;
  guideVariablesMeaning: string;
  noteApplication: string;
  notePitfall: string;
  crosslinksTitle: string;
  crosslinksTitleEn: string;
  crosslinksSubtitle: string;
  crosslinksBadge: string;
}

export const ACADEMY_LABELS: Readonly<Record<AcademyUiLocale, AcademyChromeLabels>> = {
  ar: {
    hubBadge: "أكاديمية الأسس الهندسية",
    hubTitle: "أكاديمية الأسس الهندسية — 22 مقررًا جامعيًا",
    hubSubtitle:
      "22 مقررًا كاملًا من مراجع جامعية موثقة، مع طبقة شرح عربي معمّقة لكل مقرر (أهداف، مفاهيم، معادلات KaTeX، ملاحظات صناعية) وربط مباشر بأدوات المنصة الحيّة — ابحث بالعربية أو الإنجليزية وصفّ حسب التخصص.",
    coursesBadge: "مقررات",
    lessonsBadge: "دروس",
    questionsBadge: "سؤال تقييمي",
    searchPlaceholder: "ابحث في المقررات والدروس: برنولي، PID، تروس، Phase Diagrams…",
    searchAria: "بحث في مقررات الأكاديمية والدروس",
    clearSearch: "مسح البحث",
    filterAria: "تصفية حسب التخصص",
    filterAll: "الكل",
    noResults: "لا توجد مقررات مطابقة لبحثك — جرّب كلمة أخرى مثل «تحكم» أو «تربة» أو «Fatigue».",
    openCourse: "افتح المقرر",
    hoursSuffix: "ساعات تقريبًا",
    sourcesSuffix: "مراجع أكاديمية",
    guideBadge: "شرح عربي معمّق",
    toolsBadge: "أداة منصة مرتبطة",
    disciplines: {
      electrical: "كهرباء وتحكم",
      mechanical: "ميكانيكا وحرارة",
      civil: "مدني وإنشاءات",
      chemical: "كيمياء ومواد",
      general: "أساسيات",
    },
    backToCourses: "كل المقررات",
    lessonsGroupAria: "دروس المقرر",
    sourcesTitle: "المراجع الأكاديمية",
    quizTitle: "الاختبار القصير",
    quizSubmit: "قدّم الاختبار",
    quizRetry: "إعادة المحاولة",
    whyCorrect: "لماذا الإجابة صحيحة:",
    scoreLabel: "النتيجة:",
    nextLesson: "الدرس التالي:",
    guideSectionTitle: "الدليل العربي المعمّق للمقرر",
    guideOverviewTitle: "نظرة علمية عميقة",
    guideObjectivesTitle: "أهداف التعلم",
    guideConceptsTitle: "المفاهيم الأساسية والحدس الهندسي",
    guideEquationsTitle: "المعادلات الحاكمة وتعريفات المتغيرات",
    guideNotesTitle: "ملاحظات تطبيق صناعي وأخطاء امتحانية",
    guideVariablesSymbol: "الرمز",
    guideVariablesMeaning: "المعنى الهندسي",
    noteApplication: "تطبيق صناعي",
    notePitfall: "خطأ امتحاني/تصميمي",
    crosslinksTitle: "تطبيق عملي مباشر على أدوات المنصة",
    crosslinksTitleEn: "Practice With Live Tools",
    crosslinksSubtitle: "افتح الأداة الحية المرتبطة بهذا المقرر وطبّق ما تعلمته على مسألة حقيقية الآن:",
    crosslinksBadge: "أدوات حيّة",
  },
  en: {
    hubBadge: "Engineering Foundation Academy",
    hubTitle: "Engineering Foundation Academy — 22 University Courses",
    hubSubtitle:
      "22 complete courses from documented university references, each with a deep Arabic pedagogical layer (objectives, concepts, KaTeX equations, industrial notes) and direct links to the live platform tools — search in Arabic or English and filter by discipline.",
    coursesBadge: "courses",
    lessonsBadge: "lessons",
    questionsBadge: "quiz questions",
    searchPlaceholder: "Search courses & lessons: Bernoulli, PID, gears, Phase Diagrams…",
    searchAria: "Search academy courses and lessons",
    clearSearch: "Clear search",
    filterAria: "Filter by discipline",
    filterAll: "All",
    noResults: "No matching courses — try another keyword like “control”, “soil” or “Fatigue”.",
    openCourse: "Open course",
    hoursSuffix: "hours approx.",
    sourcesSuffix: "academic references",
    guideBadge: "Deep Arabic guide",
    toolsBadge: "linked platform tools",
    disciplines: {
      electrical: "Electrical & Control",
      mechanical: "Mechanical & Thermal",
      civil: "Civil & Structures",
      chemical: "Chemistry & Materials",
      general: "Fundamentals",
    },
    backToCourses: "All courses",
    lessonsGroupAria: "Course lessons",
    sourcesTitle: "Academic References",
    quizTitle: "Quick Quiz",
    quizSubmit: "Submit quiz",
    quizRetry: "Retry",
    whyCorrect: "Why this answer is correct:",
    scoreLabel: "Score:",
    nextLesson: "Next lesson:",
    guideSectionTitle: "Deep Arabic Study Guide",
    guideOverviewTitle: "Deep scientific overview",
    guideObjectivesTitle: "Learning objectives",
    guideConceptsTitle: "Core concepts & engineering intuition",
    guideEquationsTitle: "Governing equations & variable definitions",
    guideNotesTitle: "Industrial applications & exam/design pitfalls",
    guideVariablesSymbol: "Symbol",
    guideVariablesMeaning: "Engineering meaning",
    noteApplication: "Industrial application",
    notePitfall: "Exam / design pitfall",
    crosslinksTitle: "تطبيق عملي مباشر على أدوات المنصة",
    crosslinksTitleEn: "Practice With Live Tools",
    crosslinksSubtitle: "Open the live tool linked to this course and practice on a real problem now:",
    crosslinksBadge: "live tools",
  },
};

/** Resolves the chrome labels for the active locale (falls back to Arabic). */
export function academyLabels(locale: string): AcademyChromeLabels {
  return ACADEMY_LABELS[locale === "en" ? "en" : "ar"];
}
