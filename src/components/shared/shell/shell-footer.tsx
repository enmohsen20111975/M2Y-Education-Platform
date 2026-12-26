"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useLocale } from "./locale-provider";
import { portalCopyOf, type PortalCopyExtension } from "@/lib/i18n-copy-ar";
import { cn } from "@/lib/utils";

/**
 * Rich commercial footer (Wave UX-2 + S1-Brave IA + S2-Brave trust): four
 * sector columns — engineers & the 7 certifications (with pipelines,
 * equations, scientific workbench, simulators & the 22-course academy),
 * high school & labs (with the 400+ video academy), the 4 free tools,
 * account & support (including the /about E-E-A-T authority page) — with
 * logical (start/end) layout so RTL/LTR never misaligns. It contains no
 * `/admin` link at all: the admin entry exists ONLY in the SUPER_ADMIN-gated
 * nav (security rule — hiding here is deny-by-default, enforcement is
 * server-side on the /admin routes themselves).
 */

type PortalKey = keyof PortalCopyExtension["portals"];

interface FooterLink {
  href: string;
  /** Label resolved from `copy.portals[key]`. */
  portalKey?: PortalKey;
  /** Label resolved from `copy.nav[key]` for account actions. */
  navKey?: "login" | "register";
}

interface FooterColumn {
  headingKey: PortalKey;
  accentDot: string;
  links: readonly FooterLink[];
}

export function ShellFooter() {
  const { copy } = useLocale();
  const ext = portalCopyOf(copy);

  const columns: readonly FooterColumn[] = [
    {
      headingKey: "footerEngineers",
      accentDot: "bg-sector-eng",
      links: [
        { portalKey: "certifications", href: "/certifications" },
        { portalKey: "footerCmrp", href: "/certifications/cmrp" },
        { portalKey: "calculators", href: "/engineering" },
        { portalKey: "pipelines", href: "/engineering/pipelines" },
        { portalKey: "equations", href: "/engineering/equations" },
        { portalKey: "scientific", href: "/engineering/scientific" },
        { portalKey: "simulators", href: "/engineering/simulators" },
        { portalKey: "academy", href: "/engineering/academy" },
      ],
    },
    {
      headingKey: "footerSchool",
      accentDot: "bg-sector-school",
      links: [
        { portalKey: "curriculum", href: "/school" },
        { portalKey: "footerMath", href: "/school/math" },
        { portalKey: "footerPhysics", href: "/school/physics" },
        { portalKey: "videos", href: "/school/videos" },
        { portalKey: "labs", href: "/school/labs" },
        { portalKey: "footerFunctionLab", href: "/school/labs/function-plotter" },
        { portalKey: "footerMotionLab", href: "/school/labs/motion-lab" },
      ],
    },
    {
      headingKey: "footerFreeTools",
      accentDot: "bg-sector-free",
      links: [
        { portalKey: "freeTools", href: "/free-tools" },
        { portalKey: "dataAnalyzer", href: "/free-tools/data-analyzer" },
        { portalKey: "pdfStudio", href: "/free-tools/pdf" },
        { portalKey: "diagramStudio", href: "/free-tools/diagram-studio" },
        { portalKey: "reportBuilder", href: "/free-tools/report-builder" },
      ],
    },
    {
      headingKey: "footerAccount",
      accentDot: "bg-primary",
      links: [
        { portalKey: "myDashboard", href: "/dashboard" },
        { navKey: "login", href: "/login" },
        { navKey: "register", href: "/register" },
        { portalKey: "footerAbout", href: "/about" },
      ],
    },
  ];

  function linkLabel(link: FooterLink): string {
    if (link.portalKey) return ext.portals[link.portalKey];
    if (link.navKey) return copy.nav[link.navKey];
    return "";
  }

  return (
    <footer className="border-t border-border bg-muted/40">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-3 lg:col-span-2">
            <p className="flex items-center gap-2.5 font-bold text-primary">
              <Image
                src="/m2y-logo.jpg"
                alt="M2Y"
                width={36}
                height={36}
                className="h-9 w-9 rounded-lg object-cover ring-1 ring-border"
              />
              <span>{copy.brand}</span>
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{ext.portals.footerTagline}</p>
            <ul className="flex flex-wrap gap-2" aria-label={copy.tagline}>
              <li className="inline-flex items-center gap-1.5 rounded-full border border-sector-eng-border bg-sector-eng-soft px-2.5 py-1 text-xs font-medium text-sector-eng-strong">
                <span className="h-1.5 w-1.5 rounded-full bg-sector-eng" aria-hidden="true" />
                {ext.portals.engineers}
              </li>
              <li className="inline-flex items-center gap-1.5 rounded-full border border-sector-school-border bg-sector-school-soft px-2.5 py-1 text-xs font-medium text-sector-school-strong">
                <span className="h-1.5 w-1.5 rounded-full bg-sector-school" aria-hidden="true" />
                {ext.portals.school}
              </li>
              <li className="inline-flex items-center gap-1.5 rounded-full border border-sector-free-border bg-sector-free-soft px-2.5 py-1 text-xs font-medium text-sector-free-strong">
                <span className="h-1.5 w-1.5 rounded-full bg-sector-free" aria-hidden="true" />
                {ext.portals.freeTools}
              </li>
            </ul>
            <p className="max-w-sm text-xs leading-relaxed text-muted-foreground/80">{ext.portals.footerNote}</p>
          </div>
          {columns.map((column) => (
            <nav key={column.headingKey} aria-label={ext.portals[column.headingKey]} className="space-y-2.5">
              <p className="flex items-center gap-2 text-sm font-bold">
                <span className={cn("h-1.5 w-1.5 rounded-full", column.accentDot)} aria-hidden="true" />
                {ext.portals[column.headingKey]}
              </p>
              <ul className="space-y-1.5">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground hover:underline hover:underline-offset-4"
                    >
                      {linkLabel(link)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-8 border-t border-border pt-5 text-xs text-muted-foreground">
          <p>
            © {new Date().getFullYear()} {copy.brand} — {copy.footer}
          </p>
        </div>
      </div>
    </footer>
  );
}
