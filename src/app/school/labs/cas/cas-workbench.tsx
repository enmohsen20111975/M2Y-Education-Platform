"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronLeft, Eraser, Play, Sigma } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { CAS_LABELS } from "@/domains/school/cas/cas-labels";
import { runCasOperation } from "@/domains/school/cas/cas-engine";
import { CAS_PRESETS } from "@/domains/school/cas/cas-presets";
import {
  CAS_OPERATIONS,
  CAS_OPERATION_META,
  type CasOperation,
  type CasRunOutcome,
} from "@/domains/school/cas/cas-types";
import { MathKeypad } from "./math-keypad";
import { CasResultPanel } from "./cas-result-panel";

const QUICK_VARIABLES = ["x", "y", "t", "a", "b"] as const;

/**
 * Symbolic CAS workbench (Wave S3-EDGE, /school/labs/cas): visual keypad →
 * validated engine → KaTeX result with a human explanation of what was
 * applied. Fully AR/EN via useLocale(); every outcome is deterministic.
 */
export function CasWorkbench() {
  const { locale } = useLocale();
  const t = CAS_LABELS[locale];
  const metaByOp = CAS_OPERATION_META;

  const [input, setInput] = React.useState("");
  const [op, setOp] = React.useState<CasOperation>("simplify");
  const [variable, setVariable] = React.useState("x");
  const [order, setOrder] = React.useState<1 | 2>(1);
  const [outcome, setOutcome] = React.useState<CasRunOutcome | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  const meta = metaByOp[op];

  const run = React.useCallback(
    (request?: { input?: string; op?: CasOperation; variable?: string; order?: 1 | 2 }) => {
      const nextInput = request?.input ?? input;
      const nextOp = request?.op ?? op;
      const nextVariable = request?.variable ?? variable;
      const nextOrder = request?.order ?? order;
      const outcomeRun = runCasOperation({
        op: nextOp,
        input: nextInput,
        variable: nextVariable,
        order: nextOrder,
      });
      setOutcome(outcomeRun);
      return outcomeRun;
    },
    [input, op, variable, order],
  );

  const applyPreset = React.useCallback(
    (presetId: string) => {
      const preset = CAS_PRESETS.find((candidate) => candidate.id === presetId);
      if (!preset) return;
      setInput(preset.input);
      setOp(preset.op);
      setVariable(preset.variable ?? "x");
      setOrder((preset.order ?? 1) === 2 ? 2 : 1);
      setOutcome(
        runCasOperation({
          op: preset.op,
          input: preset.input,
          variable: preset.variable ?? "x",
          order: preset.order ?? 1,
        }),
      );
    },
    [],
  );

  return (
    <div className="space-y-6" dir={locale === "ar" ? "rtl" : "ltr"}>
      <nav aria-label="breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <Link href="/school" className="hover:text-foreground">{t.breadcrumbSchool}</Link>
        <span aria-hidden="true">/</span>
        <Link href="/school/labs" className="hover:text-foreground">{t.breadcrumbLabs}</Link>
        <span aria-hidden="true">/</span>
        <span className="text-foreground">{t.badge}</span>
      </nav>

      <header className="space-y-3">
        <Badge variant="secondary" className="gap-1">
          <Sigma className="h-3.5 w-3.5" aria-hidden="true" />
          {t.badge}
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t.title}</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">{t.subtitle}</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-lg">{t.inputLabel}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cas-input">{t.inputLabel}</Label>
              <input
                id="cas-input"
                ref={inputRef}
                dir="ltr"
                autoComplete="off"
                spellCheck={false}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-base ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder={t.inputPlaceholder}
                aria-label={t.inputAria}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    run();
                  }
                }}
              />
            </div>

            <MathKeypad
              inputRef={inputRef}
              value={input}
              onValueChange={setInput}
              keypadHint={t.keypadHint}
              keypadLabel={t.keypadLabel}
              backspaceAria={locale === "ar" ? "حذف حرف" : "Backspace"}
            />

            <div className="space-y-2">
              <Label>{t.operationLabel}</Label>
              <div className="flex flex-wrap gap-2" role="group" aria-label={t.operationLabel}>
                {CAS_OPERATIONS.map((candidate) => {
                  const candidateMeta = metaByOp[candidate];
                  const active = candidate === op;
                  return (
                    <Button
                      key={candidate}
                      type="button"
                      size="sm"
                      variant={active ? "default" : "outline"}
                      aria-pressed={active}
                      onClick={() => setOp(candidate)}
                    >
                      {locale === "ar" ? candidateMeta.labelAr : candidateMeta.labelEn}
                    </Button>
                  );
                })}
              </div>
              <p className="text-xs leading-6 text-muted-foreground">
                {locale === "ar" ? meta.descAr : meta.descEn}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {meta.requiresVariable ? (
                <div className="space-y-2">
                  <Label htmlFor="cas-variable">{t.variableLabel}</Label>
                  <div className="flex items-center gap-2">
                    <input
                      id="cas-variable"
                      dir="ltr"
                      maxLength={1}
                      className="h-10 w-16 rounded-md border border-input bg-background px-3 text-center font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      value={variable}
                      aria-label={t.variableLabel}
                      onChange={(event) => setVariable(event.target.value.toLowerCase())}
                    />
                    {QUICK_VARIABLES.map((letter) => (
                      <Button
                        key={letter}
                        type="button"
                        size="sm"
                        variant={variable === letter ? "secondary" : "ghost"}
                        className="h-8 px-2 font-mono"
                        aria-pressed={variable === letter}
                        onClick={() => setVariable(letter)}
                      >
                        {letter}
                      </Button>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">{t.variableHint}</p>
                </div>
              ) : null}
              {meta.supportsOrder ? (
                <div className="space-y-2">
                  <Label>{t.orderLabel}</Label>
                  <div className="flex gap-2" role="group" aria-label={t.orderLabel}>
                    <Button size="sm" variant={order === 1 ? "default" : "outline"} aria-pressed={order === 1} onClick={() => setOrder(1)}>
                      {t.order1}
                    </Button>
                    <Button size="sm" variant={order === 2 ? "default" : "outline"} aria-pressed={order === 2} onClick={() => setOrder(2)}>
                      {t.order2}
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={() => run()} className="gap-2">
                <Play className="h-4 w-4" aria-hidden="true" />
                {t.runButton}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="gap-2"
                onClick={() => {
                  setInput("");
                  setOutcome(null);
                  inputRef.current?.focus();
                }}
              >
                <Eraser className="h-4 w-4" aria-hidden="true" />
                {t.clearButton}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">{t.hintBar}</p>
          </CardContent>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          {outcome ? (
            <CasResultPanel outcome={outcome} meta={meta} t={t} locale={locale} />
          ) : null}

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t.presetsTitle}</CardTitle>
              <p className="text-xs text-muted-foreground">{t.presetsHint}</p>
            </CardHeader>
            <CardContent className="grid gap-2">
              {CAS_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className="flex items-center justify-between gap-3 rounded-lg border p-3 text-start transition-colors hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  onClick={() => applyPreset(preset.id)}
                >
                  <span className="space-y-0.5">
                    <span className="block text-sm font-semibold">
                      {locale === "ar" ? preset.labelAr : preset.labelEn}
                    </span>
                    <span className="block text-xs leading-5 text-muted-foreground">
                      {locale === "ar" ? preset.noteAr : preset.noteEn}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-primary">
                    {t.tryPreset}
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
