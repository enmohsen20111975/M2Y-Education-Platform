"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBanner } from "@/components/shared/status-banner";
import type { SolverRow } from "./solver-format";

/**
 * Tiny presentation primitives shared by the Math & Physics solver panels
 * (one canonical set per Constitution §3 — the panels only compose them).
 */

export function SolverPanel({
  title,
  description,
  children,
}: {
  title: string;
  description?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent className="space-y-4">{children}</CardContent>
    </Card>
  );
}

export function SolverNumberField({
  id,
  label,
  value,
  onChange,
  step,
  placeholder,
}: {
  id: string;
  label: React.ReactNode;
  value: string;
  onChange: (value: string) => void;
  step?: string;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="number"
        inputMode="decimal"
        step={step ?? "any"}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        dir="ltr"
      />
    </div>
  );
}

export function SolverSelectField({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: Array<{ value: string; labelAr: string }>;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.labelAr}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function SolverRows({ rows }: { rows: readonly SolverRow[] }) {
  return (
    <div className="grid gap-2" aria-live="polite">
      {rows.map((row) => (
        <div
          key={row.label}
          className="flex flex-wrap items-baseline justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2"
        >
          <span className="text-sm text-muted-foreground" dir="ltr">
            {row.label}
          </span>
          <span className="font-semibold tabular-nums" dir="ltr">
            {row.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export function SolverError({ message }: { message: string | null }) {
  if (!message) return null;
  return <StatusBanner state="error" title="تعذر الحساب" message={message} />;
}

/** Parses one numeric field; returns null when blank (caller decides policy). */
export function parseSolverNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  const value = Number(trimmed);
  return Number.isFinite(value) ? value : null;
}
