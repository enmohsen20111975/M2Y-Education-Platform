import type { MetadataRoute } from "next";
import { siteUrlFor } from "@/core/security/site-url";

/**
 * Canonical robots.txt (Wave W8-B): public marketing pages are crawlable,
 * while APIs, the admin console and personal dashboards stay out of search
 * indexes (Constitution §9 — no admin/paid surface in client-visible metadata).
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/admin", "/dashboard"],
      },
    ],
    sitemap: siteUrlFor("/sitemap.xml"),
    host: siteUrlFor("/"),
  };
}
