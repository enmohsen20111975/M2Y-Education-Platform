"use client";

import type { ReactNode } from "react";
import { MathText } from "@/components/shared/lesson/math-text";

/**
 * Shared simulator chrome (S3-FOX Part 3): slider control, readout grid,
 * and sim frame — reused by all 16 interactive simulators.
 */
export function SimSlider({ label, unit, min, max, step = 1, value, onChange }: {
  label: string; unit?: string; min: number; max: number; step?: number;
  value: number; onChange: (value: number) => void;
}) {
  return (
    <label className="block space-y-1">
      <span className="flex items-baseline justify-between text-xs font-bold text-foreground">
        <MathText>{label}</MathText>
        <span dir="ltr" className="rounded bg-primary/10 px-1.5 text-[11px] font-black text-primary">
          {value}{unit ? ` ${unit}` : ""}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-muted accent-[var(--primary)]"
        aria-label={label}
      />
    </label>
  );
}

export function SimToggle({ label, options, value, onChange }: {
  label: string; options: Array<{ id: string; label: string }>;
  value: string; onChange: (id: string) => void;
}) {
  return (
    <div className="space-y-1">
      <span className="text-xs font-bold"><MathText>{label}</MathText></span>
      <div className="flex flex-wrap gap-1">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => onChange(option.id)}
            className={`rounded-lg border px-2 py-1 text-xs font-bold transition-colors ${value === option.id ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-accent"}`}
          >
            <MathText>{option.label}</MathText>
          </button>
        ))}
      </div>
    </div>
  );
}

export function Readout({ items }: { items: Array<{ label: string; value: string; accent?: boolean }> }) {
  return (
    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
      {items.map((item) => (
        <div key={item.label} className={`rounded-lg border px-2 py-1.5 ${item.accent ? "border-primary/40 bg-primary/5" : "bg-card"}`}>
          <p className="text-[10px] text-muted-foreground"><MathText>{item.label}</MathText></p>
          <p dir="ltr" className="text-sm font-black leading-5">{item.value}</p>
        </div>
      ))}
    </div>
  );
}

export function SimFrame({ titleAr, titleEn, noteAr, visual, controls }: {
  titleAr: string; titleEn: string; noteAr: string; visual: ReactNode; controls: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
      <div className="border-b bg-muted/20 px-3 py-2">
        <h3 className="text-sm font-bold"><MathText>{titleAr}</MathText></h3>
        <p className="text-[10px] text-muted-foreground">{titleEn}</p>
      </div>
      <div className="grid gap-3 p-3 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="rounded-xl border bg-muted/20 p-2">{visual}</div>
          <p className="mt-1.5 text-[11px] leading-5 text-muted-foreground"><MathText>{noteAr}</MathText></p>
        </div>
        <div className="flex flex-col gap-2.5 lg:col-span-2">
          {controls}
        </div>
      </div>
    </div>
  );
}
