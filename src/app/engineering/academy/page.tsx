import type { Metadata } from "next";
import { GraduationCap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { listAcademySummaries } from "@/domains/engineering/academy/academy-service";
import { AcademyExplorer } from "./academy-explorer";

export const metadata: Metadata = {
  title: "أكاديمية الأسس الهندسية — 22 دورة | M2Y Education",
  description:
    "22 دورة أكاديمية عميقة بمصادر جامعية حقيقية تغطي الكهرباء والتحكم، الميكانيكا والحرارة، المدني والإنشاءات، الكيمياء والمواد، وأساسيات الهندسة — بحث فوري وفلاتر تخصص.",
};

/**
 * Engineering foundation academy index (P2-Academy-22): the full 22-course
 * curriculum behind an instant search + discipline explorer (client filter
 * over a light summaries payload; course pages render the canonical
 * LessonViewer with KaTeX + BiDi).
 */
export default function EngineeringAcademyPage() {
  const summaries = listAcademySummaries();
  const totalLessons = summaries.reduce((sum, item) => sum + item.course.lessonCount, 0);
  const totalQuestions = summaries.reduce((sum, item) => sum + item.course.questionCount, 0);

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            أكاديمية الأسس الهندسية
          </Badge>
          <Badge variant="outline">{summaries.length} دورات</Badge>
          <Badge variant="outline">{totalLessons} دروس</Badge>
          <Badge variant="outline">{totalQuestions} سؤال تقييمي</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">أكاديمية الأسس الهندسية</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">
          Curriculum هندسي كامل من 22 دورة تأسيسية مستحصلة من مراجع جامعية موثقة (٦ مراجع لكل دورة) — كل درس
          يعرض عبر محرك الدروس الموحد (KaTeX + BiDi) مع اختبار قصير مقيّم، لتدعم فهم خطوات السلاسل الحسابية في
          /engineering/pipelines. ابحث بالعربية أو الإنجليزية وصفّ حسب التخصص.
        </p>
      </header>

      <AcademyExplorer summaries={summaries} />
    </div>
  );
}
