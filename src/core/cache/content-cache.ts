/**
 * Bounded, TTL-aware LRU in-memory content cache (Constitution §8: this is a
 * pure in-process cache for immutable content packs — never user data, never
 * a database substitute). Purpose: thousands of concurrent users must not
 * trigger repeated disk reads for the same large JSON content packs; the
 * first request loads from disk, every subsequent request is served from RAM.
 *
 * - LRU eviction when `maxEntries` is exceeded (oldest-touched key evicted).
 * - Per-entry TTL: expired entries are dropped (counted as expirations).
 * - Loader failures are never cached — broken content stays loud (loud-fail
 *   rule) and the next call retries the load.
 * - `now` is injectable so tests stay 100% deterministic.
 */

export interface ContentCacheOptions {
  /** Diagnostics label surfaced in stats() (e.g. "multi-cert-packs"). */
  name: string;
  /** Maximum live entries; the least-recently-used entry is evicted first. */
  maxEntries?: number;
  /** Time-to-live per entry in milliseconds. */
  ttlMs?: number;
  /** Injectable clock for deterministic tests. */
  now?: () => number;
}

export interface ContentCacheStats {
  name: string;
  hits: number;
  misses: number;
  evictions: number;
  expirations: number;
  size: number;
  maxEntries: number;
  ttlMs: number;
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const DEFAULT_MAX_ENTRIES = 32;
const DEFAULT_TTL_MS = 5 * 60 * 1000; // aligns with the public CDN s-maxage=300

/** Every live cache instance, for the deterministic test reset helper. */
const liveCaches = new Set<ContentCache<unknown>>();

export class ContentCache<T> {
  private readonly entries = new Map<string, CacheEntry<T>>();
  private hits = 0;
  private misses = 0;
  private evictions = 0;
  private expirations = 0;
  readonly maxEntries: number;
  readonly ttlMs: number;

  constructor(private readonly options: ContentCacheOptions) {
    this.maxEntries = Math.max(1, options.maxEntries ?? DEFAULT_MAX_ENTRIES);
    this.ttlMs = Math.max(1, options.ttlMs ?? DEFAULT_TTL_MS);
    liveCaches.add(this as ContentCache<unknown>);
  }

  private clock(): number {
    return this.options.now ? this.options.now() : Date.now();
  }

  /**
   * Returns the cached value for `key`, or runs `loader` once (disk read /
   * validation), stores the result, and returns it. Access refreshes LRU
   * order; expired entries are reloaded transparently.
   */
  getOrLoad(key: string, loader: () => T): T {
    const now = this.clock();
    const existing = this.entries.get(key);
    if (existing) {
      if (existing.expiresAt > now) {
        this.hits += 1;
        // Refresh LRU order (most-recently-used = last inserted in the Map).
        this.entries.delete(key);
        this.entries.set(key, existing);
        return existing.value;
      }
      this.entries.delete(key);
      this.expirations += 1;
    }
    this.misses += 1;
    const value = loader();
    this.entries.set(key, { value, expiresAt: now + this.ttlMs });
    while (this.entries.size > this.maxEntries) {
      const oldestKey = this.entries.keys().next().value;
      if (oldestKey === undefined) break;
      this.entries.delete(oldestKey);
      this.evictions += 1;
    }
    return value;
  }

  /** Drops one key, or the whole cache when no key is given. */
  invalidate(key?: string): void {
    if (key === undefined) this.entries.clear();
    else this.entries.delete(key);
  }

  /** Alias of invalidate() with no key — the test-reset contract. */
  clear(): void {
    this.entries.clear();
  }

  stats(): ContentCacheStats {
    return {
      name: this.options.name,
      hits: this.hits,
      misses: this.misses,
      evictions: this.evictions,
      expirations: this.expirations,
      size: this.entries.size,
      maxEntries: this.maxEntries,
      ttlMs: this.ttlMs,
    };
  }
}

/** Deterministic test helper: clears every cache created in this process. */
export function resetAllContentCachesForTests(): void {
  for (const cache of liveCaches) cache.clear();
}
