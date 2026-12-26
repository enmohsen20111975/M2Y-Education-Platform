"use client";

import { MathText } from "@/components/shared/lesson/math-text";
import type { FormulaEntry } from "@/domains/school/formulas/formula-data-1";
import type { BranchMeta } from "@/domains/school/formulas/formulas-service";
import { FormulaVisual } from "./formula-visuals";

/** One formula card: visual icon, KaTeX equation, variable legend, when-to-use. */
export function FormulaCard({ formula, branch, locale }: {
  formula: FormulaEntry;
  branch: BranchMeta;
  locale: "ar" | "en";
}) {
  const title = locale === "ar" ? formula.titleAr : formula.titleEn;
  const group = locale === "ar" ? formula.group : formula.group;
  return (
    <article className="flex h-full flex-col rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-md" style={{ borderTopColor: branch.accent, borderTopWidth: 3 }}>
      <div className="flex items-start justify-between gap-2 border-b px-4 pt-3 pb-2">
        <div className="min-w-0">
          <h3 className="text-sm font-bold leading-6"><MathText>{title}</MathText></h3>
          <p className="text-xs text-muted-foreground">{group}</p>
        </div>
        <span className="shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white" style={{ backgroundColor: branch.accent }}>
          {locale === "ar" ? branch.labelAr : branch.labelEn}
        </span>
      </div>

      <div className="flex items-center gap-3 px-4 py-3">
        <div className="shrink-0 rounded-lg border bg-muted/30 p-1 text-foreground" style={{ color: branch.accent }}>
          <FormulaVisual visual={formula.visual} className="h-16 w-24" />
        </div>
        <div dir="ltr" className="min-w-0 flex-1 overflow-x-auto rounded-lg bg-muted/40 px-3 py-2.5 text-center">
          <MathText>{`$${formula.latex}$`}</MathText>
        </div>
      </div>

      <div className="flex-1 space-y-2 px-4">
        <div className="rounded-lg border border-dashed p-2">
          <p className="mb-1 text-[10px] font-bold text-muted-foreground">{locale === "ar" ? "متغيراتها ووحداتها" : "Variables & units"}</p>
          <ul className="grid gap-1 sm:grid-cols-2">
            {formula.variables.map((variable) => (
              <li key={variable.symbol} className="flex items-baseline gap-1.5 text-xs leading-5">
                <span dir="ltr" className="font-bold text-primary"><MathText>{`$${variable.symbol}$`}</MathText></span>
                <span className="text-muted-foreground">{locale === "ar" ? variable.meaningAr : variable.symbol}</span>
                {variable.unit ? <span dir="ltr" className="rounded bg-muted px-1 text-[10px] font-bold">{variable.unit}</span> : null}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs leading-6 text-muted-foreground">
          <span className="font-bold text-foreground">{locale === "ar" ? "متى تستخدمه؟ " : "When: "}</span>
          <MathText>{formula.whenToUseAr}</MathText>
        </p>
      </div>
    </article>
  );
}
