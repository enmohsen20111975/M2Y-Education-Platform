"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  filterBreakers,
  filterMotors,
  listBreakerBrands,
  listBreakerCurves,
  listBreakerTypes,
  listMotorBrands,
  listMotorCategories,
  recommendMotorsForLoad,
  type BreakerSpec,
  type MotorSpec,
} from "@/domains/engineering/simulators/catalogs";

/**
 * Searchable breakers & motors selector drawer (Wave SIM-PLC-ARMY): text query
 * + facet filters over the normalized real-spec catalogs, with a load-based
 * motor recommender. Every shown value comes from the staged reference data.
 */

type CatalogTab = "breakers" | "motors";

const TYPE_LABELS: Record<string, string> = {
  MCB: "قاطع مصغّر MCB",
  MCCB: "قاطع مطوّر MCCB",
  ACB: "قاطع هوائي ACB",
  RCBO: "قاطع تسرب أرضي RCBO",
  MP: "حماية محركات",
};

function fmtNum(value: number | null): string {
  return value === null ? "—" : value.toLocaleString("en-US");
}

function BreakerRow({ spec }: { spec: BreakerSpec }) {
  return (
    <TableRow>
      <TableCell className="font-medium" dir="ltr">{spec.model}</TableCell>
      <TableCell dir="ltr">{spec.brand}</TableCell>
      <TableCell>
        <Badge variant="outline">{TYPE_LABELS[spec.type] ?? spec.type}</Badge>
      </TableCell>
      <TableCell dir="ltr" className="tabular-nums">{fmtNum(spec.ratedCurrentA)} A</TableCell>
      <TableCell dir="ltr" className="tabular-nums">{fmtNum(spec.poles)} P</TableCell>
      <TableCell dir="ltr" className="tabular-nums">{spec.tripCurve}</TableCell>
      <TableCell dir="ltr" className="tabular-nums">{fmtNum(spec.breakingCapacityKa)} kA</TableCell>
      <TableCell dir="ltr" className="text-xs">{spec.standard}</TableCell>
    </TableRow>
  );
}

function MotorRow({ spec }: { spec: MotorSpec }) {
  return (
    <TableRow>
      <TableCell className="font-medium" dir="ltr">{spec.model}</TableCell>
      <TableCell dir="ltr">{spec.brand}</TableCell>
      <TableCell dir="ltr" className="tabular-nums">{fmtNum(spec.ratedPowerKw)} kW</TableCell>
      <TableCell dir="ltr" className="tabular-nums">{fmtNum(spec.ratedSpeedRpm)} rpm</TableCell>
      <TableCell dir="ltr" className="tabular-nums">{fmtNum(spec.ratedVoltageV)} V</TableCell>
      <TableCell dir="ltr" className="tabular-nums">{fmtNum(spec.ratedCurrentA)} A</TableCell>
      <TableCell dir="ltr" className="tabular-nums">{fmtNum(spec.efficiencyPercent)}٪</TableCell>
      <TableCell dir="ltr" className="text-xs">{spec.frameSize} / {spec.insulationClass}</TableCell>
    </TableRow>
  );
}

export function CatalogSelector() {
  const [tab, setTab] = React.useState<CatalogTab>("breakers");
  const [query, setQuery] = React.useState("");
  const [breakerType, setBreakerType] = React.useState<string>("all");
  const [breakerCurve, setBreakerCurve] = React.useState<string>("all");
  const [motorCategory, setMotorCategory] = React.useState<string>("all");
  const [loadKw, setLoadKw] = React.useState(7.5);

  const breakers = React.useMemo(
    () =>
      filterBreakers({
        query,
        types: breakerType === "all" ? undefined : [breakerType as BreakerSpec["type"]],
        curves: breakerCurve === "all" ? undefined : [breakerCurve],
      }),
    [query, breakerType, breakerCurve],
  );
  const motors = React.useMemo(
    () => filterMotors({ query, categories: motorCategory === "all" ? undefined : [motorCategory] }),
    [query, motorCategory],
  );
  const suggestions = React.useMemo(() => recommendMotorsForLoad(loadKw).slice(0, 4), [loadKw]);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">منتقي معدات الصناعة — بيانات مرجعية حقيقية</CardTitle>
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant={tab === "breakers" ? "default" : "outline"} onClick={() => setTab("breakers")}>
            القواطع ({filterBreakers().length})
          </Button>
          <Button type="button" size="sm" variant={tab === "motors" ? "default" : "outline"} onClick={() => setTab("motors")}>
            المحركات ({filterMotors().length})
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1">
            <Label htmlFor="catalog-query">بحث نصي</Label>
            <Input
              id="catalog-query"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="مثال: Siemens أو NSX"
            />
          </div>
          {tab === "breakers" ? (
            <>
              <div className="space-y-1">
                <Label>النوع</Label>
                <Select value={breakerType} onValueChange={setBreakerType}>
                  <SelectTrigger aria-label="نوع القاطع"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">الكل</SelectItem>
                    {listBreakerTypes().map((type) => (
                      <SelectItem key={type} value={type}>{TYPE_LABELS[type] ?? type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>منحنى الفصل</Label>
                <Select value={breakerCurve} onValueChange={setBreakerCurve}>
                  <SelectTrigger aria-label="منحنى الفصل"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">الكل</SelectItem>
                    {listBreakerCurves().map((curve) => (
                      <SelectItem key={curve} value={curve} dir="ltr">{curve}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-1">
                <Label>الفئة</Label>
                <Select value={motorCategory} onValueChange={setMotorCategory}>
                  <SelectTrigger aria-label="فئة المحرك"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">الكل</SelectItem>
                    {listMotorCategories().map((category) => (
                      <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="load-kw">مُوصي بمحرك لحمل (كيلوواط)</Label>
                <Input
                  id="load-kw"
                  type="number"
                  min={0.1}
                  step={0.5}
                  value={loadKw}
                  onChange={(event) => setLoadKw(Number(event.target.value) || 0)}
                />
              </div>
            </>
          )}
        </div>

        <div className="overflow-x-auto rounded-xl border border-border">
          {tab === "breakers" ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>الطراز</TableHead>
                  <TableHead>العلامة</TableHead>
                  <TableHead>النوع</TableHead>
                  <TableHead>التيار</TableHead>
                  <TableHead>الأقطاب</TableHead>
                  <TableHead>المنحنى</TableHead>
                  <TableHead>قدرة القطع</TableHead>
                  <TableHead>المعيار</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {breakers.map((spec) => <BreakerRow key={spec.id} spec={spec} />)}
              </TableBody>
            </Table>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>الطراز</TableHead>
                  <TableHead>العلامة</TableHead>
                  <TableHead>القدرة</TableHead>
                  <TableHead>السرعة</TableHead>
                  <TableHead>الجهد</TableHead>
                  <TableHead>التيار</TableHead>
                  <TableHead>الكفاءة</TableHead>
                  <TableHead>الهيكل/العزل</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {motors.map((spec) => <MotorRow key={spec.id} spec={spec} />)}
              </TableBody>
            </Table>
          )}
        </div>

        {tab === "motors" && suggestions.length > 0 ? (
          <p className="text-xs text-muted-foreground">
            محركات موصى بها لحمل {loadKw} كيلوواط (+10٪ هامش):{" "}
            {suggestions.map((motor) => `${motor.model} (${motor.ratedPowerKw ?? 0}kW)`).join(" · ")}
          </p>
        ) : null}
        <p className="text-xs text-muted-foreground">
          علامات القواطع: {listBreakerBrands().join(" · ")} — علامات المحركات: {listMotorBrands().join(" · ")} —
          بيانات مستخرجة من المرجع الصناعي المُدقّق للمشروع.
        </p>
      </CardContent>
    </Card>
  );
}
