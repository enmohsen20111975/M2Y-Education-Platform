import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpen, GraduationCap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { listAcademyCourses } from "@/domains/engineering/academy/academy-service";

export const metadata: Metadata = {
  title: "أكاديمية الأسس الهندسية | M2Y Education",
  description:
    "خمس دورات أكاديمية عميقة بمصادر جامعية حقيقية: ديناميكا حرارية، هيدروليكا وهيدرولوجيا، دوائر كهربائية، منطق رقمي، كيمياء هندسية.",
};

/**
 * Engineering foundation academy index (ENG-PIPELINES-AND-ACADEMY): the five
 * harvested courses as static, validated server-rendered cards.
 */
export default function EngineeringAcademyPage() {
  const courses = listAcademyCourses();
  const totalLessons = courses.reduce((sum, course) => sum + course.lessonCount, 0);
  const totalQuestions = courses.reduce((sum, course) => sum + course.questionCount, 0);

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            أكاديمية الأسس الهندسية
          </Badge>
          <Badge variant="outline">{courses.length} دورات</Badge>
          <Badge variant="outline">{totalLessons} دروس</Badge>
          <Badge variant="outline">{totalQuestions} سؤال تقييمي</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">أكاديمية الأسس الهندسية</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">
          دورات تأسيسية عميقة مستحصلة من مراجع جامعية موثقة (٦ مراجع لكل دورة) — كل درس يعرض عبر محرك الدروس الموحد
          (KaTeX + BiDi) مع اختبار قصير مقيّم، لتدعم فهم خطوات السلاسل الحسابية في /engineering/pipelines.
        </p>
      </header>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="قائمة الدورات">
        {courses.map((course) => (
          <li key={course.slug}>
            <Card className="h-full transition-shadow hover:shadow-md">
              <CardHeader className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">{course.levelLabel}</Badge>
                  <Badge variant="outline">{course.lessonCount} دروس</Badge>
                  <Badge variant="outline">{course.questionCount} سؤال</Badge>
                </div>
                <CardTitle className="text-lg leading-snug">{course.titleAr}</CardTitle>
                <CardDescription dir="ltr" className="text-xs">
                  {course.titleEn}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm leading-7 text-muted-foreground">{course.descriptionAr}</p>
                <p className="text-xs text-muted-foreground">
                  <BookOpen className="me-1 inline h-3 w-3" aria-hidden="true" />
                  {Math.round(course.estimatedMinutes / 60)} ساعات تقريباً • {course.sources.length} مراجع أكاديمية
                </p>
                <Button asChild size="sm" className="w-full">
                  <Link href={`/engineering/academy/${course.slug}`}>
                    افتح الدورة
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
