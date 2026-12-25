"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  STANDARD_TABLES,
  filterRows,
  getTable,
  listTableCategories,
  searchTables,
  totalTableRowCount,
} from "@/domains/engineering/tables/tables-service";
import type { StandardTable } from "@/domains/engineering/tables/types";

/**
 * IEC/NEC reference tables browser (ENG-PIPELINES-AND-ACADEMY): instant
 * whole-corpus search + per-table row filtering with category chips.
 */
export function TablesBrowser() {
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<StandardTable["category"] | "all">("all");
  const [openTableId, setOpenTableId] = React.useState<string | null>("cable-ampacity-b2");

  const visible = React.useMemo(() => searchTables(query, category === "all" ? undefined : category), [query, category]);
  const openTable = openTableId ? getTable(openTableId) : undefined;
  const openRows = React.useMemo(() => (openTable ? filterRows(openTable, query) : []), [openTable, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            dir="auto"
            className="ps-9"
            placeholder="ابحث في الجداول: IP66، Class J، 192 أمبير، AC-3…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="بحث في الجداول المرجعية"
          />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="تصفية حسب التصنيف">
          <Button
            type="button"
            size="sm"
            variant={category === "all" ? "default" : "outline"}
            aria-pressed={category === "all"}
            onClick={() => setCategory("all")}
          >
            الكل
          </Button>
          {listTableCategories().map((option) => (
            <Button
              key={option.value}
              type="button"
              size="sm"
              variant={category === option.value ? "default" : "outline"}
              aria-pressed={category === option.value}
              onClick={() => setCategory(option.value)}
            >
              {option.labelAr}
            </Button>
          ))}
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        {STANDARD_TABLES.length} جدولاً قياسياً • {totalTableRowCount()} صفاً بيانات موثقاً من IEC/NEC/Eurocode
      </p>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="قائمة الجداول">
        {visible.map((table) => (
          <li key={table.id}>
            <Card
              className={openTableId === table.id ? "border-primary" : "transition-shadow hover:shadow-md"}
            >
              <CardHeader className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" dir="ltr">
                    {table.standardRef}
                  </Badge>
                  <Badge variant="secondary">{table.rows.filter((row) => !row.isSectionHeader).length} صف</Badge>
                </div>
                <CardTitle className="text-base leading-snug">{table.titleAr}</CardTitle>
                <CardDescription dir="ltr" className="text-xs">
                  {table.titleEn}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  type="button"
                  size="sm"
                  variant={openTableId === table.id ? "secondary" : "outline"}
                  className="w-full"
                  aria-expanded={openTableId === table.id}
                  onClick={() => setOpenTableId(openTableId === table.id ? null : table.id)}
                >
                  {openTableId === table.id ? "أغلق الجدول" : "اعرض الجدول"}
                </Button>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>

      {openTable ? (
        <Card>
          <CardHeader className="space-y-1.5">
            <CardTitle className="text-lg leading-snug">{openTable.titleAr}</CardTitle>
            <CardDescription className="leading-6">{openTable.descriptionAr}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="overflow-x-auto" dir="rtl">
              <table className="w-full min-w-[480px] border-collapse text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    {openTable.columns.map((column) => (
                      <th key={column} className="px-3 py-2 text-start font-semibold">
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {openRows.map((row, index) =>
                    row.isSectionHeader ? (
                      <tr key={`section-${index}`} className="bg-primary/5">
                        <td colSpan={openTable.columns.length} className="px-3 py-2 text-center font-bold">
                          {row.cells[0]}
                        </td>
                      </tr>
                    ) : (
                      <tr key={`row-${index}`} className="border-b">
                        {openTable.columns.map((_, cellIndex) => (
                          <td key={cellIndex} className="px-3 py-2" dir="auto">
                            {row.cells[cellIndex] ?? ""}
                          </td>
                        ))}
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
            {openRows.length === 0 ? (
              <p className="rounded-md border bg-muted/40 p-3 text-sm text-muted-foreground">
                لا توجد صفوف مطابقة لبحثك في هذا الجدول.
              </p>
            ) : null}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
