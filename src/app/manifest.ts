import type { MetadataRoute } from "next";

/**
 * PWA/SEO web manifest (Wave W8-B). Arabic-first metadata mirrors the root
 * layout (lang="ar", dir="rtl"). Icons are intentionally omitted until an
 * approved brand asset lands in the allowed scope (tracked in the runbook);
 * the manifest stays valid without them.
 */

/** Approximation of the design-system primary token (globals.css, oklch hue 160). */
const THEME_COLOR = "#17855c";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "M2Y Education Platform — منصة M2Y التعليمية",
    short_name: "M2Y",
    description:
      "منصة واحدة للشهادات المهنية (CMRP) والأدوات الهندسية ومنهج الثانوية العلمية بالعربية والإنجليزية.",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    lang: "ar",
    dir: "rtl",
    background_color: "#ffffff",
    theme_color: THEME_COLOR,
    categories: ["education", "productivity"],
    icons: [
      {
        src: "/m2y-logo.jpg",
        sizes: "1024x1024",
        type: "image/jpeg",
        purpose: "any",
      },
    ],
  };
}
