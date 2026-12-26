"use client";

import { useMemo, useState } from "react";
import { Search, Printer, BookOpenCheck } from "lucide-react";
import { MathText } from "@/components/shared/lesson/math-text";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { BRANCHES, searchFormulas, totalFormulas, branchCount } from "@/domains/school/formulas/formulas-service";
import type { FormulaBranch } from "@/domains/school/formulas/formula-data-1";
import { FormulaCard } from "./formula-card";

type Tab = FormulaBranch | "all";

const AR_COPY = {
  kicker: "موسوعة القوانين البصرية المجمّعة",
  lead: "أي قانون في أي فرع — في ٣ ثوانٍ: ابحث بالعربي أو بالرمز، فلتر بالفرع، واقرأ متى تستخدمه ووحدات متغيراته.",
  search: "ابحث بالاسم أو الرمز أو الجداء أو القوة…",
  all: "كل الفروع",
  results: "قانونًا",
  print: "طباعة الورقة المرجعية",
  empty: "لا نتائج — جرّب رمزًا آخر مثل F أو λ أو اسمًا مثل نهاية",
  visual: "موسوعة",
};
const EN_COPY = {
  kicker: "Unified Visual Formula Encyclopedia",
  lead: "Every law from every branch in 3 seconds: search Arabic or symbols, filter by branch, read when-to-use and variable units.",
  search: "Search by name, symbol, group…",
  all: "All branches",
  results: "formulas",
  print: "Print reference sheet",
  empty: "No results — try a symbol like F, λ or a name like limit",
  visual: "Encyclopedia",
};

export function FormulasStudio() {
  const { locale } = useLocale();
  const copy = locale === "ar" ? AR_COPY : EN_COPY;
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<Tab>("all");

  const results = useMemo(() => searchFormulas(query, tab), [query, tab]);
  const activeBranch = BRANCHES.find((b) => b.id === tab);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 print:max-w-none">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold text-primary"><BookOpenCheck className="h-4 w-4" aria-hidden="true" />{copy.kicker}</p>
          <h1 className="mt-1 text-2xl font-black sm:text-3xl"><MathText>{copy.visual}</MathText></h1>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">{copy.lead}</p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="flex items-center gap-2 rounded-xl border bg-card px-4 py-2 text-sm font-bold shadow-sm hover:bg-accent"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />{copy.print}
        </button>
      </header>

      <div className="mb-4 flex items-center gap-2 rounded-2xl border bg-card px-4 py-2.5 shadow-sm">
        <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={copy.search}
          className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          aria-label={copy.search}
        />
        <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">
          {results.length} {copy.results}
        </span>
      </div>

      <div className="mb-5 flex gap-1.5 overflow-x-auto pb-1">
        <TabChip active={tab === "all"} onClick={() => setTab("all")} label={copy.all} count={totalFormulas()} />
        {BRANCHES.map((branch) => (
          <TabChip
            key={branch.id}
            active={tab === branch.id}
            onClick={() => setTab(branch.id)}
            label={locale === "ar" ? branch.labelAr : branch.labelEn}
            count={branchCount(branch.id)}
            accent={branch.accent}
          />
        ))}
      </div>

      {results.length === 0 ? (
        <p className="rounded-2xl border border-dashed p-10 text-center text-sm text-muted-foreground">{copy.empty}</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 print:grid-cols-3">
          {results.map((formula) => (
            <FormulaCard
              key={formula.id}
              formula={formula}
              branch={BRANCHES.find((b) => b.id === formula.branch) ?? BRANCHES[0]}
              locale={locale}
            />
          ))}
        </div>
      )}

      <p className="mt-8 text-center text-xs text-muted-foreground">
        {activeBranch && locale === "ar" ? `فرع ${activeBranch.labelAr}` : null} · M2Y Education — مرجع بشري 100% بلا اشتراكات
      </p>
    </div>
  );
}

function TabChip({ active, onClick, label, count, accent }: {
  active: boolean;
  onClick: () => void;
  label: string;
  count: number;
  accent?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${active ? "bg-primary text-primary-foreground border-primary" : "bg-card hover:bg-accent"}`}
      style={!active && accent ? { color: accent } : undefined}
    >
      {label}
      <span className={`rounded-full px-1.5 text-[10px] ${active ? "bg-primary-foreground/20" : "bg-muted"}`}>{count}</span>
    </button>
  );
}
