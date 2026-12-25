import { ShieldAlert, XCircle } from "lucide-react";
import type { ExamTipBlockContent } from "@/domains/certifications/content-schema";
import { MathText } from "@/components/shared/lesson/math-text";

/**
 * High-contrast exam alert: the pro tip plus the common trap that costs
 * learners marks — visually separated so neither is missed while revising.
 */
export function ExamTipBlock({ title, tip, commonMistake }: ExamTipBlockContent) {
  return (
    <aside
      role="note"
      aria-label={title ?? "تنبيه امتحان"}
      className="rounded-xl border border-amber-500/50 border-s-4 bg-amber-500/10 p-4 shadow-sm"
    >
      <p className="flex items-center gap-2 text-sm font-extrabold text-amber-700 dark:text-amber-300">
        <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
        <MathText>{title ?? "تنبيه امتحان"}</MathText>
      </p>
      <p className="mt-2 leading-7">
        <MathText>{tip}</MathText>
      </p>
      {commonMistake ? (
        <div className="mt-3 rounded-lg border border-destructive/30 bg-destructive/10 p-3">
          <p className="flex items-center gap-1.5 text-xs font-bold text-destructive">
            <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            الخطأ الشائع الذي يفقدك الدرجات
          </p>
          <p className="mt-1 text-sm leading-6">
            <MathText>{commonMistake}</MathText>
          </p>
        </div>
      ) : null}
    </aside>
  );
}
