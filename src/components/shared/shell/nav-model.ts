import type { PortalCopyExtension } from "@/lib/i18n-copy-ar";

/**
 * Pure navigation model (Wave UX-2 + Wave S1-Brave IA). Constitution §4: one
 * canonical nav source. No React, no DOM, no fetch: fully unit-testable in
 * node. The NavBar, PortalMenu, MobileNavDrawer and ShellFooter all render
 * from this model, so portal separation and the SUPER_ADMIN gating of
 * `/admin` are enforced in ONE place.
 */

type PortalKey = keyof PortalCopyExtension["portals"];

/** A nav destination; the label resolves from `copy.portals[key]`. */
export interface NavDestination {
  key: PortalKey;
  href: string;
}

export type PortalId = "engineers" | "school" | "free";

/** A commercial pillar that opens a small menu of its own destinations. */
export interface NavPortalPlan {
  id: PortalId;
  /** Destination when the pillar itself is clicked (top child). */
  href: string;
  children: readonly NavDestination[];
}

/**
 * The three color-coded commercial pillars (Wave S1-Brave IA): every real
 * platform wing is a first-class destination — the 7 engineer wings, the
 * 3 high-school wings, and the free-tools hub with all 4 browser-native
 * tools. `/dashboard` + `/admin` are session-gated — they are NOT part of
 * the always-visible portal data, so `/admin` can never leak by accident.
 */
export const NAV_PORTALS: readonly NavPortalPlan[] = [
  {
    id: "engineers",
    href: "/certifications",
    children: [
      { key: "certifications", href: "/certifications" },
      { key: "calculators", href: "/engineering" },
      { key: "pipelines", href: "/engineering/pipelines" },
      { key: "equations", href: "/engineering/equations" },
      { key: "scientific", href: "/engineering/scientific" },
      { key: "simulators", href: "/engineering/simulators" },
      { key: "academy", href: "/engineering/academy" },
    ],
  },
  {
    id: "school",
    href: "/school",
    children: [
      { key: "curriculum", href: "/school" },
      { key: "videos", href: "/school/videos" },
      { key: "labs", href: "/school/labs" },
    ],
  },
  {
    id: "free",
    href: "/free-tools",
    children: [
      { key: "freeTools", href: "/free-tools" },
      { key: "dataAnalyzer", href: "/free-tools/data-analyzer" },
      { key: "pdfStudio", href: "/free-tools/pdf" },
      { key: "diagramStudio", href: "/free-tools/diagram-studio" },
      { key: "reportBuilder", href: "/free-tools/report-builder" },
    ],
  },
] as const;

export const FREE_TOOLS_LINK: NavDestination = { key: "freeTools", href: "/free-tools" };
export const DASHBOARD_LINK: NavDestination = { key: "myDashboard", href: "/dashboard" };
export const ADMIN_LINK: NavDestination = { key: "adminPanel", href: "/admin" };

/** SUPER_ADMIN is the only role that may ever see the `/admin` entry (server side still re-checks). */
export function isSuperAdmin(role: string | null | undefined): boolean {
  return role === "SUPER_ADMIN";
}

export interface PrimaryNavPlan {
  portals: readonly NavPortalPlan[];
  freeTools: NavDestination;
  /** «لوحتي» — rendered prominently only for an authenticated session. */
  showDashboard: boolean;
  /** `/admin` — rendered ONLY when the session user role is SUPER_ADMIN. */
  showAdmin: boolean;
}

/**
 * Derives the visible nav structure from the session state returned by
 * `/api/v1/auth/me`. Unknown/legacy roles (`USER`, …) and learners
 * (`STUDENT`) are treated as non-admin — visibility is deny-by-default.
 */
export function planPrimaryNav(signedIn: boolean, role: string | null | undefined): PrimaryNavPlan {
  return {
    portals: NAV_PORTALS,
    freeTools: FREE_TOOLS_LINK,
    showDashboard: signedIn,
    showAdmin: signedIn && isSuperAdmin(role),
  };
}

/**
 * Active-route check with path-boundary semantics (fixes the previous
 * `startsWith` glitch where `/school` also matched hypothetical sibling
 * prefixes). `/` is active only on the exact home route.
 */
export function isNavActive(href: string, pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
