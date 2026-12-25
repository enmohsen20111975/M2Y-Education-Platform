import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { getCopy } from "@/lib/i18n";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const copy = getCopy("ar");
  const links = [
    { href: "/", label: copy.nav.home },
    { href: "/certifications", label: copy.nav.certifications },
    { href: "/engineering", label: copy.nav.engineering },
    { href: "/school", label: copy.nav.school },
    { href: "/dashboard", label: copy.nav.dashboard },
    { href: "/admin", label: copy.nav.admin },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2 font-bold text-primary">
            <GraduationCap className="h-6 w-6" />
            <span>{copy.brand}</span>
          </Link>
          <nav aria-label="Primary navigation" className="flex flex-wrap items-center gap-1 sm:gap-2">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-md px-3 py-1.5 text-sm font-medium text-foreground/80 transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">{children}</main>
      <footer className="border-t border-border bg-muted/40 py-6 text-center text-xs text-muted-foreground">
        {copy.footer}
      </footer>
    </div>
  );
}
