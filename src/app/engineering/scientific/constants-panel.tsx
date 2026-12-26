"use client";

import * as React from "react";
import { Atom, Table2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { MECHANICAL_TABLES, PHYSICAL_CONSTANTS } from "@/domains/engineering/scientific/constants-data";
import { SCIENTIFIC_COPY } from "./copy";

/**
 * Constants & mechanical tables panel (P2-EQUATIONS-SCIENTIFIC): CODATA SI
 * constants plus the real material / friction / bolt / pipe / W-shape tables
 * harvested from the staged mechanical corpus, with instant search.
 */
export function ConstantsPanel() {
  const { locale } = useLocale();
  const t = SCIENTIFIC_COPY[locale].constants;
  const [query, setQuery] = React.useState("");
  const needle = query.trim().toLowerCase();

  const constants = React.useMemo(
    () =>
      PHYSICAL_CONSTANTS.filter((constant) =>
        needle
          ? [constant.nameAr, constant.nameEn, constant.symbol, constant.unit].some((field) =>
              field.toLowerCase().includes(needle),
            )
          : true,
      ),
    [needle],
  );

  const tables = React.useMemo(
    () =>
      MECHANICAL_TABLES.filter((table) =>
        needle
          ? [table.titleAr, table.titleEn, ...(table.standardRef ? [table.standardRef] : [])].some((field) =>
              field.toLowerCase().includes(needle),
            ) || table.rows.some((row) => row.some((cell) => cell.toLowerCase().includes(needle)))
          : true,
      ),
    [needle],
  );

  return (
    <div className="space-y-6">
      <Input
        type="search"
        dir="auto"
        placeholder={t.searchPlaceholder}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        aria-label={t.searchAria}
      />

      <Card>
        <CardHeader className="space-y-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Atom className="h-5 w-5" aria-hidden="true" />
            {t.constantsTitle}
          </CardTitle>
          <CardDescription className="leading-7">{t.constantsDescription(constants.length)}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto" dir="rtl">
            <table className="w-full min-w-[560px] border-collapse text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-3 py-2 text-start font-semibold">{t.columns.constant}</th>
                  <th className="px-3 py-2 text-start font-semibold">{t.columns.symbol}</th>
                  <th className="px-3 py-2 text-start font-semibold">{t.columns.value}</th>
                  <th className="px-3 py-2 text-start font-semibold">{t.columns.unit}</th>
                </tr>
              </thead>
              <tbody>
                {constants.map((constant) => (
                  <tr key={constant.key} className="border-b">
                    <td className="px-3 py-2">
                      {locale === "ar" ? constant.nameAr : constant.nameEn}
                      {constant.exact ? <span className="ms-1 text-emerald-600">✓</span> : null}
                      <span className="ms-2 text-xs text-muted-foreground" dir="ltr">
                        {locale === "ar" ? constant.nameEn : constant.nameAr}
                      </span>
                    </td>
                    <td className="px-3 py-2 font-mono" dir="ltr">
                      {constant.symbol}
                    </td>
                    <td className="px-3 py-2 font-mono" dir="ltr">
                      {constant.value.toExponential(6)}
                    </td>
                    <td className="px-3 py-2 font-mono" dir="ltr">
                      {constant.unit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center gap-2">
        <Table2 className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
        <h2 className="text-lg font-bold">{t.tablesHeading(tables.length, MECHANICAL_TABLES.length)}</h2>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {tables.map((table) => (
          <Card key={table.id}>
            <CardHeader className="space-y-1.5">
              <CardTitle className="text-base leading-snug">{locale === "ar" ? table.titleAr : table.titleEn}</CardTitle>
              <CardDescription className="flex flex-wrap items-center gap-2 text-xs">
                <span dir="ltr">{locale === "ar" ? table.titleEn : table.titleAr}</span>
                {table.standardRef ? (
                  <Badge variant="outline" dir="ltr">
                    {table.standardRef}
                  </Badge>
                ) : null}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto" dir="rtl">
                <table className="w-full min-w-[420px] border-collapse text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      {table.columns.map((column) => (
                        <th key={column} className="px-2.5 py-2 text-start font-semibold">
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {table.rows.map((row, rowIndex) => (
                      <tr key={rowIndex} className="border-b">
                        {row.map((cell, cellIndex) => (
                          <td key={cellIndex} className="px-2.5 py-2" dir="auto">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Button type="button" variant="ghost" size="sm" onClick={() => setQuery("")}>
        {t.showAll}
      </Button>
    </div>
  );
}
