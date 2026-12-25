"use client";

import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { Download, Play, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

/**
 * Shared simulator layout (Wave W8-C): preset selector, add-component
 * toolbar, interactive canvas slot, parameters slot and results slot.
 * Both simulators render through this single shell — no duplicated layout.
 */
export interface SimulatorShellProps {
  badgeAr: string;
  titleAr: string;
  descriptionAr: string;
  presets: { key: string; labelAr: string }[];
  activePresetKey: string;
  onPresetChange: (key: string) => void;
  addButtons: { kind: string; labelAr: string; icon: LucideIcon }[];
  onAddComponent: (kind: string) => void;
  hintAr: string;
  canvas: React.ReactNode;
  paramsTitleAr: string;
  paramsPanel: React.ReactNode;
  results: React.ReactNode;
  onRun: () => void;
  onExport: () => void;
  onReset: () => void;
}

export function SimulatorShell({
  badgeAr,
  titleAr,
  descriptionAr,
  presets,
  activePresetKey,
  onPresetChange,
  addButtons,
  onAddComponent,
  hintAr,
  canvas,
  paramsTitleAr,
  paramsPanel,
  results,
  onRun,
  onExport,
  onReset,
}: SimulatorShellProps) {
  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <Badge variant="secondary">{badgeAr}</Badge>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{titleAr}</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">{descriptionAr}</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="gap-4">
          <CardHeader className="space-y-3">
            <div className="flex flex-wrap items-end gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="simulator-preset" className="text-xs">قالب جاهز</Label>
                <Select value={activePresetKey} onValueChange={onPresetChange}>
                  <SelectTrigger id="simulator-preset" className="w-64">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {presets.map((preset) => (
                      <SelectItem key={preset.key} value={preset.key}>
                        {preset.labelAr}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button type="button" size="sm" variant="outline" onClick={onReset}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                استعادة القالب
              </Button>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="إضافة عنصر">
              {addButtons.map((button) => (
                <Button key={button.kind} type="button" size="sm" variant="outline" onClick={() => onAddComponent(button.kind)}>
                  <button.icon className="h-4 w-4" aria-hidden="true" />
                  {button.labelAr}
                </Button>
              ))}
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {canvas}
            <p className="text-xs leading-6 text-muted-foreground">{hintAr}</p>
            <div className="flex flex-wrap gap-3">
              <Button type="button" onClick={onRun} className="h-11 flex-1 text-base font-semibold">
                <Play className="h-5 w-5" aria-hidden="true" />
                تشغيل المحاكاة
              </Button>
              <Button type="button" variant="outline" className="h-11" onClick={onExport}>
                <Download className="h-4 w-4" aria-hidden="true" />
                تصدير JSON
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="h-fit lg:sticky lg:top-6">
          <CardHeader>
            <CardTitle className="text-base">{paramsTitleAr}</CardTitle>
            <CardDescription>اضغط على أي عنصر في اللوحة لتعديل معاملاته.</CardDescription>
          </CardHeader>
          <CardContent className="max-h-[420px] overflow-y-auto">{paramsPanel}</CardContent>
        </Card>
      </div>

      <section aria-label="نتائج المحاكاة" className="space-y-4">
        {results}
      </section>
    </div>
  );
}
