"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Award, BookOpenCheck, CircleCheck, CircleDashed, Clock3, ListChecks } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { CatalogEntry } from "@/domains/certifications/catalog-registry";

/**
 * Vibrant 7-certification catalog grouped by the two commercial tracks, with
 * filter pills, live content-status badges (متاح الآن / قريباً), official exam
 * facts and direct CTAs. Gating stays server-side; this view only navigates.
 */

export interface CertificationsCatalogViewProps {
  entries: CatalogEntry[];
  availability: Record<string, boolean>;
}

type TrackFilter = "all" | "reliability" | "management";

const TRACK_META: Record<
  Exclude<TrackFilter, "all">,
  { titleAr: string; descriptionAr: string; icon: typeof Award }
> = {
  reliability: {
    titleAr: "مسار الصيانة والاعتمادية وإدارة الأصول",
    descriptionAr: "من فني التشحيم إلى قائد الاعتمادية المؤسسية — خمس شهادات تصعد بك في سلّم المهنة.",
    icon: BookOpenCheck,
  },
  management: {
    titleAr: "مسار إدارة المشاريع والجودة الشاملة",
    descriptionAr: "أدوات القيادة والتحسين المستمر العالمية: إدارة المشاريع ومنهجية سيك سيغما.",
    icon: ListChecks,
  },
};

function ExamFacts({ entry }: { entry: CatalogEntry }) {
  return (
    <ul className="space-y-1.5 text-xs leading-6 text-muted-foreground">
      {entry.examInfo.questionsCount ? (
        <li className="flex items-center gap-1.5">
          <ListChecks className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
          <span>{entry.examInfo.questionsCount} سؤالاً رسمياً</span>
        </li>
      ) : null}
      {entry.examInfo.durationMin ? (
        <li className="flex items-center gap-1.5">
          <Clock3 className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
          <span>{entry.examInfo.durationMin} دقيقة امتحان</span>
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
}: {
  entry: CatalogEntry;
  available: boolean;
  featured: boolean;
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
              <CircleCheck className="h-3 w-3" aria-hidden="true" /> متاح الآن
            </Badge>
          ) : (
            <Badge variant="outline" className="gap-1 border-amber-500 text-amber-600">
              <CircleDashed className="h-3 w-3" aria-hidden="true" /> قريباً
            </Badge>
          )}
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-bold leading-7">{entry.titleAr}</h3>
          <p className="text-xs text-muted-foreground" dir="ltr">
            {entry.titleEn}
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          الجهة المانحة: <span className="font-medium text-foreground">{entry.issuingBodyAr}</span>
        </p>
        <p className="text-sm leading-7 text-muted-foreground">{entry.summaryAr}</p>
        <div className="mt-auto space-y-3">
          <ExamFacts entry={entry} />
          {available ? (
            <Button asChild className="w-full" style={{ backgroundColor: entry.badgeColor }}>
              <Link href={href}>{featured ? "ابدأ رحلة CMRP" : "استكشف حزمة التحضير"}</Link>
            </Button>
          ) : (
            <Button variant="outline" className="w-full" disabled aria-disabled="true">
              المحتوى قيد الإعداد — قريباً
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function CertificationsCatalogView({ entries, availability }: CertificationsCatalogViewProps) {
  const [filter, setFilter] = useState<TrackFilter>("all");

  const filtered = useMemo(
    () => entries.filter((entry) => filter === "all" || entry.track === filter),
    [entries, filter],
  );
  const tracks = filter === "all" ? (["reliability", "management"] as const) : [filter];

  return (
    <div className="space-y-10">
      <header className="space-y-3 text-center">
        <Badge variant="secondary" className="text-sm">
          🎓 أكاديمية M2Y للشهادات الدولية
        </Badge>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          سبع شهادات مهنية عالمية تحت سقف واحد
        </h1>
        <p className="mx-auto max-w-3xl text-sm leading-7 text-muted-foreground">
          دروس معمقة بأسلوب المدرس المحترف، بنوك امتحانات بشرح مفصل، بطاقات مراجعة تفاعلية، مراجع
          معادلات، دراسات حالة وملخصات سريعة — كل ما تحتاجه لاجتياز شهادتك من المحاولة الأولى.
        </p>
      </header>

      <div
        role="tablist"
        aria-label="تصفية الشهادات حسب المسار"
        className="mx-auto flex w-fit flex-wrap items-center justify-center gap-2"
      >
        {(
          [
            { id: "all", label: `الكل (${entries.length})` },
            { id: "reliability", label: "الصيانة والاعتمادية" },
            { id: "management", label: "المشاريع والجودة" },
          ] as Array<{ id: TrackFilter; label: string }>
        ).map((pill) => (
          <button
            key={pill.id}
            type="button"
            role="tab"
            aria-selected={filter === pill.id}
            onClick={() => setFilter(pill.id)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
              filter === pill.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:bg-accent"
            }`}
          >
            {pill.label}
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
                <h2 className="text-lg font-bold">{meta.titleAr}</h2>
                <p className="text-xs text-muted-foreground">
                  {meta.descriptionAr} — {trackEntries.length} شهادات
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
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
