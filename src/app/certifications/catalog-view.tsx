"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Award, BookOpenCheck, CircleCheck, CircleDashed, Clock3, ListChecks } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/components/shared/shell/locale-provider";
import type { CatalogEntry } from "@/domains/certifications/catalog-registry";
import type { CertificationLanguageProfile } from "@/domains/certifications/language-profile-copy";
import { ContentLanguageBadge } from "./content-language-badge";

/**
 * Vibrant 7-certification catalog grouped by the two commercial tracks, with
 * filter pills, live content-status badges (متاح الآن / قريباً), official exam
 * facts, content-language transparency badges (Wave S1-Chrome) and direct
 * CTAs — all UI chrome switches AR/EN through useLocale(). Gating stays
 * server-side; this view only navigates.
 */

export interface CertificationsCatalogViewProps {
  entries: CatalogEntry[];
  availability: Record<string, boolean>;
  languageProfiles: Record<string, CertificationLanguageProfile | null>;
}

type TrackFilter = "all" | "reliability" | "management";

const TRACK_META: Record<
  Exclude<TrackFilter, "all">,
  { titleAr: string; titleEn: string; descriptionAr: string; icon: typeof Award }
> = {
  reliability: {
    titleAr: "مسار الصيانة والاعتمادية وإدارة الأصول",
    titleEn: "Maintenance, Reliability & Asset Management",
    descriptionAr: "من فني التشحيم إلى قائد الاعتمادية المؤسسية — خمس شهادات تصعد بك في سلّم المهنة.",
    icon: BookOpenCheck,
  },
  management: {
    titleAr: "مسار إدارة المشاريع والجودة الشاملة",
    titleEn: "Project Management & Quality",
    descriptionAr: "أدوات القيادة والتحسين المستمر العالمية: إدارة المشاريع ومنهجية سيك سيغما.",
    icon: ListChecks,
  },
};

function ExamFacts({ entry, locale }: { entry: CatalogEntry; locale: "ar" | "en" }) {
  return (
    <ul className="space-y-1.5 text-xs leading-6 text-muted-foreground">
      {entry.examInfo.questionsCount ? (
        <li className="flex items-center gap-1.5">
          <ListChecks className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
          <span>
            {locale === "ar"
              ? `${entry.examInfo.questionsCount} سؤالاً رسمياً`
              : `${entry.examInfo.questionsCount} official questions`}
          </span>
        </li>
      ) : null}
      {entry.examInfo.durationMin ? (
        <li className="flex items-center gap-1.5">
          <Clock3 className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
          <span>
            {locale === "ar"
              ? `${entry.examInfo.durationMin} دقيقة امتحان`
              : `${entry.examInfo.durationMin}-minute exam`}
          </span>
        </li>
      ) : null}
      <li className="flex items-start gap-1.5">
        <Award className="mt-1 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
        <span>{entry.examInfo.formatAr}</span>
      </li>
    </ul>
  );
}

function CertificationCard({
  entry,
  available,
  featured,
  languageProfile,
  locale,
}: {
  entry: CatalogEntry;
  available: boolean;
  featured: boolean;
  languageProfile: CertificationLanguageProfile | null;
  locale: "ar" | "en";
}) {
  const href = entry.legacyRoute ?? `/certifications/${entry.slug}`;
  return (
    <Card
      className={`relative overflow-hidden transition-shadow hover:shadow-lg ${
        featured ? "border-2 border-primary/60 shadow-md" : ""
      }`}
    >
      <div className="h-1.5 w-full" style={{ backgroundColor: entry.badgeColor }} aria-hidden="true" />
      <CardContent className="flex h-full flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="secondary"
            className="font-bold"
            style={{ backgroundColor: `${entry.badgeColor}1A`, color: entry.badgeColor, borderColor: entry.badgeColor }}
          >
            {entry.code}
          </Badge>
          {featured ? <Badge className="bg-amber-500 text-white">الأكثر طلباً</Badge> : null}
          {available ? (
            <Badge variant="outline" className="gap-1 border-emerald-500 text-emerald-600">
              <CircleCheck className="h-3 w-3" aria-hidden="true" /> {locale === "ar" ? "متاح الآن" : "Available"}
            </Badge>
          ) : (
            <Badge variant="outline" className="gap-1 border-amber-500 text-amber-600">
              <CircleDashed className="h-3 w-3" aria-hidden="true" /> {locale === "ar" ? "قريباً" : "Coming soon"}
            </Badge>
          )}
          {languageProfile ? <ContentLanguageBadge mode={languageProfile.mode} /> : null}
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-bold leading-7">{entry.titleAr}</h3>
          <p className="text-xs text-muted-foreground" dir="ltr">
            {entry.titleEn}
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          {locale === "ar" ? "الجهة المانحة: " : "Issuing body: "}
          <span className="font-medium text-foreground">{entry.issuingBodyAr}</span>
        </p>
        <p className="text-sm leading-7 text-muted-foreground">{entry.summaryAr}</p>
        {languageProfile ? (
          <p className="text-xs leading-6 text-muted-foreground">
            <span className="font-medium text-foreground">
              {locale === "ar"
                ? `عمق المحتوى العربي: ${languageProfile.ratioPercent}%`
                : `Arabic depth: ${languageProfile.ratioPercent}%`}
            </span>{" "}
            — {languageProfile.descriptionAr}
          </p>
        ) : null}
        <div className="mt-auto space-y-3">
          <ExamFacts entry={entry} locale={locale} />
          {available ? (
            <Button asChild className="w-full" style={{ backgroundColor: entry.badgeColor }}>
              <Link href={href}>
                {locale === "ar"
                  ? featured
                    ? "ابدأ رحلة CMRP"
                    : "استكشف حزمة التحضير"
                  : featured
                    ? "Start CMRP journey"
                    : "Explore prep pack"}
              </Link>
            </Button>
          ) : (
            <Button variant="outline" className="w-full" disabled aria-disabled="true">
              {locale === "ar" ? "المحتوى قيد الإعداد — قريباً" : "In preparation — coming soon"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function CertificationsCatalogView({
  entries,
  availability,
  languageProfiles,
}: CertificationsCatalogViewProps) {
  const { locale } = useLocale();
  const [filter, setFilter] = useState<TrackFilter>("all");

  const filtered = useMemo(
    () => entries.filter((entry) => filter === "all" || entry.track === filter),
    [entries, filter],
  );
  const tracks = filter === "all" ? (["reliability", "management"] as const) : [filter];
  const ar = locale === "ar";

  const FILTER_LABELS: Record<TrackFilter, string> = {
    all: ar ? `الكل (${entries.length})` : `All (${entries.length})`,
    reliability: ar ? "الصيانة والاعتمادية" : "Maintenance & Reliability",
    management: ar ? "المشاريع والجودة" : "Projects & Quality",
  };

  return (
    <div className="space-y-10">
      <header className="space-y-3 text-center">
        <Badge variant="secondary" className="text-sm">
          🎓 {ar ? "أكاديمية M2Y للشهادات الدولية" : "M2Y International Certifications Academy"}
        </Badge>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {ar ? "سبع شهادات مهنية عالمية تحت سقف واحد" : "Seven world-class certifications under one roof"}
        </h1>
        <p className="mx-auto max-w-3xl text-sm leading-7 text-muted-foreground">
          {ar
            ? "دروس معمقة بأسلوب المدرس المحترف، بنوك امتحانات بشرح مفصل، بطاقات مراجعة تفاعلية، مراجع معادلات، دراسات حالة وملخصات سريعة — كل ما تحتاجه لاجتياز شهادتك من المحاولة الأولى."
            : "Deep teacher-grade lessons, detailed exam banks, interactive flashcards, formula references, case studies and quick cheatsheets — everything you need to pass on your first attempt."}
        </p>
      </header>

      <div
        role="tablist"
        aria-label={ar ? "تصفية الشهادات حسب المسار" : "Filter certifications by track"}
        className="mx-auto flex w-fit flex-wrap items-center justify-center gap-2"
      >
        {(["all", "reliability", "management"] as Array<TrackFilter>).map((pill) => (
          <button
            key={pill}
            type="button"
            role="tab"
            aria-selected={filter === pill}
            onClick={() => setFilter(pill)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
              filter === pill
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:bg-accent"
            }`}
          >
            {FILTER_LABELS[pill]}
          </button>
        ))}
      </div>

      {tracks.map((track) => {
        const meta = TRACK_META[track];
        const trackEntries = filtered.filter((entry) => entry.track === track);
        const Icon = meta.icon;
        return (
          <section key={track} className="space-y-5" aria-label={meta.titleAr}>
            <div className="flex items-center gap-3">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
                aria-hidden="true"
              >
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold">{ar ? meta.titleAr : meta.titleEn}</h2>
                <p className="text-xs text-muted-foreground">
                  {meta.descriptionAr} —{" "}
                  {ar ? `${trackEntries.length} شهادات` : `${trackEntries.length} certifications`}
                </p>
              </div>
            </div>
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {trackEntries.map((entry) => (
                <CertificationCard
                  key={entry.slug}
                  entry={entry}
                  available={availability[entry.slug] ?? false}
                  featured={Boolean(entry.flagship)}
                  languageProfile={languageProfiles[entry.slug] ?? null}
                  locale={locale}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
