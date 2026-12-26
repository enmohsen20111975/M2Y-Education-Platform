"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { isNavActive, type NavPortalPlan } from "./nav-model";
import { portalCopyOf, type PortalCopyExtension } from "@/lib/i18n-copy-ar";
import { useLocale } from "./locale-provider";

/**
 * Desktop portal menu (Wave UX-2 + S1-Brave IA): an accessible disclosure
 * for one commercial pillar. Labels/taglines resolve through per-portal key
 * maps; colors come from static per-portal accent maps so Tailwind can see
 * every class — no dynamic class construction.
 */

type PortalKey = keyof PortalCopyExtension["portals"];

const PORTAL_LABEL_KEY: Record<NavPortalPlan["id"], PortalKey> = {
  engineers: "engineers",
  school: "school",
  free: "freeTools",
};

const PORTAL_TAGLINE_KEY: Record<NavPortalPlan["id"], PortalKey> = {
  engineers: "engineersTagline",
  school: "schoolTagline",
  free: "freeToolsTagline",
};

const PORTAL_ACCENT: Record<
  NavPortalPlan["id"],
  { dot: string; panel: string; triggerActive: string; itemDot: string; itemHover: string }
> = {
  engineers: {
    dot: "bg-sector-eng",
    panel: "border-sector-eng-border",
    triggerActive: "bg-sector-eng-soft text-sector-eng-strong",
    itemDot: "bg-sector-eng",
    itemHover: "hover:bg-sector-eng-soft hover:text-sector-eng-strong",
  },
  school: {
    dot: "bg-sector-school",
    panel: "border-sector-school-border",
    triggerActive: "bg-sector-school-soft text-sector-school-strong",
    itemDot: "bg-sector-school",
    itemHover: "hover:bg-sector-school-soft hover:text-sector-school-strong",
  },
  free: {
    dot: "bg-sector-free",
    panel: "border-sector-free-border",
    triggerActive: "bg-sector-free-soft text-sector-free-strong",
    itemDot: "bg-sector-free",
    itemHover: "hover:bg-sector-free-soft hover:text-sector-free-strong",
  },
};

interface PortalMenuProps {
  portal: NavPortalPlan;
  pathname: string | null;
}

export function PortalMenu({ portal, pathname }: PortalMenuProps) {
  const { copy } = useLocale();
  const ext = portalCopyOf(copy);
  const accent = PORTAL_ACCENT[portal.id];
  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const portalActive = portal.children.some((child) => isNavActive(child.href, pathname));

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-sm transition-colors",
          portalActive
            ? cn("font-semibold", accent.triggerActive)
            : "font-medium text-foreground/80 hover:bg-accent hover:text-accent-foreground",
        )}
      >
        <span className={cn("h-1.5 w-1.5 rounded-full", accent.dot)} aria-hidden="true" />
        <span>{ext.portals[PORTAL_LABEL_KEY[portal.id]]}</span>
        <ChevronDown
          className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>
      {open ? (
        <div
          role="menu"
          aria-label={ext.portals[PORTAL_LABEL_KEY[portal.id]]}
          className={cn(
            "absolute top-full start-0 z-50 mt-2 w-80 rounded-xl border bg-popover p-2 shadow-lg",
            accent.panel,
          )}
        >
          <p className="px-3 pb-2 pt-1 text-xs leading-relaxed text-muted-foreground">
            {ext.portals[PORTAL_TAGLINE_KEY[portal.id]]}
          </p>
          {portal.children.map((child) => (
            <Link
              key={child.href}
              role="menuitem"
              href={child.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                accent.itemHover,
                isNavActive(child.href, pathname) ? accent.triggerActive : "text-foreground/85",
              )}
            >
              <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", accent.itemDot)} aria-hidden="true" />
              <span>{ext.portals[child.key]}</span>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
