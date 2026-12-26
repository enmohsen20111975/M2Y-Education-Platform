"use client";

import * as React from "react";
import { useLocale } from "@/components/shared/shell/locale-provider";
import type { Locale } from "@/lib/i18n";

/**
 * Question-bank bilingual UI chrome (Wave S4-CHROME). Structural AR/EN
 * parity: every entry is `{ ar, en }` so a missing translation is a compile
 * error. Exam content from the bank stays Arabic (Egyptian exam language);
 * all chrome flips seamlessly via `useLocale()`.
 */

export const QUESTION_BANK_TEXT = {
  pageTitle: { ar: "بنك الأسئلة وتشخيص نقاط الضعف", en: "Question Bank & Weakness Diagnostics" },
  pageSubtitle: {
    ar: "جناح التدريب والامتحانات للثانوية العامة المصرية: تدريب موجّه على أي وحدة أو درس بتصحيح فوري وشرح خطوة بخطوة لكل إجابة، واختبار تشخيصي موقّت يمزج أسئلة كل الوحدات ثم يحدد نقاط ضعفك بدقة ويربطك مباشرة بدرسها وبطاقة تلخيصها ومسار التأسيس.",
    en: "The practice & exams wing for Egyptian Thanaweya Amma: targeted practice on any unit or lesson with instant feedback and step-by-step explanations, plus a timed diagnostic exam mixing every unit, then pinpointing your weaknesses with direct links to the exact lesson, its cheat sheet and the Foundations bootcamp.",
  },
  badgeGradeLabel: { ar: "الثانوية العامة المصرية", en: "Egyptian Thanaweya Amma" },
  badgeBank: { ar: "بنك أسئلة مصحح فورياً", en: "Instantly-graded question bank" },
  badgeDiagnostic: { ar: "تشخيص دقيق لنقاط الضعف", en: "Pinpoint weakness diagnostics" },
  questionsBadge: { ar: "سؤال مصحح", en: "graded questions" },
  unitsBadge: { ar: "وحدة", en: "units" },
  lessonsBadge: { ar: "درساً", en: "lessons" },
  trickBadge: { ar: "تحذير فخ امتحاني", en: "exam-trap warnings" },
  modePractice: { ar: "تدريب موجّه", en: "Targeted Practice" },
  modeDiagnostic: { ar: "اختبار تشخيصي بوقت", en: "Timed Diagnostic" },
  modesAria: { ar: "أوضاع بنك الأسئلة", en: "Question-bank modes" },
  filtersTitle: { ar: "تصفية بنك الأسئلة", en: "Filter the bank" },
  subjectLabel: { ar: "المادة", en: "Subject" },
  allSubjects: { ar: "كل المواد", en: "All subjects" },
  unitLabel: { ar: "الوحدة", en: "Unit" },
  allUnits: { ar: "كل الوحدات", en: "All units" },
  lessonLabel: { ar: "الدرس", en: "Lesson" },
  allLessons: { ar: "كل الدروس", en: "All lessons" },
  searchLabel: { ar: "بحث في الأسئلة", en: "Search questions" },
  searchPlaceholder: { ar: "كلمة مفتاحية مثل: باسكال، مقاومة، حث", en: "Keyword e.g. Pascal, resistance, induction" },
  resultsCount: { ar: "سؤالاً مطابقاً", en: "matching questions" },
  emptyResultsTitle: { ar: "لا توجد أسئلة مطابقة", en: "No matching questions" },
  emptyResultsHint: { ar: "وسّع التصفية أو جرّب كلمة مفتاحية أخرى.", en: "Widen the filters or try another keyword." },
  prefilteredNotice: { ar: "وصلت من درس محدد — التدريب معشّط على وحدته مباشرة.", en: "You arrived from a lesson — practice is pre-filtered on its unit." },
  clearPrefilter: { ar: "إلغاء التصفية", en: "Clear pre-filter" },
  questionCounter: { ar: "سؤال", en: "Question" },
  questionOf: { ar: "من", en: "of" },
  unitTag: { ar: "الوحدة", en: "Unit" },
  lessonTag: { ar: "الدرس", en: "Lesson" },
  openLesson: { ar: "افتح درس الشرح", en: "Open the lesson" },
  nextQuestion: { ar: "السؤال التالي", en: "Next question" },
  prevQuestion: { ar: "السؤال السابق", en: "Previous question" },
  correctLabel: { ar: "إجابة صحيحة!", en: "Correct!" },
  wrongLabel: { ar: "إجابة غير صحيحة", en: "Incorrect answer" },
  correctAnswerIs: { ar: "الإجابة الصحيحة:", en: "The correct answer:" },
  explanationTitle: { ar: "شرح الحل خطوة بخطوة", en: "Step-by-step solution" },
  trickWarningTitle: { ar: "مطب امتحان — انتبه!", en: "Exam trap — watch out!" },
  trickBadgeLabel: { ar: "سؤال بفخ امتحاني", en: "Exam-trap question" },
  tryAgain: { ar: "جرّب إجابة أخرى", en: "Try another answer" },
  diagnosticIntro: {
    ar: "اختبار تشخيصي محاكي للامتحان الحقيقي: مزيج متوازن من أسئلة كل الوحدات، مؤقّت تنازلي، ولوحة أسئلة حية. عند التسليم تحصل على تقرير دقيق يقيس نسبة نجاحك في كل وحدة وكل درس ويصنفها (قوي / يحتاج مراجعة / نقطة ضعف) مع خطة علاجية بروابط مباشرة.",
    en: "A real-exam-style diagnostic: a balanced mix across every unit, a countdown timer and a live question palette. On submit you get a precise report grading every unit and lesson (Strong / Needs Review / Weakness Hotspot) with a remedial plan of direct links.",
  },
  durationLabel: { ar: "زمن الاختبار", en: "Test duration" },
  minutes15: { ar: "١٥ دقيقة (١٢ سؤالاً)", en: "15 minutes (12 questions)" },
  minutes30: { ar: "٣٠ دقيقة (٢٤ سؤالاً)", en: "30 minutes (24 questions)" },
  minutes45: { ar: "٤٥ دقيقة (٣٦ سؤالاً)", en: "45 minutes (36 questions)" },
  startDiagnostic: { ar: "ابدأ الاختبار التشخيصي", en: "Start the diagnostic test" },
  submitDiagnostic: { ar: "سلّم الاختبار وشاهد التشخيص", en: "Submit & see the diagnostic" },
  confirmSubmit: { ar: "أجبت عن {answered} من {total}. سلّم الآن؟", en: "You answered {answered} of {total}. Submit now?" },
  timeLeft: { ar: "الوقت المتبقي", en: "Time left" },
  timeExpired: { ar: "انتهى الوقت — تم التسليم تلقائياً", en: "Time expired — auto-submitted" },
  paletteAria: { ar: "لوحة الأسئلة", en: "Question palette" },
  paletteAnswered: { ar: "مُجاب", en: "answered" },
  paletteCurrent: { ar: "السؤال الحالي", en: "current question" },
  reportTitle: { ar: "تقرير التشخيص الدقيق", en: "Pinpoint diagnostic report" },
  reportScore: { ar: "درجتك الإجمالية", en: "Overall score" },
  reportAnswered: { ar: "أجبت عن", en: "You answered" },
  reportCorrect: { ar: "صحيح", en: "correct" },
  reportUnansweredNote: { ar: "الأسئلة بدون إجابة تُحسب خطأ كما في الامتحان الحقيقي.", en: "Unanswered questions count as incorrect, like a real exam." },
  unitsBreakdown: { ar: "دقة كل وحدة", en: "Accuracy per unit" },
  lessonsBreakdown: { ar: "الدروس الأضعف داخل الوحدة", en: "Weakest lessons in this unit" },
  remedialTitle: { ar: "خطة العلاج الفوري", en: "Immediate remedial action plan" },
  remedialHint: {
    ar: "كل نقطة ضعف مرتبطة مباشرة بدرسها وبطاقة التلخيص ومسار التأسيس — ابدأ بالأضعف.",
    en: "Every weakness links straight to its lesson, cheat sheet and Foundations track — start from the weakest.",
  },
  remedialLesson: { ar: "درس الوحدة (شرح وأمثلة محلولة)", en: "Unit lesson (explanation & worked examples)" },
  remedialCheat: { ar: "بطاقة التلخيص البصرية", en: "Visual cheat sheet" },
  remedialFoundations: { ar: "مسار التأسيس التراكمي", en: "Foundations bootcamp" },
  remedialPractice: { ar: "تدريب موجّه على هذه الوحدة", en: "Targeted practice on this unit" },
  remedialWeakestLesson: { ar: "أضعف درس:", en: "Weakest lesson:" },
  noWeaknessTitle: { ar: "لا توجد نقاط ضعف — أداء قوي في كل الوحدات!", en: "No weaknesses — strong performance across every unit!" },
  noWeaknessHint: { ar: "انتقل إلى الامتحانات الشاملة الموقّتة لمواصلة رفع مستواك.", en: "Head to the full timed mock exams to keep raising your level." },
  remedialExams: { ar: "الامتحانات الشاملة الموقّتة", en: "Full timed mock exams" },
  retakeDiagnostic: { ar: "اختبار تشخيصي جديد", en: "New diagnostic test" },
  strongLabel: { ar: "قوي", en: "Strong" },
  accuracyWord: { ar: "الدقة", en: "Accuracy" },
  answeredWord: { ar: "مُجاب", en: "answered" },
} satisfies Record<string, { ar: string; en: string }>;

export type QuestionBankTextKey = keyof typeof QUESTION_BANK_TEXT;

/** Pure lookup — usable from non-hook modules (tests, helpers). */
export function questionBankText(locale: Locale): (key: QuestionBankTextKey) => string {
  return (key) => QUESTION_BANK_TEXT[key][locale];
}

/** Client hook: locale-aware translator + direction for the question bank. */
export function useQuestionBankLocale() {
  const { locale, dir } = useLocale();
  const t = React.useMemo(() => questionBankText(locale), [locale]);
  return React.useMemo(() => ({ t, locale, dir }), [t, locale, dir]);
}
