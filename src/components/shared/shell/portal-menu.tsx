"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { isNavActive, type NavPortalPlan } from "./nav-model";
import { portalCopyOf } from "@/lib/i18n-copy-ar";
import { useLocale } from "./locale-provider";

/**
 * Desktop portal menu (Wave UX-2): an accessible disclosure for one
 * commercial pillar. Colors come from static per-portal accent maps so
 * Tailwind can see every class — no dynamic class construction.
 */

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
        <span>{ext.portals[portal.id]}</span>
        <ChevronDown
          className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>
      {open ? (
        <div
          role="menu"
          aria-label={ext.portals[portal.id]}
          className={cn(
            "absolute top-full start-0 z-50 mt-2 w-72 rounded-xl border bg-popover p-2 shadow-lg",
            accent.panel,
          )}
        >
          <p className="px-3 pb-2 pt-1 text-xs leading-relaxed text-muted-foreground">
            {ext.portals[portal.id === "engineers" ? "engineersTagline" : "schoolTagline"]}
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
