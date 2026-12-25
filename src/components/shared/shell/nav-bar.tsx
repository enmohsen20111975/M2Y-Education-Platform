"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, Languages, Menu, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { fetchJson, postJson } from "@/lib/http-client";
import { localeLabel, oppositeLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { key: "home", href: "/" },
  { key: "certifications", href: "/certifications" },
  { key: "engineering", href: "/engineering" },
  { key: "school", href: "/school" },
  { key: "freeTools", href: "/free-tools" },
  { key: "dashboard", href: "/dashboard" },
  { key: "admin", href: "/admin" },
] as const;

interface MeResponse {
  user?: { email: string; name: string | null; role: string };
}

type AuthState = "loading" | "signed-in" | "signed-out";

function navLinkClass(href: string, pathname: string | null): string {
  const isActive = href === "/" ? pathname === "/" : Boolean(pathname && pathname.startsWith(href));
  return cn(
    "rounded-md px-3 py-1.5 text-sm transition-colors hover:bg-accent hover:text-accent-foreground",
    isActive ? "font-semibold text-primary" : "font-medium text-foreground/80",
  );
}

export function NavBar() {
  const { locale, toggleLocale, copy } = useLocale();
  const pathname = usePathname();
  const [authState, setAuthState] = React.useState<AuthState>("loading");
  const [userEmail, setUserEmail] = React.useState<string | null>(null);
  const [signingOut, setSigningOut] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    fetchJson<MeResponse>("/api/v1/auth/me")
      .then((data) => {
        if (cancelled) return;
        if (data?.user?.email) {
          setUserEmail(data.user.email);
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

  const links = NAV_LINKS.map((link) => ({ href: link.href, label: copy.nav[link.key] }));

  const desktopLinks = (
    <nav aria-label="Primary navigation" className="hidden flex-wrap items-center gap-1 sm:gap-2 md:flex">
      {links.map((link) => (
        <Link key={link.href} href={link.href} className={navLinkClass(link.href, pathname)}>
          {link.label}
        </Link>
      ))}
    </nav>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2 font-bold text-primary">
          <GraduationCap className="h-6 w-6" aria-hidden="true" />
          <span>{copy.brand}</span>
        </Link>
        {desktopLinks}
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
                <span className="truncate">{userEmail}</span>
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
            className="md:hidden"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label="القائمة"
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </Button>
        </div>
      </div>
      {menuOpen ? (
        <nav aria-label="Mobile navigation" className="border-t border-border bg-background md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3 sm:px-6 lg:px-8">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(navLinkClass(link.href, pathname), "py-2")}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}

export function ShellFooter() {
  const { copy } = useLocale();
  return (
    <footer className="border-t border-border bg-muted/40 py-6 text-center text-xs text-muted-foreground">
      {copy.footer}
    </footer>
  );
}
