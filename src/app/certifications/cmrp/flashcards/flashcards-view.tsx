"use client";

import { useState } from "react";
import {
  Award,
  CheckCircle2,
  Keyboard,
  Layers,
  RefreshCw,
  RotateCcw,
  Timer,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { CMRP_PILLAR_LABELS, type Flashcard } from "./flashcards-schema";
import { useFlashcards, type CategoryFilter, type PillarFilter } from "./use-flashcards";
import { StudyTabsBar, CMRP_STUDY_TABS } from "../../study-tabs-bar";

/**
 * CMRP Active Recall studio: flip flashcards + KPI formula drill driven by
 * flashcards.json, with pillar/category filters and localStorage mastery
 * tracking ("Mastered" leaves the queue, "Review Again" re-queues the card).
 * UI strings are module-local (AR/EN) because this copy is unique to the
 * studio and does not belong to the shared platform dictionary.
 */

const STRINGS = {
  ar: {
    title: "بطاقات المراجعة النشطة ودفع صيغ المؤشرات",
    subtitle: "أقلب البطاقة، استرجع الإجابة من ذاكرتك أولًا، ثم صنّفها: أتقنتها أو أعد مراجعتها لاحقًا.",
    all: "الكل",
    kpiDrill: "صيغ المؤشرات KPI",
    concepts: "المفاهيم",
    mastered: "أتقنتها",
    review: "أعد مراجعتها",
    skip: "تخطي",
    shuffle: "خلط الترتيب",
    reset: "تصفير التقدم",
    remaining: "متبقٍ في الدورة",
    flipHint: "اضغط على البطاقة للقلب",
    definitionLabel: "التعريف والصيغة",
    formulaLabel: "الصيغة",
    benchmarkLabel: "المعيار المرجعي",
    emptyQueue: "أحسنت! لا توجد بطاقات متبقية في هذا النطاق — وسّع المرشحات أو ابدأ دورة جديدة.",
    back: "عودة",
    frontLabel: "المصطلح",
  },
  en: {
    title: "Active Recall Flashcards & KPI Formula Drill",
    subtitle: "Flip the card, recall the answer from memory first, then classify it: mastered or review again.",
    all: "All",
    kpiDrill: "KPI Formulas",
    concepts: "Concepts",
    mastered: "Mastered",
    review: "Review Again",
    skip: "Skip",
    shuffle: "Shuffle",
    reset: "Reset Progress",
    remaining: "Remaining in cycle",
    flipHint: "Tap the card to flip",
    definitionLabel: "Definition",
    formulaLabel: "Formula",
    benchmarkLabel: "Benchmark",
    emptyQueue: "Great job! No cards left in this scope — widen the filters or start a new cycle.",
    back: "Back",
    frontLabel: "Term",
  },
} as const;

function pillarLabel(index: number, locale: "ar" | "en"): string {
  const pillar = CMRP_PILLAR_LABELS.find((entry) => entry.index === index);
  return pillar ? (locale === "ar" ? pillar.labelAr : pillar.labelEn) : "";
}

export function FlashcardsView({ cards }: { cards: readonly Flashcard[] }) {
  const { locale } = useLocale();
  const strings = STRINGS[locale];
  const [flipped, setFlipped] = useState(false);
  const studio = useFlashcards(cards);
  const current = studio.current;
  const totalCards = cards.length;
  const masteredCount = studio.masteredIds.size;
  const reviewCount = studio.reviewIds.size;
  const remainingCount = studio.remainingCount;

  function handlePillarFilter(pillar: PillarFilter) {
    setFlipped(false);
    studio.setPillarFilter(pillar);
  }

  function handleCategoryFilter(category: CategoryFilter) {
    setFlipped(false);
    studio.setCategoryFilter(category);
  }

  const categoryOptions: Array<{ value: CategoryFilter; label: string }> = [
    { value: "all", label: strings.all },
    { value: "kpi", label: strings.kpiDrill },
    { value: "concept", label: strings.concepts },
  ];

  return (
    <div className="space-y-8">
      <StudyTabsBar tabs={CMRP_STUDY_TABS} />
      <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <Badge><Layers className="me-1 h-3.5 w-3.5" aria-hidden="true" />CMRP</Badge>
          <Badge variant="outline">{totalCards} بطاقة</Badge>
          <Badge variant="outline"><CheckCircle2 className="me-1 h-3.5 w-3.5" aria-hidden="true" />{masteredCount} {strings.mastered}</Badge>
          <Badge variant="outline"><Timer className="me-1 h-3.5 w-3.5" aria-hidden="true" />{reviewCount} {strings.review}</Badge>
          <Badge variant="outline">{remainingCount} {strings.remaining}</Badge>
        </div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">{strings.title}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-muted-foreground">{strings.subtitle}</p>
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={masteredCount} aria-valuemin={0} aria-valuemax={totalCards}>
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${totalCards === 0 ? 0 : Math.round((masteredCount / totalCards) * 100)}%` }} />
        </div>
      </section>

      <section className="space-y-3" aria-label="filters">
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant={studio.pillarFilter === "all" ? "default" : "outline"} onClick={() => handlePillarFilter("all")}>
            {strings.all}
          </Button>
          {CMRP_PILLAR_LABELS.map((pillar) => (
            <Button
              key={pillar.index}
              size="sm"
              variant={studio.pillarFilter === pillar.index ? "default" : "outline"}
              onClick={() => handlePillarFilter(pillar.index)}
            >
              {locale === "ar" ? pillar.labelAr : pillar.labelEn}
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {categoryOptions.map((option) => (
            <Button
              key={option.value}
              size="sm"
              variant={studio.categoryFilter === option.value ? "default" : "outline"}
              onClick={() => handleCategoryFilter(option.value)}
            >
              {option.value === "kpi" ? <Award className="me-1 h-3.5 w-3.5" aria-hidden="true" /> : null}
              {option.label}
            </Button>
          ))}
          <div className="ms-auto flex gap-2">
            <Button size="sm" variant="ghost" onClick={() => { setFlipped(false); studio.reshuffle(); }}>
              <RefreshCw className="me-1 h-4 w-4" aria-hidden="true" />{strings.shuffle}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => { setFlipped(false); studio.resetProgress(); }}>
              <RotateCcw className="me-1 h-4 w-4" aria-hidden="true" />{strings.reset}
            </Button>
          </div>
        </div>
      </section>

      {current ? (
        <section className="mx-auto w-full max-w-2xl" aria-live="polite">
          <div className="[perspective:1200px]">
            <button
              type="button"
              onClick={() => setFlipped((value) => !value)}
              className="relative block h-72 w-full cursor-pointer text-start sm:h-80"
              aria-label={flipped ? strings.definitionLabel : strings.frontLabel}
            >
              <div
                className={`relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d] ${flipped ? "[transform:rotateY(180deg)]" : ""}`}
              >
                <div className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-sm [backface-visibility:hidden]">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={current.category === "kpi" ? "default" : "outline"}>
                      {current.category === "kpi" ? strings.kpiDrill : strings.concepts}
                    </Badge>
                    <Badge variant="outline">{pillarLabel(current.pillarIndex, locale)}</Badge>
                  </div>
                  <div>
                    <p className="text-xl font-bold leading-relaxed sm:text-2xl" dir="auto">{current.termAr}</p>
                    <p className="mt-2 text-sm font-medium text-muted-foreground" dir="ltr">{current.termEn}</p>
                  </div>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />{strings.flipHint}
                  </p>
                </div>
                <div className="absolute inset-0 flex flex-col justify-between overflow-y-auto rounded-2xl border border-primary/40 bg-primary/5 p-6 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                  <div className="space-y-3">
                    <p className="text-sm font-semibold text-primary">{strings.definitionLabel}</p>
                    <p className="text-sm leading-7 sm:text-base" dir="auto">{current.definitionAr}</p>
                    {current.formula ? (
                      <div className="rounded-lg border border-border bg-card p-3">
                        <p className="text-xs font-semibold text-muted-foreground">{strings.formulaLabel}</p>
                        <p className="mt-1 font-mono text-sm" dir="ltr">{current.formula}</p>
                      </div>
                    ) : null}
                    {current.benchmark ? (
                      <div className="rounded-lg border border-border bg-card p-3">
                        <p className="text-xs font-semibold text-muted-foreground">{strings.benchmarkLabel}</p>
                        <p className="mt-1 text-sm leading-6" dir="auto">{current.benchmark}</p>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </button>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" onClick={() => { setFlipped(false); studio.markMastered(); }}>
              <CheckCircle2 className="me-1.5 h-4 w-4" aria-hidden="true" />{strings.mastered}
            </Button>
            <Button size="lg" variant="outline" onClick={() => { setFlipped(false); studio.markReview(); }}>
              <Timer className="me-1.5 h-4 w-4" aria-hidden="true" />{strings.review}
            </Button>
            <Button size="lg" variant="ghost" onClick={() => { setFlipped(false); studio.skipCard(); }}>
              {strings.skip}
            </Button>
          </div>
        </section>
      ) : (
        <Card className="mx-auto w-full max-w-2xl border-primary/40">
          <CardContent className="p-8 text-center text-sm leading-7 text-muted-foreground">{strings.emptyQueue}</CardContent>
        </Card>
      )}
    </div>
  );
}
