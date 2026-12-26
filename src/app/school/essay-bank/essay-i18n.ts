"use client";

import * as React from "react";
import { useLocale } from "@/components/shared/shell/locale-provider";
import type { Locale } from "@/lib/i18n";

/**
 * Essay-bank bilingual UI chrome (Wave S2-CHROME). Structural AR/EN parity:
 * every entry is `{ ar, en }` so a missing translation is a compile error.
 * Curriculum *content* from the packs stays Arabic (Egyptian exam language);
 * all chrome around it flips seamlessly via `useLocale()`.
 */

export const ESSAY_TEXT = {
  pageTitle: {
    ar: "بنك الأسئلة المقالية والمستويات العليا",
    en: "Essay & Higher-Order Problem Bank",
  },
  pageSubtitle: {
    ar: "ورشة حل تفاعلية للثانوية العامة المصرية: كل مسألة بجواب نموذجي مفصّل وتوزيع درجات مطابق للتصحيح الوزاري، وطريقة اختصار سريعة للنظام الجديد، وتحذير من الخطأ الشائع — وسجل تقييم ذاتي يحسب درجتك خطوة بخطوة.",
    en: "An interactive solution workbench for Egyptian Thanaweya Amma: every problem carries a model essay answer with Ministry-style mark allocation, a fast MCQ shortcut for the new exam system, a common-mistake warning, and a self-grading tracker that scores you step by step.",
  },
  badgeDualMethod: { ar: "طريقتا الحل: مقالي + اختصار MCQ", en: "Dual method: essay + MCQ shortcut" },
  badgeGradeLabel: { ar: "الثانوية العامة المصرية", en: "Egyptian Thanaweya Amma" },
  badgeSelfMark: { ar: "تقييم ذاتي بدرجات الوزارة", en: "Ministry-grade self-marking" },
  yearBadge: { ar: "إصدار المنهج", en: "Curriculum year" },
  filtersTitle: { ar: "تصفية بنك المسائل", en: "Filter the bank" },
  subjectLabel: { ar: "المادة", en: "Subject" },
  allSubjects: { ar: "كل المواد", en: "All subjects" },
  unitLabel: { ar: "الوحدة", en: "Unit" },
  allUnits: { ar: "كل الوحدات", en: "All units" },
  difficultyLabel: { ar: "مستوى الصعوبة", en: "Difficulty" },
  allDifficulties: { ar: "كل المستويات", en: "All levels" },
  searchLabel: { ar: "بحث في المسائل", en: "Search problems" },
  searchPlaceholder: { ar: "كلمة مفتاحية مثل: كيرشوف، مماس، عمر النصف", en: "Keyword e.g. Kirchhoff, tangent, half-life" },
  resultsCount: { ar: "مسألة مطابقة", en: "matching problems" },
  emptyResultsTitle: { ar: "لا توجد مسائل مطابقة", en: "No matching problems" },
  emptyResultsHint: { ar: "وسّع التصفية أو جرّب كلمة مفتاحية أخرى من الفصل نفسه.", en: "Widen the filters or try another keyword from the same chapter." },
  openWorkbench: { ar: "افتح ورشة الحل والتقييم الذاتي", en: "Open solution workbench" },
  closeWorkbench: { ar: "إغلاق ورشة الحل", en: "Close workbench" },
  statementLabel: { ar: "نص المسألة", en: "Problem statement" },
  rubricTitle: { ar: "الإجابة النموذجية المفصلة وتوزيع الدرجات", en: "Model essay answer & mark allocation" },
  rubricHint: { ar: "حاول الحل على ورقة أولاً، ثم اكشف الخطوة التالية وقارن.", en: "Attempt on paper first, then reveal the next step and compare." },
  revealNextStep: { ar: "إظهار الخطوة التالية", en: "Reveal next step" },
  revealFullEssay: { ar: "كشف الحل المقالي وتوزيع الدرجات", en: "Reveal full essay answer & marks" },
  revealShortcut: { ar: "طريقة الاختصار السريع للـ MCQ", en: "Fast MCQ shortcut" },
  revealMistake: { ar: "تحذير الخطأ الشائع", en: "Common mistake warning" },
  allStepsRevealed: { ar: "كل خطوات الحل مكشوفة الآن", en: "All rubric steps are revealed" },
  selfMarkTitle: { ar: "سجل التقييم الذاتي", en: "Self-grading tracker" },
  selfMarkHint: { ar: "علّم كل خطوة أنجزتها بنجاح تماماً كما يفعل المُصحِّح في ورقتك.", en: "Check each step you solved correctly, like an examiner would." },
  stepDoneLabel: { ar: "أنجزت هذه الخطوة صحيحة", en: "I solved this step correctly" },
  liveScoreTitle: { ar: "درجتك التقديرية", en: "Your simulated score" },
  scoreOf: { ar: "من", en: "out of" },
  resetSelfMark: { ar: "إعادة ضبط التقييم", en: "Reset self-marking" },
  answerLabel: { ar: "الإجابة النهائية النموذجية", en: "Model final answer" },
  shortcutLabel: { ar: "اختصار الـ MCQ تحت ضغط الامتحان", en: "MCQ shortcut under exam pressure" },
  shortcutHint: { ar: "كيف يتحقق الطالب الذكي من الجواب نفسه في أقل من 20 ثانية.", en: "How a smart student verifies the same answer in under 20 seconds." },
  mistakeLabel: { ar: "الخطأ الشائع في أوراق التصحيح", en: "The classic mistake seen in marking" },
  marksWord: { ar: "درجات السؤال", en: "total marks" },
  stepsWord: { ar: "خطوة تصحيح", en: "rubric steps" },
  keywordsLabel: { ar: "كلمات مفتاحية", en: "Keywords" },
  unitWord: { ar: "الوحدة", en: "Unit" },
  problemsWord: { ar: "مسألة", en: "problems" },
  standardUnitCount: { ar: "قياسي", en: "standard" },
  examLevelUnitCount: { ar: "امتحاني", en: "exam-level" },
  higherOrderUnitCount: { ar: "مستويات عليا", en: "higher-order" },
} as const;

export type EssayTextKey = keyof typeof ESSAY_TEXT;

/** Pure lookup — usable from non-hook modules (tests, pure helpers). */
export function essayText(locale: Locale): (key: EssayTextKey) => string {
  return (key) => ESSAY_TEXT[key][locale];
}

/** Client hook: locale-aware translator + direction for the essay-bank UI. */
export function useEssayLocale() {
  const { locale, dir } = useLocale();
  const t = React.useMemo(() => essayText(locale), [locale]);
  return React.useMemo(() => ({ t, locale, dir }), [t, locale, dir]);
}
