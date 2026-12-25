/**
 * Canonical public site URL resolution (Wave W8-B — Constitution §4/§8).
 * Single source of truth for the absolute base URL used by robots.ts,
 * sitemap.ts and manifest.ts. The value is public (never a secret): it is
 * the marketing/production origin documented in docs/05-ARCHITECT-LOG.md §5
 * (m2y.net storefront on the single production VPS).
 */

/** Documented production origin (docs/05-ARCHITECT-LOG.md §5 hosting map). */
export const DEFAULT_SITE_URL = "https://m2y.net";

/** Env var consumed by deployments (deploy/docker-compose.prod.yml). */
export const SITE_URL_ENV_VAR = "NEXT_PUBLIC_SITE_URL";

/** Minimal env shape (avoids the strict ProcessEnv type that mandates NODE_ENV). */
export type SiteUrlEnv = Record<string, string | undefined>;

/**
 * Resolves the canonical absolute site URL.
 * - `override` (when provided) wins — keeps the function pure and testable.
 * - Otherwise the SITE_URL_ENV_VAR environment variable is used.
 * - Otherwise DEFAULT_SITE_URL applies.
 * Normalizes away trailing slashes and rejects non-http(s) values loudly
 * (Constitution §11: failure must be explicit, never silent).
 */
export function resolveSiteUrl(
  override?: string | null,
  env: SiteUrlEnv = process.env,
): string {
  const raw = (override ?? env[SITE_URL_ENV_VAR] ?? DEFAULT_SITE_URL).trim();
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(`${SITE_URL_ENV_VAR} is not a valid absolute URL: "${raw}"`);
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error(`${SITE_URL_ENV_VAR} must use http(s), got: "${parsed.protocol}"`);
  }
  return raw.replace(/\/+$/, "");
}

/** Joins the canonical site URL with an always-leading-slash path. */
export function siteUrlFor(path: string, env: SiteUrlEnv = process.env): string {
  const base = resolveSiteUrl(undefined, env);
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalized}`;
}
