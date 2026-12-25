import { ClipboardList, GraduationCap, Lightbulb, Target } from "lucide-react";
import type { WorkedExampleBlockContent } from "@/domains/certifications/content-schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MathFormula, MathText } from "@/components/shared/lesson/math-text";

/**
 * Step-by-step teacher walkthrough card: المعطيات → الخطوات → النتيجة →
 * ملاحظة المدرس. Each step may carry its own display math fragment.
 */
export function WorkedExampleBlock({ title, given, steps, result, teacherNote }: WorkedExampleBlockContent) {
  return (
    <Card className="overflow-hidden border-amber-500/30 shadow-sm">
      <CardHeader className="border-b border-amber-500/20 bg-amber-500/5 py-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <GraduationCap className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          <MathText>{title}</MathText>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5 pt-4">
        <section aria-label="المعطيات" className="space-y-2">
          <h4 className="flex items-center gap-1.5 text-sm font-bold text-primary">
            <ClipboardList className="h-4 w-4" aria-hidden="true" />
            المعطيات
          </h4>
          <ul className="grid gap-2 sm:grid-cols-2">
            {given.map((item, index) => (
              <li
                key={`given-${index}-${item.slice(0, 16)}`}
                className="flex items-start gap-2 rounded-lg border bg-muted/40 p-2.5 text-sm leading-6"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  {index + 1}
                </span>
                <MathText>{item}</MathText>
              </li>
            ))}
          </ul>
        </section>

        <section aria-label="خطوات الحل" className="space-y-3">
          <h4 className="flex items-center gap-1.5 text-sm font-bold text-primary">
            <Target className="h-4 w-4" aria-hidden="true" />
            خطوات الحل
          </h4>
          <ol className="space-y-3">
            {steps.map((step, index) => (
              <li
                key={`step-${index}-${step.label.slice(0, 16)}`}
                className="relative border-s-2 border-primary/25 ps-4"
              >
                <p className="text-sm font-bold">
                  <span className="me-1.5 text-primary" aria-hidden="true">
                    {index + 1}.
                  </span>
                  <MathText>{step.label}</MathText>
                </p>
                <p className="mt-1 text-sm leading-7 text-foreground/85">
                  <MathText>{step.detail}</MathText>
                </p>
                {step.math ? (
                  <div className="mt-2 rounded-lg bg-muted/70 px-3 py-2">
                    <MathFormula latex={step.math} className="text-sm" />
                  </div>
                ) : null}
              </li>
            ))}
          </ol>
        </section>

        <div className="rounded-xl border border-primary/30 bg-primary/5 p-3.5" aria-label="النتيجة">
          <p className="text-sm font-bold text-primary">النتيجة</p>
          <p className="mt-1 leading-7">
            <MathText>{result}</MathText>
          </p>
        </div>

        {teacherNote ? (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5" aria-label="ملاحظة المدرس">
            <p className="flex items-center gap-1.5 text-sm font-bold text-amber-700 dark:text-amber-300">
              <Lightbulb className="h-4 w-4 shrink-0" aria-hidden="true" />
              ملاحظة المدرس
            </p>
            <p className="mt-1 leading-7">
              <MathText>{teacherNote}</MathText>
            </p>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
