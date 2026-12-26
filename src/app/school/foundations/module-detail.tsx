"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Clock, Lightbulb } from "lucide-react";
import { MathText } from "@/components/shared/lesson/math-text";
import type { FoundationModule } from "@/domains/school/foundations/foundations-service";
import { ModuleVisual } from "./module-visuals";

/** Full expandable module: 2-minute understanding, SVG, KaTeX rules, 2 examples, fatal mistake, quick check. */
export function ModuleDetail({ module }: { module: FoundationModule }) {
  return (
    <div className="space-y-4 px-1 pb-2">
      <section className="rounded-xl bg-primary/5 p-4">
        <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-primary"><Lightbulb className="h-4 w-4" aria-hidden="true" />افهمها في دقيقتين</h4>
        {module.understandAr.map((paragraph, index) => (
          <p key={index} className="mb-2 text-sm leading-7 last:mb-0"><MathText>{paragraph}</MathText></p>
        ))}
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="shrink-0 rounded-xl border bg-muted/20 p-2 text-foreground sm:w-64">
          <ModuleVisual visual={module.visual} className="h-28 w-full" />
        </div>
        <ul className="flex-1 space-y-2">
          {module.rules.map((rule, index) => (
            <li key={index} className="flex items-stretch gap-2 overflow-hidden rounded-xl border bg-card">
              <span dir="ltr" className="flex min-w-32 items-center justify-center bg-muted/40 px-3 py-2 text-center"><MathText>{`$${rule.latex}$`}</MathText></span>
              <span className="flex items-center px-3 text-xs leading-6 text-muted-foreground"><MathText>{rule.noteAr}</MathText></span>
            </li>
          ))}
        </ul>
      </div>

      <section className="space-y-2">
        <h4 className="text-sm font-bold">مثالان محلولان</h4>
        {module.examples.map((example, index) => (
          <div key={index} className="rounded-xl border bg-card p-3">
            <p className="text-sm font-bold"><MathText>{`س${index + 1}: ${example.problemAr}`}</MathText></p>
            <ol className="mt-1 list-inside list-decimal space-y-0.5 text-xs leading-6 text-muted-foreground">
              {example.stepsAr.map((step, stepIndex) => (<li key={stepIndex}><MathText>{step}</MathText></li>))}
            </ol>
            <p className="mt-1.5 text-sm font-bold text-emerald-600"><MathText>{`الإجابة: ${example.answerAr}`}</MathText></p>
          </div>
        ))}
      </section>

      <section className="rounded-xl border border-rose-200 bg-rose-500/5 p-4">
        <h4 className="mb-1.5 flex items-center gap-2 text-sm font-bold text-rose-600"><AlertTriangle className="h-4 w-4" aria-hidden="true" />غلطة بتضيّع درجات</h4>
        <p className="text-sm leading-6"><MathText>{`الخطأ الشائع: ${module.fatalMistake.wrongAr}`}</MathText></p>
        <p className="mt-1 text-sm leading-6"><MathText>{`الصحيح: ${module.fatalMistake.rightAr}`}</MathText></p>
        <p className="mt-1.5 text-xs leading-6 text-muted-foreground"><MathText>{module.fatalMistake.warningAr}</MathText></p>
      </section>

      <QuickCheck module={module} />
    </div>
  );
}

function QuickCheck({ module }: { module: FoundationModule }) {
  const [picked, setPicked] = useState<Record<number, number>>({});
  return (
    <section className="rounded-xl border p-4">
      <h4 className="mb-3 flex items-center gap-2 text-sm font-bold"><Clock className="h-4 w-4 text-primary" aria-hidden="true" />فحص سريع — سؤالان في دقيقة</h4>
      <div className="space-y-4">
        {module.checks.map((check, questionIndex) => {
          const chosen = picked[questionIndex];
          return (
            <div key={questionIndex}>
              <p className="mb-2 text-sm font-bold"><MathText>{`${questionIndex + 1}) ${check.qAr}`}</MathText></p>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {check.optionsAr.map((option, optionIndex) => {
                  const isChosen = chosen === optionIndex;
                  const isCorrect = optionIndex === check.correctIndex;
                  const revealed = chosen !== undefined;
                  return (
                    <button
                      key={optionIndex}
                      type="button"
                      onClick={() => setPicked((prev) => ({ ...prev, [questionIndex]: optionIndex }))}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-start text-sm transition-colors ${revealed && isCorrect ? "border-emerald-400 bg-emerald-500/10 text-emerald-700" : isChosen ? "border-rose-400 bg-rose-500/10" : "bg-card hover:bg-accent"}`}
                    >
                      {revealed && isCorrect ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" /> : null}
                      <MathText>{option}</MathText>
                    </button>
                  );
                })}
              </div>
              {chosen !== undefined ? (
                <p className="mt-1.5 text-xs leading-6 text-muted-foreground"><MathText>{check.explanationAr}</MathText></p>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
