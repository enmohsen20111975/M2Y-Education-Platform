"use client";

import * as React from "react";
import Link from "next/link";
import { LayoutDashboard, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocale } from "./locale-provider";
import { isNavActive, type NavPortalPlan, type PrimaryNavPlan } from "./nav-model";
import { portalCopyOf, type PortalCopyExtension } from "@/lib/i18n-copy-ar";
import { cn } from "@/lib/utils";

/**
 * Mobile navigation drawer (Wave UX-2 + S1-Brave IA): grouped commercial
 * portals with logical (start/end) layout so RTL/LTR never misaligns,
 * session-gated «لوحتي» entry, and an `/admin` entry that exists ONLY when
 * the nav plan was derived for a SUPER_ADMIN session.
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

const PORTAL_DOT: Record<NavPortalPlan["id"], string> = {
  engineers: "bg-sector-eng",
  school: "bg-sector-school",
  free: "bg-sector-free",
};

interface MobileNavDrawerProps {
  plan: PrimaryNavPlan;
  pathname: string | null;
  signedIn: boolean;
  userEmail: string | null;
  signingOut: boolean;
  onClose: () => void;
  onSignOut: () => void;
}

export function MobileNavDrawer({
  plan,
  pathname,
  signedIn,
  userEmail,
  signingOut,
  onClose,
  onSignOut,
}: MobileNavDrawerProps) {
  const { copy } = useLocale();
  const ext = portalCopyOf(copy);

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const drawerLink = (href: string) =>
    cn(
      "block rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-accent hover:text-accent-foreground",
      isNavActive(href, pathname) ? "font-semibold text-primary" : "font-medium text-foreground/85",
    );

  return (
    <div className="fixed inset-0 top-16 z-40 lg:hidden">
      <button
        type="button"
        className="absolute inset-0 cursor-default bg-foreground/40 backdrop-blur-xs"
        onClick={onClose}
        aria-label={ext.portals.closeMenu}
        tabIndex={-1}
      />
      <nav
        aria-label={ext.portals.primaryNav}
        className="scroll-slim pb-safe relative flex max-h-[calc(100dvh-4rem)] flex-col gap-4 overflow-y-auto border-b border-border bg-background px-4 pb-6 pt-4"
      >
        {plan.portals.map((portal) => (
          <div key={portal.id} className="space-y-1">
            <p className="flex items-center gap-2 px-3 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              <span className={cn("h-1.5 w-1.5 rounded-full", PORTAL_DOT[portal.id])} aria-hidden="true" />
              {ext.portals[PORTAL_LABEL_KEY[portal.id]]}
            </p>
            <p className="px-3 pb-1 text-xs text-muted-foreground">
              {ext.portals[PORTAL_TAGLINE_KEY[portal.id]]}
            </p>
            {portal.children.map((child) => (
              <Link key={child.href} href={child.href} className={drawerLink(child.href)} onClick={onClose}>
                {ext.portals[child.key]}
              </Link>
            ))}
          </div>
        ))}
        {plan.showDashboard ? (
          <Link href="/dashboard" className={drawerLink("/dashboard")} onClick={onClose}>
            <LayoutDashboard className="me-1.5 inline h-4 w-4 align-text-bottom" aria-hidden="true" />
            {ext.portals.myDashboard}
          </Link>
        ) : null}
        {plan.showAdmin ? (
          <Link href="/admin" className={drawerLink("/admin")} onClick={onClose}>
            <ShieldCheck className="me-1.5 inline h-4 w-4 align-text-bottom" aria-hidden="true" />
            {ext.portals.adminPanel}
          </Link>
        ) : null}
        {signedIn ? (
          <div className="mt-2 space-y-2 border-t border-border pt-4">
            <p className="px-3 text-xs text-muted-foreground">
              {ext.portals.signedInAs} <span className="bidi-ltr font-medium text-foreground">{userEmail}</span>
            </p>
            <Button type="button" variant="outline" size="sm" className="w-full" onClick={onSignOut} disabled={signingOut}>
              {copy.nav.logout}
            </Button>
          </div>
        ) : null}
        {!signedIn ? (
          <div className="mt-2 grid grid-cols-2 gap-2 border-t border-border pt-4">
            <Button asChild variant="outline" size="sm">
              <Link href="/login" onClick={onClose}>
                {copy.nav.login}
              </Link>
            </Button>
            <Button asChild variant="secondary" size="sm">
              <Link href="/register" onClick={onClose}>
                {copy.nav.register}
              </Link>
            </Button>
          </div>
        ) : null}
      </nav>
    </div>
  );
}
