import type { MetadataRoute } from "next";
import { siteUrlFor } from "@/core/security/site-url";

/**
 * Canonical robots.txt (Search + AI Discovery):
 *  - Public educational, certification, engineering, and free-tool pages are
 *    open to Googlebot, Bingbot, and major AI search/citation crawlers
 *    (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended).
 *  - APIs, admin console, and personal dashboards stay strictly disallowed.
 */
const PRIVATE_PATHS = ["/api/", "/admin", "/dashboard"];

const AI_AND_SEARCH_BOTS = [
  "Googlebot",
  "Bingbot",
  "GPTBot",
  "OAI-SearchBot",
  "ClaudeBot",
  "PerplexityBot",
  "Google-Extended",
] as const;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: PRIVATE_PATHS,
      },
      ...AI_AND_SEARCH_BOTS.map((userAgent) => ({
        userAgent,
        allow: "/",
        disallow: PRIVATE_PATHS,
      })),
    ],
    sitemap: siteUrlFor("/sitemap.xml"),
    host: siteUrlFor("/"),
  };
}
