/**
 * Canonical FSRS-4.5 spaced-repetition engine (pure, zero-dependency).
 *
 * The math is a faithful TypeScript port of the verified FSRS-4.5 reference
 * implementation (open-spaced-repetition ts-fsrs v3 line — DECAY −0.5,
 * FACTOR 19/81, the 17 canonical default parameters, difficulty mean
 * reversion, hard penalty / easy bonus, and the post-lapse stability
 * formula). No external packages: Constitution §2 (root deps stay frozen).
 *
 * Deliberate adaptation for self-study flashcard decks (documented, the only
 * deviation from Anki-facing ts-fsrs): there is no minute-level learning-step
 * queue. "Again" keeps the card due in ~5 minutes (re-show this session,
 * scheduledDays = 0, like ts-fsrs's again card) while Hard/Good/Easy graduate
 * with real FSRS intervals. All stability/difficulty/retrievability math is
 * the authentic FSRS-4.5 algorithm.
 */

export const FSRS_DECAY = -0.5;
export const FSRS_FACTOR = 19 / 81;

/** Canonical FSRS-4.5 default parameters w0..w16 (ts-fsrs v3 default_w). */
export const FSRS45_DEFAULT_PARAMETERS: readonly number[] = [
  0.5701, 1.4436, 4.1386, 10.9355, 5.1443, 1.2006, 0.8627, 0.0362, 1.629, 0.1342,
  1.0166, 2.1174, 0.0839, 0.3204, 1.4676, 0.219, 2.8237,
];

export const DEFAULT_REQUEST_RETENTION = 0.9;
export const DEFAULT_MAX_INTERVAL_DAYS = 36500;

const DAY_MS = 86_400_000;
/** ts-fsrs re-show delays: brand-new card Again → 1 min, reviewed card → 5 min. */
const AGAIN_RESHOW_MINUTES_NEW = 1;
const AGAIN_RESHOW_MINUTES_REVIEW = 5;
/** Stability (days) beyond which a reviewed card counts as mastered. */
export const MASTERY_STABILITY_DAYS = 21;

export type RecallRating = 1 | 2 | 3 | 4;

export type CardPhase = "new" | "review";

/** Serializable FSRS card state (plain JSON — safe for localStorage). */
export interface CardSrsState {
  phase: CardPhase;
  stability: number;
  difficulty: number;
  elapsedDays: number;
  scheduledDays: number;
  reps: number;
  lapses: number;
  /** ISO timestamp — the card becomes due at this instant. */
  dueAt: string;
  /** ISO timestamp of the last graded review (null until first review). */
  lastReviewAt: string | null;
}

export interface FsrsConfig {
  requestRetention: number;
  maxIntervalDays: number;
  parameters: readonly number[];
}

export const DEFAULT_FSRS_CONFIG: FsrsConfig = {
  requestRetention: DEFAULT_REQUEST_RETENTION,
  maxIntervalDays: DEFAULT_MAX_INTERVAL_DAYS,
  parameters: FSRS45_DEFAULT_PARAMETERS,
};

function round8(value: number): number {
  return Number(value.toFixed(8));
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** FSRS-4.5 memory retrievability: R(t,S) = (1 + FACTOR·t/S)^DECAY. */
export function forgettingCurve(elapsedDays: number, stability: number): number {
  if (stability <= 0) return 0;
  return round8(Math.pow(1 + FSRS_FACTOR * (elapsedDays / stability), FSRS_DECAY));
}

/** Interval modifier: I(r,S) = r^(1/DECAY) − 1)/FACTOR — exactly 1 at r=0.9. */
export function intervalModifierFor(requestRetention: number): number {
  if (requestRetention <= 0 || requestRetention > 1) {
    throw new Error("Request retention must be in (0,1].");
  }
  return round8((Math.pow(requestRetention, 1 / FSRS_DECAY) - 1) / FSRS_FACTOR);
}

/** Creates the pristine FSRS state for a brand-new card. */
export function createCardState(now: Date = new Date()): CardSrsState {
  return {
    phase: "new",
    stability: 0,
    difficulty: 0,
    elapsedDays: 0,
    scheduledDays: 0,
    reps: 0,
    lapses: 0,
    dueAt: now.toISOString(),
    lastReviewAt: null,
  };
}

function elapsedDaysSince(iso: string | null, now: Date): number {
  if (!iso) return 0;
  return Math.max(Math.floor((now.getTime() - new Date(iso).getTime()) / DAY_MS), 0);
}

function reschedule(now: Date, days: number, reshowMinutes: number): string {
  if (days > 0) return new Date(now.getTime() + days * DAY_MS).toISOString();
  return new Date(now.getTime() + reshowMinutes * 60_000).toISOString();
}

/**
 * Applies one graded recall to the card and returns the next FSRS state.
 * Ratings: 1 = Again, 2 = Hard, 3 = Good, 4 = Easy (FSRS convention).
 */
export function reviewCard(
  state: CardSrsState,
  rating: RecallRating,
  now: Date = new Date(),
  config: FsrsConfig = DEFAULT_FSRS_CONFIG,
): CardSrsState {
  const w = config.parameters;
  const elapsedDays = elapsedDaysSince(state.lastReviewAt, now);
  const reps = state.reps + 1;

  if (state.phase === "new") {
    const stability = Math.max(w[rating - 1] ?? 0.1, 0.1);
    const difficulty = round8(clamp(w[4] - (rating - 3) * w[5], 1, 10));
    if (rating === 1) {
      return {
        phase: "review",
        stability: round8(stability),
        difficulty,
        elapsedDays,
        scheduledDays: 0,
        reps,
        lapses: 0,
        dueAt: reschedule(now, 0, AGAIN_RESHOW_MINUTES_NEW),
        lastReviewAt: now.toISOString(),
      };
    }
    const scheduledDays = nextIntervalDays(stability, config);
    return {
      phase: "review",
      stability: round8(stability),
      difficulty,
      elapsedDays,
      scheduledDays,
      reps,
      lapses: 0,
      dueAt: reschedule(now, scheduledDays, AGAIN_RESHOW_MINUTES_NEW),
      lastReviewAt: now.toISOString(),
    };
  }

  const retrievability = forgettingCurve(elapsedDays, state.stability);
  const difficulty = round8(clamp(meanReversion(w[4], state.difficulty - w[6] * (rating - 3), w), 1, 10));
  const stability =
    rating === 1
      ? nextForgetStability(state.difficulty, state.stability, retrievability, w)
      : nextRecallStability(state.difficulty, state.stability, retrievability, rating, w);
  const isLapse = rating === 1;
  const scheduledDays = isLapse ? 0 : nextIntervalDays(stability, config);
  return {
    phase: "review",
    stability: round8(stability),
    difficulty,
    elapsedDays,
    scheduledDays,
    reps,
    lapses: state.lapses + (isLapse && state.reps > 0 ? 1 : 0),
    dueAt: reschedule(now, scheduledDays, AGAIN_RESHOW_MINUTES_REVIEW),
    lastReviewAt: now.toISOString(),
  };
}

/** D' = w7·D0(4) + (1−w7)·(D − w6·(G−3)) — FSRS-4.5 difficulty mean reversion. */
function meanReversion(anchor: number, current: number, w: readonly number[]): number {
  return round8(w[7] * anchor + (1 - w[7]) * current);
}

/** S' = S·(1 + e^w8·(11−D)·S^−w9·(e^(w10·(1−R))−1)·hard·easy). */
function nextRecallStability(
  difficulty: number,
  stability: number,
  retrievability: number,
  rating: RecallRating,
  w: readonly number[],
): number {
  const hardPenalty = rating === 2 ? w[15] : 1;
  const easyBonus = rating === 4 ? w[16] : 1;
  return round8(
    stability *
      (1 +
        Math.exp(w[8]) *
          (11 - difficulty) *
          Math.pow(stability, -w[9]) *
          (Math.exp((1 - retrievability) * w[10]) - 1) *
          hardPenalty *
          easyBonus),
  );
}

/** S' = w11·D^−w12·((S+1)^w13 − 1)·e^(w14·(1−R)) — post-lapse stability. */
function nextForgetStability(
  difficulty: number,
  stability: number,
  retrievability: number,
  w: readonly number[],
): number {
  return round8(
    w[11] *
      Math.pow(difficulty, -w[12]) *
      (Math.pow(stability + 1, w[13]) - 1) *
      Math.exp((1 - retrievability) * w[14]),
  );
}

/** I(S) = clamp(round(S·modifier), 1, maxInterval) — modifier is 1 at r=0.9. */
export function nextIntervalDays(
  stability: number,
  config: FsrsConfig = DEFAULT_FSRS_CONFIG,
): number {
  const modifier = intervalModifierFor(config.requestRetention);
  return Math.min(Math.max(1, Math.round(stability * modifier)), config.maxIntervalDays);
}

/** Current retrievability of a card (null for never-reviewed cards). */
export function cardRetrievability(state: CardSrsState, now: Date = new Date()): number | null {
  if (state.phase === "new" || !state.lastReviewAt || state.stability <= 0) return null;
  return forgettingCurve(elapsedDaysSince(state.lastReviewAt, now), Math.round(state.stability));
}

/** Scheduled interval each rating would produce WITHOUT mutating the card. */
export function previewIntervals(
  state: CardSrsState,
  now: Date = new Date(),
  config: FsrsConfig = DEFAULT_FSRS_CONFIG,
): Record<RecallRating, number> {
  return {
    1: 0,
    2: previewScheduledDays(state, 2, now, config),
    3: previewScheduledDays(state, 3, now, config),
    4: previewScheduledDays(state, 4, now, config),
  };
}

function previewScheduledDays(
  state: CardSrsState,
  rating: RecallRating,
  now: Date,
  config: FsrsConfig,
): number {
  const next = reviewCard(state, rating, now, config);
  return next.scheduledDays;
}

/** Due-today helper: card is due when its dueAt instant has passed. */
export function isCardDue(state: CardSrsState, now: Date = new Date()): boolean {
  return new Date(state.dueAt).getTime() <= now.getTime();
}

/**
 * Orders a deck for study: due cards first (most overdue last-reviewed),
 * then never-reviewed cards, then cards scheduled for the future.
 */
export function orderDeckForStudy<T>(
  items: readonly T[],
  now: Date,
  getCard: (item: T) => CardSrsState,
): T[] {
  const due: Array<{ item: T; due: number }> = [];
  const fresh: T[] = [];
  const later: Array<{ item: T; due: number }> = [];
  for (const item of items) {
    const card = getCard(item);
    const dueMs = new Date(card.dueAt).getTime();
    if (card.phase === "new" || card.reps === 0) fresh.push(item);
    else if (dueMs <= now.getTime()) due.push({ item, due: dueMs });
    else later.push({ item, due: dueMs });
  }
  due.sort((a, b) => a.due - b.due);
  later.sort((a, b) => a.due - b.due);
  return [...due.map((entry) => entry.item), ...fresh, ...later.map((entry) => entry.item)];
}

/** Returns the reviewed items whose cards are due at (or before) `now`, most-due first. */
export function getDueCards<T>(
  items: readonly T[],
  now: Date,
  getCard: (item: T) => CardSrsState,
): T[] {
  return items
    .filter((item) => {
      const card = getCard(item);
      return card.phase !== "new" && card.reps > 0 && isCardDue(card, now);
    })
    .sort((a, b) => new Date(getCard(a).dueAt).getTime() - new Date(getCard(b).dueAt).getTime());
}

export interface MasteryStats {
  total: number;
  newCount: number;
  learningCount: number;
  /** Reviewed cards with stability ≥ MASTERY_STABILITY_DAYS (≈3 weeks out). */
  masteredCount: number;
  dueCount: number;
  masteryPercent: number;
  /** Mean retrievability over reviewed cards, 0-100 (null when all new). */
  averageRetrievability: number | null;
}

/** Aggregated mastery/due picture for a deck (pure — used by both UIs). */
export function getMasteryStats<T>(
  items: readonly T[],
  now: Date = new Date(),
  getCard: (item: T) => CardSrsState,
): MasteryStats {
  let newCount = 0;
  let learningCount = 0;
  let masteredCount = 0;
  let dueCount = 0;
  let retrievabilitySum = 0;
  let reviewedCount = 0;
  for (const item of items) {
    const card = getCard(item);
    if (card.phase === "new" || card.reps === 0) {
      newCount += 1;
      continue;
    }
    if (isCardDue(card, now)) dueCount += 1;
    if (card.stability >= MASTERY_STABILITY_DAYS) masteredCount += 1;
    else learningCount += 1;
    const retrievability = cardRetrievability(card, now);
    if (retrievability !== null) {
      retrievabilitySum += retrievability;
      reviewedCount += 1;
    }
  }
  const total = items.length;
  return {
    total,
    newCount,
    learningCount,
    masteredCount,
    dueCount,
    masteryPercent: total === 0 ? 0 : Math.round((masteredCount / total) * 100),
    averageRetrievability:
      reviewedCount === 0 ? null : Math.round((retrievabilitySum / reviewedCount) * 1000) / 10,
  };
}

/** Arabic interval label for the grade buttons («بعد دقائق» / «أيام» / «أشهر»). */
export function formatNextIntervalAr(days: number): string {
  if (days <= 0) return "بعد دقائق";
  if (days === 1) return "غداً";
  if (days === 2) return "بعد يومين";
  if (days < 30) return `بعد ${days} أيام`;
  if (days < 365) {
    const months = Math.max(1, Math.round(days / 30));
    return `بعد ${months} أشهر`;
  }
  const years = Math.max(1, Math.round(days / 365));
  return `بعد ${years} سنة`;
}
