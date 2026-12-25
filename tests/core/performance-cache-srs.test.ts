import { beforeAll, describe, expect, it, vi } from "vitest";
import type { UserRole } from "@prisma/client";
import { ContentCache, resetAllContentCachesForTests } from "@/core/cache/content-cache";
import { GET as productsGET } from "@/app/api/v1/products/route";
import { GET as curriculumGET } from "@/app/api/v1/school/curriculum/route";
import { GET as toolsGET } from "@/app/api/v1/engineering/tools/route";
import {
  createCardState,
  forgettingCurve,
  formatNextIntervalAr,
  getDueCards,
  getMasteryStats,
  intervalModifierFor,
  nextIntervalDays,
  orderDeckForStudy,
  previewIntervals,
  reviewCard,
  FSRS45_DEFAULT_PARAMETERS,
  type CardSrsState,
  type RecallRating,
} from "@/domains/certifications/spaced-repetition";
import { loadCmrpContent, cmrpContentCacheStats } from "@/domains/certifications/cmrp-content";
import {
  getMultiCertPack,
  multiCertContentCacheStats,
  resetMultiCertContentCacheForTests,
} from "@/domains/certifications/multi-cert-content";
import {
  getSchoolOverview,
  getSubjectCurriculum,
  curriculumCacheStats,
} from "@/domains/school/core/curriculum-service";
import { ensureSeedProducts } from "@/core/db/products";
import { createUser } from "@/core/db/users";
import { hashPassword } from "@/core/auth/password";
import { ensureTestDb } from "./helpers/test-db";
import { jsonRequest, sessionCookieFor, uniqueEmail } from "./helpers/http";

/**
 * Wave W9 acceptance tests: bounded LRU ContentCache (hits/misses/TTL/LRU),
 * CDN-safe Cache-Control on the strictly public GET APIs (and privacy-safe
 * no-store on the user-entitlement one), and the authentic FSRS-4.5 math.
 */

// ─────────────────────────── ContentCache (LRU + TTL + stats) ───────────────────────────

describe("ContentCache (bounded LRU + TTL)", () => {
  let clock = 1_000_000;
  const makeCache = () =>
    new ContentCache<string>({ name: "test-cache", maxEntries: 2, ttlMs: 1000, now: () => clock });

  it("counts hits vs misses and serves the loader value", () => {
    const cache = makeCache();
    const loader = vi.fn(() => "value-a");
    expect(cache.getOrLoad("a", loader)).toBe("value-a");
    expect(cache.getOrLoad("a", loader)).toBe("value-a");
    expect(loader).toHaveBeenCalledTimes(1);
    const stats = cache.stats();
    expect(stats.misses).toBe(1);
    expect(stats.hits).toBe(1);
    expect(stats.size).toBe(1);
    expect(stats.name).toBe("test-cache");
  });

  it("expires entries after the TTL and reloads them", () => {
    const cache = makeCache();
    const loader = vi.fn(() => "ttl-value");
    cache.getOrLoad("a", loader);
    clock += 1001; // past the 1000ms TTL
    cache.getOrLoad("a", loader);
    expect(loader).toHaveBeenCalledTimes(2);
    const stats = cache.stats();
    expect(stats.expirations).toBe(1);
    expect(stats.misses).toBe(2);
  });

  it("evicts the least-recently-used entry when maxEntries is exceeded", () => {
    const cache = makeCache();
    cache.getOrLoad("a", () => "A");
    cache.getOrLoad("b", () => "B");
    expect(cache.stats().size).toBe(2);
    cache.getOrLoad("c", () => "C"); // → evicts "a" (oldest touch)
    expect(cache.stats().size).toBe(2);
    expect(cache.stats().evictions).toBe(1);
    expect(cache.stats().hits).toBe(0);
    cache.getOrLoad("c", () => "C"); // c still cached (hit)
    cache.getOrLoad("b", () => "B"); // b still cached (hit)
    expect(cache.stats().hits).toBe(2);
    cache.getOrLoad("a", () => "A"); // a was evicted → miss + reload
    expect(cache.stats().misses).toBe(4);
  });

  it("never caches loader failures and supports invalidate(key?)", () => {
    const cache = makeCache();
    expect(() => cache.getOrLoad("boom", () => { throw new Error("disk gone"); })).toThrow("disk gone");
    expect(cache.stats().size).toBe(0);
    expect(cache.stats().misses).toBe(1);
    cache.getOrLoad("ok", () => "OK");
    cache.invalidate("ok");
    expect(cache.stats().size).toBe(0);
    cache.getOrLoad("ok", () => "OK2");
    cache.invalidate();
    expect(cache.stats().size).toBe(0);
  });

  it("resetAllContentCachesForTests clears every live cache instance", () => {
    const first = makeCache();
    const second = makeCache();
    first.getOrLoad("x", () => "X");
    second.getOrLoad("y", () => "Y");
    resetAllContentCachesForTests();
    expect(first.stats().size).toBe(0);
    expect(second.stats().size).toBe(0);
  });
});

// ─────────────────────────── Service cache integration ───────────────────────────

describe("Content services hit the in-memory cache", () => {
  it("cmrp-content: repeated loads are cache hits with bounded config", () => {
    resetAllContentCachesForTests();
    const first = loadCmrpContent();
    const second = loadCmrpContent();
    expect(second).toBe(first); // same object instance → zero re-parsing
    const stats = cmrpContentCacheStats();
    expect(stats.hits).toBe(1);
    expect(stats.misses).toBe(1);
    expect(stats.size).toBe(1);
    expect(stats.maxEntries).toBeGreaterThan(0);
    expect(stats.ttlMs).toBeGreaterThan(0);
  });

  it("curriculum-service: repeated subject loads are cache hits", () => {
    resetAllContentCachesForTests();
    const math = getSubjectCurriculum("math");
    expect(getSubjectCurriculum("math")).toBe(math);
    getSchoolOverview(); // iterates both subjects through the cache
    const stats = curriculumCacheStats();
    expect(stats.hits).toBeGreaterThanOrEqual(2);
    expect(stats.misses).toBe(2); // math + physics loaded exactly once
    expect(stats.size).toBe(2);
  });

  it("multi-cert-content: coming-soon slugs bypass cache while published packs hit ContentCache", () => {
    resetMultiCertContentCacheForTests();
    const spy = vi.spyOn(ContentCache.prototype, "getOrLoad");
    const missing = getMultiCertPack("__unpublished_pack__");
    expect(missing.status).toBe("coming-soon");
    expect(spy).not.toHaveBeenCalled(); // missing packs bypass the cache entirely
    expect(multiCertContentCacheStats().size).toBe(0);

    const first = getMultiCertPack("pmp");
    expect(first.status).toBe("ready");
    const second = getMultiCertPack("pmp");
    expect(second.status).toBe("ready");
    const stats = multiCertContentCacheStats();
    expect(stats.size).toBe(1);
    expect(stats.hits).toBeGreaterThanOrEqual(1);
    expect(stats.maxEntries).toBe(16);
    expect(stats.ttlMs).toBe(300_000);
    spy.mockRestore();
  });
});

// ─────────────────────────── CDN-safe Cache-Control headers ───────────────────────────

describe("Public API Cache-Control policy", () => {
  let studentCookie = "";

  beforeAll(async () => {
    ensureTestDb();
    await ensureSeedProducts();
    const email = uniqueEmail("w9-cache-user");
    const user = await createUser({
      email,
      passwordHash: await hashPassword("Str0ngPass!w9"),
      role: "STUDENT" as UserRole,
    });
    studentCookie = sessionCookieFor(user.id, email, "STUDENT" as UserRole);
  });

  it("school curriculum overview is strictly public (s-maxage + stale-while-revalidate)", async () => {
    const response = await curriculumGET();
    expect(response.status).toBe(200);
    const cacheControl = response.headers.get("cache-control") ?? "";
    expect(cacheControl).toContain("public");
    expect(cacheControl).toContain("s-maxage=300");
    expect(cacheControl).toContain("stale-while-revalidate=3600");
  });

  it("engineering tools registry is strictly public (s-maxage + stale-while-revalidate)", async () => {
    const response = await toolsGET(jsonRequest("http://localhost/api/v1/engineering/tools"));
    expect(response.status).toBe(200);
    const cacheControl = response.headers.get("cache-control") ?? "";
    expect(cacheControl).toContain("public");
    expect(cacheControl).toContain("s-maxage=300");
    expect(cacheControl).toContain("stale-while-revalidate=3600");
  });

  it("products: guests get the public catalog header, authenticated users get no-store", async () => {
    const guest = await productsGET(jsonRequest("http://localhost/api/v1/products"));
    expect(guest.status).toBe(200);
    const guestCache = guest.headers.get("cache-control") ?? "";
    expect(guestCache).toContain("public");
    expect(guestCache).toContain("s-maxage=300");
    expect(guestCache).toContain("stale-while-revalidate=3600");

    const authed = await productsGET(
      jsonRequest("http://localhost/api/v1/products", { cookie: studentCookie }),
    );
    expect(authed.status).toBe(200);
    const authedCache = authed.headers.get("cache-control") ?? "";
    expect(authedCache).toContain("private");
    expect(authedCache).toContain("no-store");
    expect(authedCache).not.toContain("s-maxage");
  });
});

// ─────────────────────────── FSRS-4.5 engine math ───────────────────────────

const BASE = new Date("2026-01-01T00:00:00.000Z");
const DAY_MS = 86_400_000;

function cardAt(card: CardSrsState | null, rating: RecallRating, daysAfterBase: number): CardSrsState {
  return reviewCard(card ?? createCardState(BASE), rating, new Date(BASE.getTime() + daysAfterBase * DAY_MS));
}

describe("FSRS-4.5 spaced repetition engine", () => {
  it("uses the canonical FSRS-4.5 constants and default parameters", () => {
    expect(FSRS45_DEFAULT_PARAMETERS).toHaveLength(17);
    expect(intervalModifierFor(0.9)).toBeCloseTo(1, 6); // r=0.9 → modifier exactly 1
    expect(() => intervalModifierFor(0)).toThrow(/retention/); // guarded range (0,1]
  });

  it("computes the forgetting curve with DECAY=-0.5 and FACTOR=19/81", () => {
    expect(forgettingCurve(0, 10)).toBe(1);
    expect(forgettingCurve(10, 10)).toBeCloseTo(Math.pow(1 + 19 / 81, -0.5), 6);
    expect(forgettingCurve(10, 10)).toBeLessThan(0.91);
  });

  it("initializes stability/difficulty from the canonical weights on first review", () => {
    const good = cardAt(null, 3, 0);
    expect(good.stability).toBe(FSRS45_DEFAULT_PARAMETERS[2]); // w2 = 4.1386
    expect(good.difficulty).toBeCloseTo(FSRS45_DEFAULT_PARAMETERS[4], 6); // D0(Good) = w4
    expect(good.scheduledDays).toBe(4); // round(4.1386 × modifier 1)
    expect(good.reps).toBe(1);
    expect(good.lapses).toBe(0);
    expect(good.phase).toBe("review");
    expect(new Date(good.dueAt).getTime() - BASE.getTime()).toBe(4 * DAY_MS);
  });

  it("scales first-review intervals by rating (Again/Hard/Good/Easy)", () => {
    const again = cardAt(null, 1, 0);
    expect(again.scheduledDays).toBe(0);
    expect(again.stability).toBe(FSRS45_DEFAULT_PARAMETERS[0]); // w0 = 0.5701
    expect(new Date(again.dueAt).getTime() - BASE.getTime()).toBe(60_000); // re-show in 1 min
    const good = cardAt(null, 3, 0);
    const hard = cardAt(null, 2, 0);
    const easy = cardAt(null, 4, 0);
    expect(hard.stability).toBe(FSRS45_DEFAULT_PARAMETERS[1]);
    expect(easy.stability).toBe(FSRS45_DEFAULT_PARAMETERS[3]); // w3 = 10.9355
    expect(nextIntervalDays(easy.stability)).toBe(11);
    expect(hard.scheduledDays).toBeLessThan(good.scheduledDays);
  });

  it("grows stability on successful recall with hard < good < easy ordering", () => {
    const good1 = cardAt(null, 3, 0); // S0 = 4.1386, 4 days out
    const secondBase = 4; // review exactly on the due date
    const hard2 = cardAt(good1, 2, secondBase);
    const good2 = cardAt(good1, 3, secondBase);
    const easy2 = cardAt(good1, 4, secondBase);
    expect(good2.stability).toBeGreaterThan(good1.stability);
    expect(hard2.stability).toBeLessThan(good2.stability);
    expect(easy2.stability).toBeGreaterThan(good2.stability);
    expect(hard2.difficulty).toBeGreaterThan(good2.difficulty); // Hard is more difficult
    expect(easy2.difficulty).toBeLessThan(good2.difficulty);
  });

  it("applies difficulty mean reversion toward the D0 anchor", () => {
    const easy1 = cardAt(null, 4, 0); // lowest initial difficulty
    const hardOnEasy = cardAt(easy1, 2, 2);
    const w = FSRS45_DEFAULT_PARAMETERS;
    const reverted = w[7] * w[4] + (1 - w[7]) * (easy1.difficulty + w[6]);
    expect(hardOnEasy.difficulty).toBeCloseTo(reverted, 6);
    expect(hardOnEasy.difficulty).toBeGreaterThan(easy1.difficulty);
  });

  it("records lapses and re-shows forgotten cards within minutes", () => {
    const good1 = cardAt(null, 3, 0);
    const lapsed = cardAt(good1, 1, 4);
    expect(lapsed.lapses).toBe(1);
    expect(lapsed.scheduledDays).toBe(0);
    expect(lapsed.stability).toBeLessThan(good1.stability); // post-lapse shrink
    expect(new Date(lapsed.dueAt).getTime() - (BASE.getTime() + 4 * DAY_MS)).toBe(5 * 60_000);
    const lapsedTwice = cardAt(lapsed, 1, 4);
    expect(lapsedTwice.lapses).toBe(2);
  });

  it("previews the interval each rating would produce without mutating state", () => {
    const good1 = cardAt(null, 3, 0);
    const previews = previewIntervals(good1, new Date(BASE.getTime() + 4 * DAY_MS));
    expect(previews[1]).toBe(0);
    expect(previews[2]).toBeLessThanOrEqual(previews[3]);
    expect(previews[3]).toBeLessThanOrEqual(previews[4]);
    const untouched = reviewCard(good1, 3, new Date(BASE.getTime() + 4 * DAY_MS));
    expect(untouched.scheduledDays).toBe(previews[3]); // preview matches real grading
  });

  it("orders the deck due-first and computes due/mastery stats", () => {
    const dueCard = cardAt(null, 3, 0); // due 4 days after BASE
    const laterCard = cardAt(null, 4, 0); // due 11 days after BASE
    const newCard = createCardState(BASE);
    const deck: Array<{ id: string; srs: CardSrsState }> = [
      { id: "later", srs: laterCard },
      { id: "new", srs: newCard },
      { id: "due", srs: dueCard },
    ];
    const now = new Date(BASE.getTime() + 5 * DAY_MS);
    expect(getDueCards(deck, now, (item) => item.srs).map((item) => item.id)).toEqual(["due"]);
    const ordered = orderDeckForStudy(deck, now, (item) => item.srs).map((item) => item.id);
    expect(ordered).toEqual(["due", "new", "later"]);

    const stats = getMasteryStats(deck, now, (item) => item.srs);
    expect(stats.total).toBe(3);
    expect(stats.newCount).toBe(1);
    expect(stats.dueCount).toBe(1);
    expect(stats.masteredCount).toBe(0);
    expect(stats.masteryPercent).toBe(0);
    expect(stats.averageRetrievability).not.toBeNull();
  });

  it("counts mastered cards once stability passes the 3-week horizon", () => {
    let card = cardAt(null, 4, 0); // S0 Easy = 10.9355 → 11 days
    card = reviewCard(card, 4, new Date(BASE.getTime() + 11 * DAY_MS)); // easy again → S grows
    card = reviewCard(card, 3, new Date(card.dueAt)); // graduate further
    const stats = getMasteryStats([{ id: "m1", srs: card }], new Date(card.dueAt), (item) => item.srs);
    expect(card.stability).toBeGreaterThanOrEqual(21);
    expect(stats.masteredCount).toBe(1);
    expect(stats.masteryPercent).toBe(100);
    const allNew = getMasteryStats([{ id: "n1", srs: createCardState(BASE) }], BASE, (item) => item.srs);
    expect(allNew.averageRetrievability).toBeNull();
  });

  it("formats next intervals in Arabic for the grade buttons", () => {
    expect(formatNextIntervalAr(0)).toBe("بعد دقائق");
    expect(formatNextIntervalAr(1)).toBe("غداً");
    expect(formatNextIntervalAr(2)).toBe("بعد يومين");
    expect(formatNextIntervalAr(7)).toBe("بعد 7 أيام");
    expect(formatNextIntervalAr(60)).toBe("بعد 2 أشهر");
  });
});
