"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Languages,
  LayoutDashboard,
  Menu,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocale } from "./locale-provider";
import { PortalMenu } from "./portal-menu";
import { MobileNavDrawer } from "./mobile-nav-drawer";
import { isNavActive, planPrimaryNav } from "./nav-model";
import { fetchJson, postJson } from "@/lib/http-client";
import { localeLabel, oppositeLocale } from "@/lib/i18n";
import { portalCopyOf } from "@/lib/i18n-copy-ar";
import { cn } from "@/lib/utils";

export { ShellFooter } from "./shell-footer";

interface MeResponse {
  user?: { email: string; name: string | null; role: string };
}

type AuthState = "loading" | "signed-in" | "signed-out";

function navLinkClass(href: string, pathname: string | null, extra?: string): string {
  return cn(
    "rounded-md px-3 py-1.5 text-sm transition-colors hover:bg-accent hover:text-accent-foreground",
    isNavActive(href, pathname) ? "font-semibold text-primary" : "font-medium text-foreground/80",
    extra,
  );
}

/**
 * Commercial NavBar (Wave UX-2): primary navigation organized into
 * color-coded portals — engineers & certifications, high school, free tools
 * — plus the session-gated «لوحتي» entry. The `/admin` link renders ONLY
 * when `/api/v1/auth/me` reports `user.role === "SUPER_ADMIN"`; it is
 * absent for anonymous, USER, and STUDENT sessions (server-side RBAC still
 * enforces the route itself). BiDi: user email isolated with `bidi-ltr`,
 * layout uses logical start/end utilities only.
 */
export function NavBar() {
  const { locale, toggleLocale, copy } = useLocale();
  const ext = portalCopyOf(copy);
  const pathname = usePathname();
  const [authState, setAuthState] = React.useState<AuthState>("loading");
  const [userEmail, setUserEmail] = React.useState<string | null>(null);
  const [userRole, setUserRole] = React.useState<string | null>(null);
  const [signingOut, setSigningOut] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    fetchJson<MeResponse>("/api/v1/auth/me")
      .then((data) => {
        if (cancelled) return;
        if (data?.user?.email) {
          setUserEmail(data.user.email);
          setUserRole(data.user.role ?? null);
          setAuthState("signed-in");
        } else {
          setAuthState("signed-out");
        }
      })
      .catch(() => {
        if (!cancelled) setAuthState("signed-out"); // 401/network → signed out
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSignOut() {
    setSigningOut(true);
    setMenuOpen(false);
    try {
      await postJson("/api/v1/auth/logout", {});
    } catch {
      // Best-effort: cookie is cleared server-side; home re-resolves the session.
    }
    // Intentional hard navigation: resets cached client/RSC state after logout.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = "/";
  }

  const plan = planPrimaryNav(authState === "signed-in", userRole);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5 font-bold text-primary">
          <Image
            src="/m2y-logo.jpg"
            alt="M2Y"
            width={36}
            height={36}
            priority
            className="h-9 w-9 rounded-lg object-cover ring-1 ring-border"
          />
          <span>{copy.brand}</span>
        </Link>
        <nav aria-label={ext.portals.primaryNav} className="hidden items-center gap-0.5 lg:flex">
          {plan.portals.map((portal) => (
            <PortalMenu key={portal.id} portal={portal} pathname={pathname} />
          ))}
          <Link href={plan.freeTools.href} className={navLinkClass(plan.freeTools.href, pathname)}>
            <Sparkles className="me-1 inline h-4 w-4 text-sector-free" aria-hidden="true" />
            {ext.portals.freeTools}
          </Link>
          {plan.showDashboard ? (
            <Link
              href="/dashboard"
              className={cn(
                "ms-1 inline-flex items-center gap-1.5 rounded-md border border-primary/30 bg-primary/10 px-3 py-1.5",
                "text-sm font-semibold text-primary transition-colors hover:bg-primary/20",
              )}
            >
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              {ext.portals.myDashboard}
            </Link>
          ) : null}
          {plan.showAdmin ? (
            <Link
              href="/admin"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium",
                "text-foreground/75 transition-colors hover:bg-accent hover:text-accent-foreground",
              )}
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              {ext.portals.adminPanel}
            </Link>
          ) : null}
        </nav>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={toggleLocale}
            aria-label={`${copy.common.language}: ${localeLabel(oppositeLocale(locale))}`}
          >
            <Languages className="h-4 w-4" aria-hidden="true" />
            <span>{localeLabel(oppositeLocale(locale))}</span>
          </Button>
          {authState === "loading" ? <Skeleton className="h-9 w-24" aria-hidden="true" /> : null}
          {authState === "signed-in" ? (
            <>
              <Badge variant="secondary" className="hidden max-w-[12rem] sm:inline-flex" title={userEmail ?? undefined}>
                <span className="bidi-ltr truncate">{userEmail}</span>
              </Badge>
              <Button type="button" variant="ghost" size="sm" onClick={() => void handleSignOut()} disabled={signingOut}>
                {copy.nav.logout}
              </Button>
            </>
          ) : null}
          {authState === "signed-out" ? (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">{copy.nav.login}</Link>
              </Button>
              <Button asChild variant="secondary" size="sm">
                <Link href="/register">{copy.nav.register}</Link>
              </Button>
            </>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="lg:hidden"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? ext.portals.closeMenu : ext.portals.menu}
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </Button>
        </div>
      </div>
      {menuOpen ? (
        <MobileNavDrawer
          plan={plan}
          pathname={pathname}
          signedIn={authState === "signed-in"}
          userEmail={userEmail}
          signingOut={signingOut}
          onClose={() => setMenuOpen(false)}
          onSignOut={() => void handleSignOut()}
        />
      ) : null}
    </header>
  );
}
