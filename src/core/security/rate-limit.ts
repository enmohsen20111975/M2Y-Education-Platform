/**
 * Dependency-free in-memory sliding-window rate limiter (Wave W8-B).
 * Ready for auth/public API routes: callers pass a stable key (e.g. ip+route)
 * and a { limit, windowMs } policy; the window slides so bursts near the edge
 * are handled fairly (unlike fixed buckets). Zero dependencies, zero timers —
 * pruning happens lazily on access (Constitution: no new npm packages).
 *
 * Scope note: single-process store. Correct for the documented lightweight
 * single-VPS deployment (docs/05-ARCHITECT-LOG.md §5). If horizontal scaling
 * ever lands, this module is the only place to swap the backing store.
 */

export interface RateLimitOptions {
  /** Maximum hits allowed inside any windowMs-long sliding window. */
  limit: number;
  /** Sliding window length in milliseconds (must be > 0). */
  windowMs: number;
}

export interface RateLimitResult {
  /** Whether the hit is allowed under the policy. */
  allowed: boolean;
  /** Echoed policy limit (for headers/logging). */
  limit: number;
  /** Hits remaining inside the current window after this call. */
  remaining: number;
  /** Milliseconds until the oldest in-window hit expires (0 when allowed). */
  retryAfterMs: number;
}

/** Hard cap on tracked keys so abusive traffic cannot grow the map forever. */
const MAX_TRACKED_KEYS = 10_000;

/** key → ascending timestamps (ms) of hits inside the current window. */
const HITS_BY_KEY = new Map<string, number[]>();

function assertOptions(options: RateLimitOptions): void {
  if (!Number.isFinite(options.limit) || options.limit < 1) {
    throw new Error(`rate-limit: limit must be a finite integer >= 1 (got ${options.limit})`);
  }
  if (!Number.isFinite(options.windowMs) || options.windowMs <= 0) {
    throw new Error(`rate-limit: windowMs must be a finite number > 0 (got ${options.windowMs})`);
  }
}

/** Drops timestamps strictly older than the sliding window start. */
function pruneWindow(timestamps: number[], windowStart: number): number[] {
  let firstAlive = 0;
  while (firstAlive < timestamps.length && timestamps[firstAlive] <= windowStart) {
    firstAlive += 1;
  }
  return firstAlive === 0 ? timestamps : timestamps.slice(firstAlive);
}

/**
 * Deletes fully-expired keys, then — if still above the cap — evicts the
 * oldest-inserted keys (Map preserves insertion order) to bound memory.
 */
function enforceStoreCap(now: number, maxKeys: number = MAX_TRACKED_KEYS): void {
  if (HITS_BY_KEY.size <= maxKeys) return;
  for (const [key, timestamps] of HITS_BY_KEY) {
    if (timestamps.length === 0 || timestamps[timestamps.length - 1] <= now) {
      HITS_BY_KEY.delete(key);
    }
    if (HITS_BY_KEY.size <= maxKeys) return;
  }
  while (HITS_BY_KEY.size > maxKeys) {
    const oldestKey = HITS_BY_KEY.keys().next().value;
    if (oldestKey === undefined) return;
    HITS_BY_KEY.delete(oldestKey);
  }
}

/**
 * Records one hit for `key` and returns the sliding-window verdict.
 * `now` is injectable for deterministic tests (defaults to Date.now()).
 */
export function checkRateLimit(
  key: string,
  options: RateLimitOptions,
  now: number = Date.now(),
): RateLimitResult {
  assertOptions(options);
  if (key.length === 0) {
    throw new Error("rate-limit: key must be a non-empty string");
  }

  const windowStart = now - options.windowMs;
  const alive = pruneWindow(HITS_BY_KEY.get(key) ?? [], windowStart);

  if (alive.length >= options.limit) {
    HITS_BY_KEY.set(key, alive);
    const oldestAlive = alive[0];
    return {
      allowed: false,
      limit: options.limit,
      remaining: 0,
      retryAfterMs: Math.max(1, oldestAlive + options.windowMs - now),
    };
  }

  alive.push(now);
  HITS_BY_KEY.set(key, alive);
  enforceStoreCap(now);
  return {
    allowed: true,
    limit: options.limit,
    remaining: options.limit - alive.length,
    retryAfterMs: 0,
  };
}

/** Clears one key's history (admin/debug reset — e.g. after manual review). */
export function resetRateLimit(key: string): void {
  HITS_BY_KEY.delete(key);
}

/** Clears all tracked keys (test isolation / operational reset). */
export function clearRateLimits(): void {
  HITS_BY_KEY.clear();
}
