"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, FileText, GraduationCap, Layers, ScrollText } from "lucide-react";
import { useLocale } from "@/components/shared/shell/locale-provider";

/**
 * Unified study-flow navigation bar (Wave S1-Chrome): the same study
 * destinations — Curriculum, Flashcards, Formulas/Cheatsheet, Practice Exam,
 * Certificate PDF — in the same order, on every certification surface, so
 * CMRP's dedicated experience and the multi-cert tab experience share one
 * recognizable study flow. CMRP routes stay exactly as they are; this bar
 * only navigates. Active tab is resolved from the pathname (prefix match).
 */

export interface StudyTabLink {
  href: string;
  labelAr: string;
  labelEn: string;
  icon: "curriculum" | "flashcards" | "formulas" | "exam" | "certificate";
}

const ICONS = {
  curriculum: BookOpen,
  flashcards: Layers,
  formulas: ScrollText,
  exam: FileText,
  certificate: GraduationCap,
} as const;

export function isTabActive(href: string, pathname: string | null, allHrefs?: readonly string[]): boolean {
  if (!pathname) return false;
  if (!pathname.startsWith(href)) return false;
  // Longest matching prefix wins, so "/certifications/cmrp" is not active on
  // deeper CMRP pages like "/certifications/cmrp/flashcards".
  const hrefs = allHrefs ?? [href];
  const longest = hrefs.reduce(
    (best, candidate) =>
      pathname.startsWith(candidate) && candidate.length > best.length ? candidate : best,
    "",
  );
  return longest === href;
}

export function StudyTabsBar({ tabs }: { tabs: readonly StudyTabLink[] }) {
  const { locale } = useLocale();
  const pathname = usePathname();
  const hrefs = tabs.map((tab) => tab.href);

  return (
    <nav
      aria-label="مسار الدراسة الموحد"
      className="flex w-full flex-wrap items-stretch gap-1.5 rounded-xl border border-border bg-muted/40 p-1.5"
    >
      {tabs.map((tab) => {
        const Icon = ICONS[tab.icon];
        const active = isTabActive(tab.href, pathname, hrefs);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{locale === "ar" ? tab.labelAr : tab.labelEn}</span>
          </Link>
        );
      })}
    </nav>
  );
}

/** The canonical CMRP study flow (routes preserved 100% — legacy experience). */
export const CMRP_STUDY_TABS: readonly StudyTabLink[] = [
  { href: "/certifications/cmrp", labelAr: "المنهج والدروس", labelEn: "Curriculum", icon: "curriculum" },
  {
    href: "/certifications/cmrp/flashcards",
    labelAr: "البطاقات والمعادلات",
    labelEn: "Flashcards & Formulas",
    icon: "flashcards",
  },
  { href: "/certifications/cmrp/exam", labelAr: "امتحان تجريبي", labelEn: "Practice Exam", icon: "exam" },
  { href: "/dashboard", labelAr: "شهادة الإتمام", labelEn: "Certificate", icon: "certificate" },
];
