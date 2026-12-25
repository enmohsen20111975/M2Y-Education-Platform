"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, BookMarked, FlaskConical, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  getEquationPack,
  listEquationPacks,
  searchEquations,
  type Discipline,
  type EquationRecord,
} from "@/domains/engineering/equations/equations-service";
import { EquationDetail } from "./equation-detail";

const DISCIPLINE_LABELS_AR: Record<Discipline, string> = {
  electrical: "كهربائية",
  mechanical: "ميكانيكية",
  civil: "مدني",
  chemical: "كيميائية",
  mathematics: "رياضيات",
};

const DIFFICULTY_AR: Record<string, string> = {
  beginner: "مبتدئ",
  intermediate: "متوسط",
  advanced: "متقدم",
};

/**
 * Equations encyclopedia view (P2-EQUATIONS-SCIENTIFIC): whole-corpus search,
 * discipline tabs + category chips, and a live solve panel per equation.
 */
export function EquationsView() {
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

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>
            <BookMarked className="h-3.5 w-3.5" aria-hidden="true" />
            موسوعة المعادلات الهندسية
          </Badge>
          <Badge variant="outline">{total} معادلة موثقة</Badge>
          <Badge variant="outline">حل مباشر آمن بدون eval</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">موسوعة المعادلات الهندسية</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">
          مكتبة تفاعلية من معادلات هندسية تم التحقق من قابليتها للحل آلياً — اختر معادلة، أدخل القيم، وشاهد الناتج
          فوراً مع عرض المعادلة بـ KaTeX. المصدر: حزمة معادلات هندسية متحقق منها + ملحقات الآلة الحاسبة العلمية.
        </p>
        <Button asChild size="sm" variant="ghost" className="w-fit">
          <Link href="/engineering/scientific">
            <FlaskConical className="h-4 w-4" aria-hidden="true" />
            المحطة العلمية الكاملة: وحدات وثوابت وحلّالات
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
            placeholder={`ابحث في ${total} معادلة: أوم، Reynolds، ampacity…`}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="بحث في المعادلات"
          />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="التبويب حسب التخصص">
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
              {DISCIPLINE_LABELS_AR[pack.discipline]}
              <Badge variant="outline" className="ms-1.5 border-current/30">
                {pack.total}
              </Badge>
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="التصفية حسب الفئة">
          <Button
            type="button"
            size="sm"
            variant={category === "all" ? "secondary" : "ghost"}
            onClick={() => setCategory("all")}
          >
            كل الفئات ({pack.total})
          </Button>
          {pack.categories.map((categorySlug) => (
            <Button
              key={categorySlug}
              type="button"
              size="sm"
              variant={category === categorySlug ? "secondary" : "ghost"}
              onClick={() => setCategory(categorySlug)}
            >
              {pack.equations.find((equation) => equation.category === categorySlug)?.categoryAr ?? categorySlug}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">{results.length} نتيجة</p>
          <ul className="max-h-[560px] space-y-2 overflow-y-auto pe-1" aria-label="قائمة المعادلات">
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
                      {equation.nameEn}
                    </CardTitle>
                    <CardDescription className="flex flex-wrap items-center gap-2 text-xs">
                      <Badge variant="outline" className="border-current/30">
                        {equation.categoryAr}
                      </Badge>
                      <Badge variant="secondary">{DIFFICULTY_AR[equation.difficulty] ?? equation.difficulty}</Badge>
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
            <p className="text-xs text-muted-foreground">تُعرض أول 80 نتيجة — استخدم البحث لتضييق النطاق.</p>
          ) : null}
        </div>

        <div className="lg:sticky lg:top-6 lg:self-start">
          {selected ? <EquationDetail equation={selected} /> : null}
        </div>
      </div>
    </div>
  );
}
