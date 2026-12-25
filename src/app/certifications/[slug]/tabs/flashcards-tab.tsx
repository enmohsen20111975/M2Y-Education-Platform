"use client";

import { useState } from "react";
import { CheckCircle2, Lightbulb, RotateCcw, Undo2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { MultiCertStudyAidsPayload } from "@/app/api/v1/certifications/[slug]/payload-types";
import { PreviewNote } from "./preview-note";

/**
 * Interactive flashcard flip deck with self-assessment ("أتقنتها / أحتاج
 * مراجعة"). Pure client state — the server only delivered the (possibly
 * preview-sliced) cards, so nothing sensitive is involved.
 */
export function FlashcardsTab({ aids }: { aids: MultiCertStudyAidsPayload }) {
  const cards = aids.flashcards;
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [mastered, setMastered] = useState<string[]>([]);
  const [needsReview, setNeedsReview] = useState<string[]>([]);

  if (cards.length === 0) {
    return (
      <p className="rounded-xl border border-border bg-muted/40 p-6 text-center text-sm text-muted-foreground">
        لا توجد بطاقات مراجعة في هذه الحزمة بعد.
      </p>
    );
  }

  const card = cards[Math.min(index, cards.length - 1)];
  const reviewed = mastered.length + needsReview.length;
  const progress = Math.round((reviewed / cards.length) * 100);

  function grade(next: "mastered" | "review") {
    const add = next === "mastered" ? setMastered : setNeedsReview;
    const remove = next === "mastered" ? setNeedsReview : setMastered;
    const id = card.id;
    remove((list) => list.filter((entry) => entry !== id));
    add((list) => (list.includes(id) ? list : [...list, id]));
    setFlipped(false);
    setIndex((value) => (value + 1) % cards.length);
  }

  function restart() {
    setIndex(0);
    setFlipped(false);
    setMastered([]);
    setNeedsReview([]);
  }

  return (
    <div className="space-y-5">
      <PreviewNote usedCount={cards.length} totalCount={aids.counts.full.flashcards} nounAr="بطاقة" />

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
          <span>
            البطاقة {Math.min(index + 1, cards.length)} من {cards.length}
          </span>
          <span className="flex gap-2">
            <Badge variant="outline" className="gap-1 border-emerald-500 text-emerald-600">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> أتقنتها: {mastered.length}
            </Badge>
            <Badge variant="outline" className="gap-1 border-amber-500 text-amber-600">
              <Undo2 className="h-3 w-3" aria-hidden="true" /> مراجعة: {needsReview.length}
            </Badge>
          </span>
        </div>
        <Progress value={progress} aria-label="تقدم مراجعة البطاقات" />
      </div>

      <button
        type="button"
        onClick={() => setFlipped((value) => !value)}
        aria-label={flipped ? "اضغط لعرض وجه البطاقة" : "اضغط لقلب البطاقة"}
        className="block min-h-44 w-full cursor-pointer rounded-2xl border-2 border-primary/40 bg-gradient-to-br from-card to-accent/60 p-8 text-center shadow-sm transition-transform active:scale-[0.99]"
      >
        {!flipped ? (
          <span className="space-y-3">
            <span className="block text-xs text-muted-foreground">اضغط لقلب البطاقة</span>
            <span className="block text-lg font-bold leading-9">{card.frontAr}</span>
          </span>
        ) : (
          <span className="space-y-3">
            <span className="block text-base leading-8">{card.backAr}</span>
            {card.termEn ? (
              <span className="block text-sm text-primary" dir="ltr">
                <Lightbulb className="mr-1 inline h-4 w-4" aria-hidden="true" />
                <bdi dir="ltr">{card.termEn}</bdi>
              </span>
            ) : null}
          </span>
        )}
      </button>

      {flipped ? (
        <div className="flex gap-3">
          <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700" onClick={() => grade("mastered")}>
            <CheckCircle2 className="ml-1 h-4 w-4" aria-hidden="true" /> أتقنتها
          </Button>
          <Button variant="outline" className="flex-1 border-amber-500 text-amber-700" onClick={() => grade("review")}>
            <Undo2 className="ml-1 h-4 w-4" aria-hidden="true" /> أحتاج مراجعة
          </Button>
        </div>
      ) : (
        <Button variant="secondary" className="w-full" onClick={() => setFlipped(true)}>
          اكشف الإجابة
        </Button>
      )}

      <Button variant="ghost" size="sm" className="mx-auto flex gap-1" onClick={restart}>
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> إعادة الجولة ({cards.length} بطاقة)
      </Button>
    </div>
  );
}
