/**
 * Bilingual chrome labels for the Grade 10/11 curriculum explorer
 * (`/school/grades`). Pack content stays Arabic (teacher voice); this
 * dictionary owns the AR/EN chrome only.
 */

export interface GradesChromeLabels {
  badge: string;
  title: string;
  subtitle: string;
  breadcrumbSchool: string;
  gradeTab: string;
  subjectTab: string;
  subjectMath: string;
  subjectPhysics: string;
  grade10: string;
  grade11: string;
  yearBadge: string;
  unitsBadge: string;
  lessonsBadge: string;
  questionsBadge: string;
  unitsTitle: string;
  unitsHint: string;
  openUnit: string;
  lessonTitle: string;
  practiceTitle: string;
  practiceHint: string;
  instantGrade: string;
  questionOf: string;
  yourAnswer: string;
  correctBadge: string;
  wrongBadge: string;
  solutionSteps: string;
  trapLabel: string;
  resetPractice: string;
  answeredCount: string;
  backToUnits: string;
  curriculumYearLabel: string;
}

export const GRADES_LABELS: Readonly<Record<"ar" | "en", GradesChromeLabels>> = {
  ar: {
    badge: "حزم أولى وثانية ثانوي",
    title: "حزم المناهج العميقة — أولى وثانية ثانوي",
    subtitle:
      "24 درساً عميقاً و120 سؤالاً مصححاً تغطي رياضيات وفيزياء أولى وثانية ثانوي بأسلوب المدرس المصري: تشبيهات من الحياة، شرح متدرج، معادلات KaTeX نظيفة، أمثلة محلولة خطوة بخطوة، وتدريب فوري بفخاخ امتحانية حقيقية — طبقاً لإصدار المنهج 2025/2026.",
    breadcrumbSchool: "الثانوية العامة",
    gradeTab: "الصف",
    subjectTab: "المادة",
    subjectMath: "الرياضيات",
    subjectPhysics: "الفيزياء",
    grade10: "أولى ثانوي",
    grade11: "ثانية ثانوي",
    yearBadge: "منهج",
    unitsBadge: "وحدات",
    lessonsBadge: "درساً",
    questionsBadge: "سؤالاً",
    unitsTitle: "وحدات الحزمة",
    unitsHint: "اختر وحدة لفتح الدرس العميق وتدريبه الفوري.",
    openUnit: "افتح الدرس والتدريب",
    lessonTitle: "الدرس العميق",
    practiceTitle: "تدريب الوحدة الفوري",
    practiceHint: "اختر إجابة ليظهر التصحيح وخطوات الحل فوراً.",
    instantGrade: "تصحيح فوري",
    questionOf: "سؤال",
    yourAnswer: "إجابتك",
    correctBadge: "صحيحة",
    wrongBadge: "خاطئة",
    solutionSteps: "خطوات الحل",
    trapLabel: "فخ امتحاني",
    resetPractice: "إعادة التدريب",
    answeredCount: "المجاب",
    backToUnits: "رجوع للوحدات",
    curriculumYearLabel: "إصدار المنهج",
  },
  en: {
    badge: "Grade 10/11 Packs",
    title: "Deep Curriculum Packs — Grades 10 & 11",
    subtitle:
      "24 deep lessons and 120 graded questions covering Grade 10 & 11 Math and Physics in an authentic Egyptian teacher voice: real-life analogies, layered explanations, clean KaTeX formulas, step-by-step worked examples and instant practice with genuine exam traps — aligned to the 2025/2026 curriculum edition.",
    breadcrumbSchool: "School",
    gradeTab: "Grade",
    subjectTab: "Subject",
    subjectMath: "Mathematics",
    subjectPhysics: "Physics",
    grade10: "Grade 10",
    grade11: "Grade 11",
    yearBadge: "Curriculum",
    unitsBadge: "units",
    lessonsBadge: "lessons",
    questionsBadge: "questions",
    unitsTitle: "Pack units",
    unitsHint: "Open any unit for its deep lesson and instant practice.",
    openUnit: "Open lesson & practice",
    lessonTitle: "Deep lesson",
    practiceTitle: "Instant unit practice",
    practiceHint: "Pick an answer for instant grading and step-by-step solutions.",
    instantGrade: "Instant grading",
    questionOf: "Question",
    yourAnswer: "Your answer",
    correctBadge: "Correct",
    wrongBadge: "Incorrect",
    solutionSteps: "Solution steps",
    trapLabel: "Exam trap",
    resetPractice: "Reset practice",
    answeredCount: "Answered",
    backToUnits: "Back to units",
    curriculumYearLabel: "Curriculum edition",
  },
};
