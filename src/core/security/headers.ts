/**
 * Canonical production security headers (Wave W8-B — Constitution §8: one
 * canonical definition, consumed by next.config.ts and verified by tests).
 * Header values follow OWASP secure-defaults guidance for a TLS-served,
 * framed-by-nobody educational platform. Zero dependencies.
 */

export interface SecurityHeader {
  key: string;
  value: string;
}

/**
 * Applied by next.config.ts to every route (`/:path*`).
 * - X-Content-Type-Options: stops MIME sniffing of user content.
 * - X-Frame-Options: DENY — the platform must never be iframed elsewhere.
 * - Referrer-Policy: keeps full URLs inside the origin only.
 * - Permissions-Policy: disables powerful features the platform never uses.
 * - Strict-Transport-Security: 2 years, subdomains, preload-ready (TLS only).
 */
export const SECURITY_HEADERS: readonly SecurityHeader[] = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
] as const;

/** Header names that MUST be present for a production-hardened deployment. */
export const REQUIRED_SECURITY_HEADER_NAMES: readonly string[] = [
  "X-Content-Type-Options",
  "X-Frame-Options",
  "Referrer-Policy",
  "Permissions-Policy",
  "Strict-Transport-Security",
] as const;
