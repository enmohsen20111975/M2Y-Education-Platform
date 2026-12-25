import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Atom, Calculator, FlaskConical, Sigma, Rocket } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "المعامل التفاعلية — رياضيات وفيزياء | M2Y Education",
  description:
    "معامل تعلم نشط: راسم دوال تفاعلي، مختبر مقذوفات، مختبر المحاكيات العلمية والإنفوجرافيك، وحلّال المصفوفات والمحددات خطوة بخطوة.",
};

const LABS = [
  {
    href: "/school/labs/function-plotter",
    icon: Sigma,
    titleAr: "راسم الدوال التفاعلي",
    descriptionAr:
      "ارسم الخطية والتربيعية والتكعيبية والمثلثية، حرّك المعاملات a و b و c، وشاهد الجذور والرأس ومماس المشتقة وتقدير المساحة تحت المنحنى لحظة بلحظة.",
    tags: ["مشتقة وتماس", "جذور", "مساحة تحت المنحنى"],
  },
  {
    href: "/school/labs/motion-lab",
    icon: Rocket,
    titleAr: "مختبر الحركة والمقذوفات",
    descriptionAr:
      "عدّل السرعة الابتدائية وزاوية الإطلاق والجاذبية والكتلة وشاهد المسار يتحدث مباشرة مع المدى وأعلى ارتفاع وزمن الطيران وشريطي الطاقة الحركية والوضعية.",
    tags: ["مقذوفات", "طاقة", "محاكاة حية"],
  },
  {
    href: "/school/labs/simulations",
    icon: Atom,
    titleAr: "مختبر المحاكيات العلمية والإنفوجرافيك",
    descriptionAr:
      "عشر محاكاة لفصول الثانوية: أوم وتوصيل المقاومات، كيرشوف، الحث عند فاراداي، رنين RLC، الكهروضوئي، البوابات المنطقية، المشتقة والتكامل، أرجاند، والمتجهات في الفضاء — مع إنفوجرافيك تعليمي مرتبط بكل فصل.",
    tags: ["كهرباء وتيار", "فيزياء حديثة", "تفاضل وتكامل", "إنفوجرافيك"],
  },
  {
    href: "/school/labs/matrix-solver",
    icon: Calculator,
    titleAr: "حلّال المصفوفات والمحددات",
    descriptionAr:
      "أدخل مصفوفتك 2×2 أو 3×3 وشاهد الحل خطوة بخطوة بالعربية: المحدد بتطوير الصف الأول، المعكوس بطريقة الملحق، الضرب والمنقول، وقاعدة كرامر للأنظمة الخطية مع شرح المصفوفة الشاذة.",
    tags: ["محدد", "معكوس", "قاعدة كرامر"],
  },
] as const;

/** Active Learning Labs hub — entry point for the four interactive labs. */
export default function SchoolLabsPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <Badge variant="secondary">
          <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
          التعلم النشط — الثانوية العامة
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">المعامل التفاعلية</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">
          استكشف مفاهيم الرياضيات والفيزياء بالتجربة المباشرة: أربعة مختبرات مربوطة بمنهج الثانوية
          وتعمل بالكامل داخل المتصفح بأرقام دقيقة ومصادر رياضية وفيزيائية نقية قابلة للتحقق.
        </p>
      </header>
      <ul className="grid gap-6 lg:grid-cols-2" aria-label="قائمة المعامل">
        {LABS.map((lab) => {
          const Icon = lab.icon;
          return (
            <li key={lab.href}>
              <Link href={lab.href} className="group block h-full" aria-label={lab.titleAr}>
                <Card className="h-full transition-shadow hover:shadow-md">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <CardTitle className="text-xl group-hover:text-primary">{lab.titleAr}</CardTitle>
                    </div>
                    <CardDescription className="pt-2 leading-7">{lab.descriptionAr}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      {lab.tags.map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                      افتح المختبر
                      <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
                    </span>
                  </CardContent>
                </Card>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
