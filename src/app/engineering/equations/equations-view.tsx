"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, BookMarked, FlaskConical, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useLocale } from "@/components/shared/shell/locale-provider";
import {
  getEquationPack,
  listEquationPacks,
  searchEquations,
  type Discipline,
  type EquationRecord,
} from "@/domains/engineering/equations/equations-service";
import { EQUATIONS_COPY } from "./copy";
import { EquationDetail } from "./equation-detail";

/** Substitutes the "{count}" placeholder in count-aware copy templates. */
function withCount(template: string, count: number): string {
  return template.replace("{count}", String(count));
}

/**
 * Equations encyclopedia view (P2-EQUATIONS-SCIENTIFIC): whole-corpus search,
 * discipline tabs + category chips, and a live solve panel per equation.
 */
export function EquationsView() {
  const { locale } = useLocale();
  const t = EQUATIONS_COPY[locale];
  const packs = React.useMemo(() => listEquationPacks(), []);
  const total = React.useMemo(() => packs.reduce((sum, pack) => sum + pack.total, 0), [packs]);
  const [discipline, setDiscipline] = React.useState<Discipline>("electrical");
  const [category, setCategory] = React.useState<string>("all");
  const [query, setQuery] = React.useState("");
  const [selectedId, setSelectedId] = React.useState<string | null>(null);

  const pack = React.useMemo(() => getEquationPack(discipline), [discipline]);
  const results = React.useMemo(() => searchEquations(query, discipline, category === "all" ? undefined : category), [query, discipline, category]);
  const selected: EquationRecord | null = React.useMemo(
    () => results.find((equation) => equation.id === selectedId) ?? results[0] ?? null,
    [results, selectedId],
  );

  // Category chips: the slug is the English form (no categoryEn in the domain);
  // Arabic reuses the harvested categoryAr of the first matching equation.
  const categoryChipLabel = (slug: string): string =>
    locale === "en" ? slug : (pack.equations.find((equation) => equation.category === slug)?.categoryAr ?? slug);

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>
            <BookMarked className="h-3.5 w-3.5" aria-hidden="true" />
            {t.title}
          </Badge>
          <Badge variant="outline">{withCount(t.documentedBadge, total)}</Badge>
          <Badge variant="outline">{t.safeSolveBadge}</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t.title}</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">{t.intro}</p>
        <Button asChild size="sm" variant="ghost" className="w-fit">
          <Link href="/engineering/scientific">
            <FlaskConical className="h-4 w-4" aria-hidden="true" />
            {t.scientificStationLink}
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      </header>

      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            dir="auto"
            className="ps-9"
            placeholder={withCount(t.searchPlaceholder, total)}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label={t.searchAriaLabel}
          />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t.disciplineGroupAriaLabel}>
          {packs.map((pack) => (
            <Button
              key={pack.discipline}
              type="button"
              size="sm"
              variant={discipline === pack.discipline ? "default" : "outline"}
              aria-pressed={discipline === pack.discipline}
              onClick={() => {
                setDiscipline(pack.discipline);
                setCategory("all");
                setSelectedId(null);
              }}
            >
              {t.disciplines[pack.discipline]}
              <Badge variant="outline" className="ms-1.5 border-current/30">
                {pack.total}
              </Badge>
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t.categoryGroupAriaLabel}>
          <Button
            type="button"
            size="sm"
            variant={category === "all" ? "secondary" : "ghost"}
            onClick={() => setCategory("all")}
          >
            {withCount(t.allCategories, pack.total)}
          </Button>
          {pack.categories.map((categorySlug) => (
            <Button
              key={categorySlug}
              type="button"
              size="sm"
              variant={category === categorySlug ? "secondary" : "ghost"}
              onClick={() => setCategory(categorySlug)}
            >
              {categoryChipLabel(categorySlug)}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">{withCount(t.resultsCount, results.length)}</p>
          <ul className="max-h-[560px] space-y-2 overflow-y-auto pe-1" aria-label={t.resultsListAriaLabel}>
            {results.slice(0, 80).map((equation) => (
              <li key={equation.id}>
                <Card
                  role="button"
                  tabIndex={0}
                  className={selected?.id === equation.id ? "border-primary bg-primary/5" : "cursor-pointer transition-colors hover:bg-muted/40"}
                  onClick={() => setSelectedId(equation.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") setSelectedId(equation.id);
                  }}
                >
                  <CardHeader className="space-y-1.5 p-4">
                    <CardTitle className="text-sm leading-snug" dir="auto">
                      {locale === "ar" ? equation.nameAr : equation.nameEn}
                    </CardTitle>
                    <CardDescription className="flex flex-wrap items-center gap-2 text-xs">
                      <Badge variant="outline" className="border-current/30">
                        {locale === "ar" ? equation.categoryAr : equation.category}
                      </Badge>
                      <Badge variant="secondary">{t.difficulties[equation.difficulty]}</Badge>
                      <span dir="ltr" className="font-mono">
                        {equation.formula.length > 42 ? `${equation.formula.slice(0, 42)}…` : equation.formula}
                      </span>
                    </CardDescription>
                  </CardHeader>
                </Card>
              </li>
            ))}
          </ul>
          {results.length > 80 ? (
            <p className="text-xs text-muted-foreground">{t.resultsCapped}</p>
          ) : null}
        </div>

        <div className="lg:sticky lg:top-6 lg:self-start">
          {selected ? <EquationDetail equation={selected} /> : null}
        </div>
      </div>
    </div>
  );
}
