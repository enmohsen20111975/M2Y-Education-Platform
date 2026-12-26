/**
 * Bilingual chrome labels for the mock-exams center (`/school/exams`).
 * Curriculum question content stays Arabic (S1-FOX parity rule); this
 * dictionary owns the AR/EN chrome only.
 */

export interface ExamsChromeLabels {
  badge: string;
  title: string;
  subtitle: string;
  breadcrumbSchool: string;
  modeTitle: string;
  modeFullMock: string;
  modeFullMockDesc: string;
  modeQuickDrill: string;
  modeQuickDrillDesc: string;
  modeUnitFocus: string;
  modeUnitFocusDesc: string;
  gradeTitle: string;
  grade10: string;
  grade11: string;
  grade12: string;
  subjectTitle: string;
  subjectMath: string;
  subjectPhysics: string;
  unitTitle: string;
  unitSelectAria: string;
  startExam: string;
  poolBadge: string;
  questionsBadge: string;
  minutesBadge: string;
  timerAria: string;
  questionOf: string;
  navigatorAria: string;
  answered: string;
  flagged: string;
  unanswered: string;
  flagToggle: string;
  prevQuestion: string;
  nextQuestion: string;
  submitExam: string;
  confirmSubmit: string;
  timeUpTitle: string;
  timeUpBody: string;
  resultsTitle: string;
  scoreLabel: string;
  passedBadge: string;
  failedBadge: string;
  answeredLabel: string;
  correctLabel: string;
  weakTopicsTitle: string;
  weakTopicsHint: string;
  unitAccuracy: string;
  solutionsTitle: string;
  yourAnswer: string;
  correctAnswer: string;
  unansweredAnswer: string;
  stepsLabel: string;
  trapLabel: string;
  printReport: string;
  backToConfig: string;
  retryExam: string;
  examOf: string;
  flagBadge: string;
}

export const EXAMS_LABELS: Readonly<Record<"ar" | "en", ExamsChromeLabels>> = {
  ar: {
    badge: "مركز الامتحانات التجريبية",
    title: "امتحانات محاكية مؤقتة — ثانوية عامة وأولى وثانية ثانوي",
    subtitle:
      "محرك امتحانات حتمي يجمع أسئلة حقيقية مصححة من مناهج أولى وثانية وثالثة ثانوي (رياضيات وفيزياء): امتحان كامل 20 سؤالاً في 30 دقيقة، أو تدريب سريع 10 أسئلة في 10 دقائق، أو تركيز على وحدة واحدة — مع عداد زمن حقيقي وخريطة تنقل وتصحيح فوري وتحليل نقاط الضعف بالوحدات ومراجعة حلول خطوة بخطوة وتقرير قابل للطباعة.",
    breadcrumbSchool: "الثانوية العامة",
    modeTitle: "اختر نمط الامتحان",
    modeFullMock: "امتحان كامل",
    modeFullMockDesc: "20 سؤالاً — 30 دقيقة",
    modeQuickDrill: "تدريب سريع",
    modeQuickDrillDesc: "10 أسئلة — 10 دقائق",
    modeUnitFocus: "تركيز وحدة",
    modeUnitFocusDesc: "حتى 12 سؤالاً — 12 دقيقة",
    gradeTitle: "اختر الصف",
    grade10: "أولى ثانوي",
    grade11: "ثانية ثانوي",
    grade12: "ثالثة ثانوي",
    subjectTitle: "اختر المادة",
    subjectMath: "الرياضيات",
    subjectPhysics: "الفيزياء",
    unitTitle: "اختر الوحدة",
    unitSelectAria: "قائمة اختيار الوحدة",
    startExam: "ابدأ الامتحان",
    poolBadge: "سؤالاً متاحاً",
    questionsBadge: "سؤالاً",
    minutesBadge: "دقيقة",
    timerAria: "الوقت المتبقي",
    questionOf: "سؤال",
    navigatorAria: "خريطة تنقل الأسئلة",
    answered: "مجاب",
    flagged: "مُعلَّم للمراجعة",
    unanswered: "غير مجاب",
    flagToggle: "تعليم للمراجعة",
    prevQuestion: "السابق",
    nextQuestion: "التالي",
    submitExam: "تسليم الامتحان",
    confirmSubmit: "هل أنت متأكد من التسليم؟ سيتم تصحيح الإجابات الحالية فوراً.",
    timeUpTitle: "انتهى الوقت",
    timeUpBody: "تم تسليم ورقتك تلقائياً بالإجابات الحالية.",
    resultsTitle: "نتيجة الامتحان",
    scoreLabel: "النسبة",
    passedBadge: "ناجح",
    failedBadge: "يحتاج مراجعة",
    answeredLabel: "المجاب",
    correctLabel: "الصحيح",
    weakTopicsTitle: "تحليل نقاط الضعف بالوحدات",
    weakTopicsHint: "الأضعف أولاً — ابدأ مراجعتك من أعلى القائمة.",
    unitAccuracy: "الدقة",
    solutionsTitle: "مراجعة الحلول خطوة بخطوة",
    yourAnswer: "إجابتك",
    correctAnswer: "الإجابة الصحيحة",
    unansweredAnswer: "لم تُجب",
    stepsLabel: "خطوات الحل",
    trapLabel: "فخ امتحاني",
    printReport: "طباعة التقرير",
    backToConfig: "إعدادات جديدة",
    retryExam: "امتحان آخر",
    examOf: "من",
    flagBadge: "مُعلَّم",
  },
  en: {
    badge: "Mock Exams Center",
    title: "Timed Mock Exams — Grades 10, 11 & Thanaweya Amma",
    subtitle:
      "A deterministic exam engine drawing real graded questions from the Grade 10/11 packs and the Grade-12 curriculum (Math & Physics): a 20-question full mock in 30 minutes, a 10-question quick drill in 10 minutes, or single-unit focus — with a real countdown, question navigator, instant grading, per-unit weak-topic analytics, step-by-step solution review and a printable report.",
    breadcrumbSchool: "School",
    modeTitle: "Choose exam mode",
    modeFullMock: "Full mock",
    modeFullMockDesc: "20 questions — 30 min",
    modeQuickDrill: "Quick drill",
    modeQuickDrillDesc: "10 questions — 10 min",
    modeUnitFocus: "Unit focus",
    modeUnitFocusDesc: "Up to 12 — 12 min",
    gradeTitle: "Choose grade",
    grade10: "Grade 10",
    grade11: "Grade 11",
    grade12: "Grade 12 (Thanaweya)",
    subjectTitle: "Choose subject",
    subjectMath: "Mathematics",
    subjectPhysics: "Physics",
    unitTitle: "Choose unit",
    unitSelectAria: "Unit select",
    startExam: "Start exam",
    poolBadge: "questions available",
    questionsBadge: "questions",
    minutesBadge: "min",
    timerAria: "Time remaining",
    questionOf: "Question",
    navigatorAria: "Question navigator",
    answered: "Answered",
    flagged: "Flagged",
    unanswered: "Unanswered",
    flagToggle: "Flag for review",
    prevQuestion: "Previous",
    nextQuestion: "Next",
    submitExam: "Submit exam",
    confirmSubmit: "Submit now? Your current answers will be graded immediately.",
    timeUpTitle: "Time is up",
    timeUpBody: "Your paper was submitted automatically with the current answers.",
    resultsTitle: "Exam result",
    scoreLabel: "Score",
    passedBadge: "Passed",
    failedBadge: "Needs review",
    answeredLabel: "Answered",
    correctLabel: "Correct",
    weakTopicsTitle: "Weak-topic breakdown by unit",
    weakTopicsHint: "Weakest first — start your review from the top.",
    unitAccuracy: "Accuracy",
    solutionsTitle: "Step-by-step solution review",
    yourAnswer: "Your answer",
    correctAnswer: "Correct answer",
    unansweredAnswer: "Not answered",
    stepsLabel: "Solution steps",
    trapLabel: "Exam trap",
    printReport: "Print report",
    backToConfig: "New setup",
    retryExam: "Another exam",
    examOf: "of",
    flagBadge: "Flagged",
  },
};
