"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import type { Flashcard } from "./flashcards-content";

/**
 * Active-recall engine for the CMRP flashcards studio. Mastery state lives in
 * an external store backed by localStorage and is consumed through
 * useSyncExternalStore — the canonical SSR-safe external-system pattern:
 * no setState inside effects (react-hooks/set-state-in-effect), hydration
 * reads the server snapshot then adopts persisted mastery after mount.
 * Cards marked "Mastered" leave the study cycle; "Review Again" re-enters the
 * card at the back of the queue (simple spaced-repetition loop). Storage
 * failures degrade gracefully to an in-memory session.
 */

const STORAGE_KEY = "m2y-cmrp-flashcards-progress";

export interface FlashcardsProgress {
  mastered: string[];
  review: string[];
  updatedAt: string;
}

interface FlashcardsStore {
  mastered: Set<string>;
  review: Set<string>;
  /** Session-only counter of cards the learner has judged (any verdict). */
  reviewed: number;
}

function readProgress(): FlashcardsProgress | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<FlashcardsProgress>;
    if (!Array.isArray(parsed.mastered) || !Array.isArray(parsed.review)) return null;
    return { mastered: parsed.mastered, review: parsed.review, updatedAt: parsed.updatedAt ?? "" };
  } catch {
    return null; // private mode / corrupted storage → fresh session.
  }
}

function writeProgress(progress: FlashcardsProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Persistence unavailable — in-memory store still works for this session.
  }
}

// ── External store (module-level, referentially stable between commits) ──

const EMPTY_STORE: FlashcardsStore = { mastered: new Set(), review: new Set(), reviewed: 0 };
let store: FlashcardsStore = EMPTY_STORE;
let hydrated = false;
const listeners = new Set<() => void>();

function notify(): void {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  // Adopt persisted mastery exactly once, on first subscribe (post-hydration).
  if (!hydrated) {
    hydrated = true;
    const stored = readProgress();
    if (stored) {
      store = { mastered: new Set(stored.mastered), review: new Set(stored.review), reviewed: 0 };
    }
  }
  listeners.add(listener);
  // Cross-tab sync: another tab changed mastery → re-read and notify.
  const onStorage = (): void => {
    const stored = readProgress();
    store = stored
      ? { mastered: new Set(stored.mastered), review: new Set(stored.review), reviewed: store.reviewed }
      : { mastered: new Set(), review: new Set(), reviewed: store.reviewed };
    notify();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getStoreSnapshot(): FlashcardsStore {
  return store;
}

function getServerSnapshot(): FlashcardsStore {
  return EMPTY_STORE;
}

function commitStore(next: Partial<FlashcardsStore>, persist: boolean): void {
  store = { ...store, ...next };
  if (persist) {
    writeProgress({
      mastered: [...store.mastered],
      review: [...store.review],
      updatedAt: new Date().toISOString(),
    });
  }
  notify();
}

// ── Hook ──

function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

export type PillarFilter = number | "all";
export type CategoryFilter = "all" | "kpi" | "concept";

export interface UseFlashcardsResult {
  remainingCount: number;
  current: Flashcard | null;
  masteredIds: Set<string>;
  reviewIds: Set<string>;
  reviewedCount: number;
  pillarFilter: PillarFilter;
  categoryFilter: CategoryFilter;
  setPillarFilter: (filter: PillarFilter) => void;
  setCategoryFilter: (filter: CategoryFilter) => void;
  markMastered: () => void;
  markReview: () => void;
  skipCard: () => void;
  resetProgress: () => void;
  reshuffle: () => void;
}

export function useFlashcards(cards: readonly Flashcard[]): UseFlashcardsResult {
  const mastery = useSyncExternalStore(subscribe, getStoreSnapshot, getServerSnapshot);
  const [pillarFilter, setPillarFilterState] = useState<PillarFilter>("all");
  const [categoryFilter, setCategoryFilterState] = useState<CategoryFilter>("all");
  // Deterministic initial order: identical on server and first client render
  // (no hydration mismatch). Event handlers shuffle from then on.
  const [queue, setQueue] = useState<string[]>(() => cards.map((card) => card.id));

  const filteredIds = useMemo(
    () =>
      cards
        .filter(
          (card) =>
            (pillarFilter === "all" || card.pillarIndex === pillarFilter) &&
            (categoryFilter === "all" || card.category === categoryFilter),
        )
        .map((card) => card.id),
    [cards, pillarFilter, categoryFilter],
  );

  // Derived at render: the study cycle is the queue minus mastered cards.
  const visibleQueue = useMemo(
    () => queue.filter((id) => !mastery.mastered.has(id)),
    [queue, mastery.mastered],
  );
  const current = useMemo(() => {
    const nextId = visibleQueue[0];
    return nextId ? (cards.find((card) => card.id === nextId) ?? null) : null;
  }, [cards, visibleQueue]);

  /** Rebuilds the study cycle for the active filters, shuffled, mastered out. */
  const rebuildQueue = useCallback(() => {
    setQueue(shuffle(filteredIds.filter((id) => !mastery.mastered.has(id))));
  }, [filteredIds, mastery.mastered]);

  const setPillarFilter = useCallback(
    (filter: PillarFilter) => {
      setPillarFilterState(filter);
      setQueue(shuffle(filteredIds.filter((id) => !mastery.mastered.has(id))));
    },
    [filteredIds, mastery.mastered],
  );

  const setCategoryFilter = useCallback(
    (filter: CategoryFilter) => {
      setCategoryFilterState(filter);
      setQueue(shuffle(filteredIds.filter((id) => !mastery.mastered.has(id))));
    },
    [filteredIds, mastery.mastered],
  );

  const markMastered = useCallback(() => {
    if (!current) return;
    const { id } = current;
    const nextMastered = new Set(mastery.mastered);
    nextMastered.add(id);
    const nextReview = new Set(mastery.review);
    nextReview.delete(id);
    commitStore(
      { mastered: nextMastered, review: nextReview, reviewed: mastery.reviewed + 1 },
      true,
    );
    setQueue((previous) => previous.filter((queuedId) => queuedId !== id));
  }, [current, mastery]);

  const markReview = useCallback(() => {
    if (!current) return;
    const { id } = current;
    const nextReview = new Set(mastery.review);
    nextReview.add(id);
    commitStore({ review: nextReview, reviewed: mastery.reviewed + 1 }, true);
    // Re-enter at the back of the queue (spaced repetition loop).
    setQueue((previous) => [...previous.filter((queuedId) => queuedId !== id), id]);
  }, [current, mastery]);

  const skipCard = useCallback(() => {
    if (!current) return;
    const { id } = current;
    commitStore({ reviewed: mastery.reviewed + 1 }, false);
    setQueue((previous) => [...previous.filter((queuedId) => queuedId !== id), id]);
  }, [current, mastery]);

  const resetProgress = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage failure; store reset still applies.
    }
    commitStore({ mastered: new Set(), review: new Set(), reviewed: 0 }, false);
    rebuildQueue();
  }, [rebuildQueue]);

  const reshuffle = useCallback(() => {
    setQueue((previous) => shuffle(previous));
  }, []);

  return {
    remainingCount: visibleQueue.length,
    current,
    masteredIds: mastery.mastered,
    reviewIds: mastery.review,
    reviewedCount: mastery.reviewed,
    pillarFilter,
    categoryFilter,
    setPillarFilter,
    setCategoryFilter,
    markMastered,
    markReview,
    skipCard,
    resetProgress,
    reshuffle,
  };
}
