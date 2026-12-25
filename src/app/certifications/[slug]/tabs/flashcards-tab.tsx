"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { Brain, CheckCircle2, Lightbulb, RotateCcw, Timer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { MultiCertStudyAidsPayload } from "@/app/api/v1/certifications/[slug]/payload-types";
import {
  createCardState,
  formatNextIntervalAr,
  getMasteryStats,
  orderDeckForStudy,
  previewIntervals,
  reviewCard,
  type CardSrsState,
  type RecallRating,
} from "@/domains/certifications/spaced-repetition";
import { PreviewNote } from "./preview-note";

/**
 * FSRS-4.5 flashcard study deck (Wave W9): authentic spaced repetition with
 * the 4 Arabic recall grades «نسيتها / صعبة / جيدة / سهلة», next-interval
 * previews, a due-today counter and mastery progress. Scheduling state is
 * pure client data persisted in localStorage per certification slug through
 * an SSR-safe external store (no setState-in-effects, hydration-safe).
 */

const EMPTY_SRS: Record<string, CardSrsState> = Object.freeze({});

interface StoredSrsState {
  version: 1;
  srs: Record<string, CardSrsState>;
  updatedAt: string;
}

class DeckSrsStore {
  private listeners = new Set<() => void>();
  private snapshot: Record<string, CardSrsState> = EMPTY_SRS;
  private hydrated = false;

  constructor(private readonly storageKey: string) {}

  private readStorage(): Record<string, CardSrsState> {
    try {
      const raw = window.localStorage.getItem(this.storageKey);
      if (!raw) return EMPTY_SRS;
      const parsed = JSON.parse(raw) as Partial<StoredSrsState>;
      if (parsed.version !== 1 || !parsed.srs || typeof parsed.srs !== "object") return EMPTY_SRS;
      return parsed.srs;
    } catch {
      return EMPTY_SRS; // private mode / corrupted storage → fresh schedule.
    }
  }

  private persist(): void {
    try {
      const payload: StoredSrsState = {
        version: 1,
        srs: this.snapshot,
        updatedAt: new Date().toISOString(),
      };
      window.localStorage.setItem(this.storageKey, JSON.stringify(payload));
    } catch {
      // Persistence unavailable — this session still schedules in memory.
    }
  }

  subscribe = (listener: () => void): (() => void) => {
    if (!this.hydrated) {
      this.hydrated = true;
      this.snapshot = this.readStorage();
    }
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = (): Record<string, CardSrsState> => this.snapshot;

  getServerSnapshot = (): Record<string, CardSrsState> => EMPTY_SRS;

  private commit(next: Record<string, CardSrsState>): void {
    this.snapshot = next;
    this.persist();
    for (const listener of this.listeners) listener();
  }

  grade = (cardId: string, rating: RecallRating): void => {
    const current = this.snapshot[cardId] ?? createCardState();
    this.commit({ ...this.snapshot, [cardId]: reviewCard(current, rating) });
  };

  reset = (): void => {
    try {
      window.localStorage.removeItem(this.storageKey);
    } catch {
      // ignore storage failure; the in-memory reset still applies.
    }
    this.commit(EMPTY_SRS);
  };
}

const stores = new Map<string, DeckSrsStore>();

function getStore(slug: string): DeckSrsStore {
  let store = stores.get(slug);
  if (!store) {
    store = new DeckSrsStore(`m2y-srs-certifications-${slug}`);
    stores.set(slug, store);
  }
  return store;
}

const RATING_META: Array<{ rating: RecallRating; label: string; className: string }> = [
  { rating: 1, label: "نسيتها", className: "bg-red-600 hover:bg-red-700 text-white" },
  { rating: 2, label: "صعبة", className: "border-amber-500 text-amber-700 hover:bg-amber-50" },
  { rating: 3, label: "جيدة", className: "bg-emerald-600 hover:bg-emerald-700 text-white" },
  { rating: 4, label: "سهلة", className: "border-sky-500 text-sky-700 hover:bg-sky-50" },
];

export function FlashcardsTab({ aids }: { aids: MultiCertStudyAidsPayload }) {
  const cards = aids.flashcards;
  const pathname = usePathname();
  const slug = pathname.split("/")[2] ?? "unknown";
  const store = getStore(slug);
  const srs = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  const [flipped, setFlipped] = useState(false);
  const [sessionGraded, setSessionGraded] = useState(0);
  // Study clock: refreshed on every graded card (event handler, no effects).
  const [now, setNow] = useState(() => new Date());
  const getCard = useMemo(() => (id: string) => srs[id] ?? createCardState(now), [srs, now]);
  const deck = useMemo(() => orderDeckForStudy(cards, now, (card) => getCard(card.id)), [cards, now, getCard]);
  const stats = useMemo(() => getMasteryStats(cards, now, (card) => getCard(card.id)), [cards, now, getCard]);
  const current = deck[0] ?? null;
  const previews = useMemo(
    () => (current ? previewIntervals(getCard(current.id), now) : null),
    [current, getCard, now],
  );

  if (cards.length === 0) {
    return (
      <p className="rounded-xl border border-border bg-muted/40 p-6 text-center text-sm text-muted-foreground">
        لا توجد بطاقات مراجعة في هذه الحزمة بعد.
      </p>
    );
  }

  function grade(rating: RecallRating) {
    if (!current) return;
    store.grade(current.id, rating);
    setFlipped(false);
    setSessionGraded((value) => value + 1);
    setNow(new Date());
  }

  function restart() {
    store.reset();
    setFlipped(false);
    setSessionGraded(0);
    setNow(new Date());
  }

  return (
    <div className="space-y-5">
      <PreviewNote usedCount={cards.length} totalCount={aids.counts.full.flashcards} nounAr="بطاقة" />

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
          <span className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="gap-1 border-amber-500 text-amber-600">
              <Timer className="h-3 w-3" aria-hidden="true" /> مستحقة الآن: {stats.dueCount}
            </Badge>
            <Badge variant="outline" className="gap-1 border-emerald-500 text-emerald-600">
              <Brain className="h-3 w-3" aria-hidden="true" /> أتقنتها: {stats.masteredCount}/{stats.total}
            </Badge>
            {sessionGraded > 0 ? <span>مراجعات هذه الجلسة: {sessionGraded}</span> : null}
          </span>
        </div>
        <Progress value={stats.masteryPercent} aria-label="نسبة إتقان البطاقات" />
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
            <span className="block text-lg font-bold leading-9">{current?.frontAr}</span>
          </span>
        ) : (
          <span className="space-y-3">
            <span className="block text-base leading-8">{current?.backAr}</span>
            {current?.termEn ? (
              <span className="block text-sm text-primary" dir="ltr">
                <Lightbulb className="mr-1 inline h-4 w-4" aria-hidden="true" />
                <bdi dir="ltr">{current.termEn}</bdi>
              </span>
            ) : null}
          </span>
        )}
      </button>

      {flipped && current ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {RATING_META.map((meta) => (
            <Button
              key={meta.rating}
              variant={meta.rating === 2 || meta.rating === 4 ? "outline" : "default"}
              className={`flex h-auto flex-col gap-0.5 px-2 py-2 ${meta.className}`}
              onClick={() => grade(meta.rating)}
            >
              <span className="text-sm font-bold">{meta.label}</span>
              <span className="text-[11px] font-normal opacity-90">
                {previews ? formatNextIntervalAr(previews[meta.rating]) : ""}
              </span>
            </Button>
          ))}
        </div>
      ) : (
        <Button variant="secondary" className="w-full" onClick={() => setFlipped(true)} disabled={!current}>
          اكشف الإجابة ثم قيّم تذكرك
        </Button>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
          جدولة FSRS-4.5 ذكية محفوظة على جهازك لهذه الشهادة
        </span>
        <Button variant="ghost" size="sm" className="gap-1" onClick={restart}>
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          تصفير الجدولة ({cards.length} بطاقة)
        </Button>
      </div>
    </div>
  );
}
