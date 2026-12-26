"use client";

import { useState } from "react";
import { ChevronDown, GraduationCap, Layers } from "lucide-react";
import { MathText } from "@/components/shared/lesson/math-text";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { LEVELS, modulesByLevel, totalMinutes, totalModules } from "@/domains/school/foundations/foundations-service";
import type { FoundationsLevel } from "@/domains/school/foundations/foundations-service";
import { ModuleDetail } from "./module-detail";
import { ModuleVisual } from "./module-visuals";

const AR_COPY = {
  kicker: "معسكر التأسيس التراكمي",
  lead: "لمن نسى قاعدة من ابتدائي أو إعدادي وتعلّق في ثانوي: 12 وحدة تراكمية بترتيب مستوى الدراسة — كل وحدة افهمها في دقيقتين، ورسم، وقوانين KaTeX، ومثالان، وغلطة تضيّع درجات، وفحص سريع.",
  minutes: "دقيقة",
  modules: "وحدة تراكمية",
  expand: "افتح الوحدة",
  collapse: "أغلق",
  levelHint: (hint: string) => hint,
};
const EN_COPY = {
  kicker: "Cumulative Foundations Bootcamp",
  lead: "For anyone stuck in High School because of a forgotten Elementary or Prep rule: 12 cumulative modules ordered by school level — each with a 2-minute explanation, SVG schematic, KaTeX rules, 2 examples, a fatal-mistake warning, and a quick check.",
  minutes: "min",
  modules: "cumulative modules",
  expand: "Open module",
  collapse: "Close",
  levelHint: (hint: string) => hint,
};

export function FoundationsStudio() {
  const { locale } = useLocale();
  const copy = locale === "ar" ? AR_COPY : EN_COPY;
  const [level, setLevel] = useState<FoundationsLevel>("elementary");
  const [openId, setOpenId] = useState<string | null>(null);
  const modules = modulesByLevel(level);
  const activeLevel = LEVELS.find((entry) => entry.id === level);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <header className="mb-6">
        <p className="flex items-center gap-2 text-sm font-bold text-primary"><GraduationCap className="h-4 w-4" aria-hidden="true" />{copy.kicker}</p>
        <h1 className="mt-1 text-2xl font-black sm:text-3xl">{locale === "ar" ? "من ابتدائي إلى ثانوي — سدّ الفجوات الأساسية" : "Elementary → High School — close the base gaps"}</h1>
        <p className="mt-1 max-w-3xl text-sm leading-6 text-muted-foreground">{copy.lead}</p>
        <p className="mt-2 flex flex-wrap gap-3 text-xs font-bold text-muted-foreground">
          <span className="flex items-center gap-1"><Layers className="h-3.5 w-3.5" aria-hidden="true" />{totalModules()} {copy.modules}</span>
          <span>⏱ {totalMinutes()} {copy.minutes}</span>
        </p>
      </header>

      <div className="mb-5 flex gap-1.5 overflow-x-auto pb-1">
        {LEVELS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => { setLevel(entry.id); setOpenId(null); }}
            className={`shrink-0 rounded-xl border px-4 py-2 text-sm font-bold transition-colors ${level === entry.id ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-accent"}`}
          >
            {locale === "ar" ? entry.labelAr : entry.labelEn}
          </button>
        ))}
      </div>
      {activeLevel ? <p className="mb-4 text-xs text-muted-foreground">{copy.levelHint(activeLevel.hintAr)}</p> : null}

      <div className="space-y-3">
        {modules.map((mod) => {
          const open = openId === mod.id;
          return (
            <article key={mod.id} className="overflow-hidden rounded-2xl border bg-card shadow-sm">
              <button type="button" onClick={() => setOpenId(open ? null : mod.id)} className="flex w-full items-center gap-3 p-3 text-start hover:bg-accent/40" aria-expanded={open}>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-black text-primary">{mod.order}</span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold leading-6"><MathText>{locale === "ar" ? mod.titleAr : mod.titleEn}</MathText></h3>
                  <p className="text-xs text-muted-foreground">⏱ {mod.minutes} {copy.minutes}</p>
                </div>
                <div className="hidden shrink-0 rounded-lg border bg-muted/20 p-1 sm:block">
                  <ModuleVisual visual={mod.visual} className="h-10 w-16" />
                </div>
                <ChevronDown className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
              </button>
              {open ? <div className="border-t p-3"><ModuleDetail module={mod} /></div> : null}
            </article>
          );
        })}
      </div>

      <p className="mt-8 text-center text-xs text-muted-foreground">
        {locale === "ar" ? "المسار نفسه: ابتدائي ← إعدادي ← أولى وثانية ثانوي — رتّب فجواتك بالترتيب وستجد الثانوي أسهل بكثير" : "Order matters: Elementary → Prep → Early Secondary — fill gaps in sequence"}
      </p>
    </div>
  );
}
