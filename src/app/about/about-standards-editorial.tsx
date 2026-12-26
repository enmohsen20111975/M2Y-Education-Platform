"use client";

import * as React from "react";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { aboutCopyFor } from "./copy";

/**
 * /about sections: the international-standards grid (SMRP, ISO 55000, IEC,
 * NEC, ASME, API) and the five-station editorial review process (Wave
 * S2-BRAVE). Split from the main view to respect Constitution §5 line caps.
 */
export function AboutStandardsAndEditorial() {
  const { locale } = useLocale();
  const copy = aboutCopyFor(locale);

  return (
    <>
      <section aria-labelledby="about-standards" className="space-y-4">
        <h2 id="about-standards" className="text-xl font-bold sm:text-2xl">
          {copy.standards.title}
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {copy.standards.subtitle}
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {copy.standards.items.map((standard) => (
            <article
              key={standard.code}
              className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5 shadow-xs"
            >
              <span className="inline-flex w-fit items-center rounded-lg border border-sector-eng-border bg-sector-eng-soft px-2.5 py-1 text-xs font-bold tracking-wide text-sector-eng-strong">
                <bdi dir="ltr">{standard.code}</bdi>
              </span>
              <h3 className="text-sm font-bold text-foreground">{standard.name}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {standard.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="about-editorial" className="space-y-4">
        <h2 id="about-editorial" className="text-xl font-bold sm:text-2xl">
          {copy.editorial.title}
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {copy.editorial.subtitle}
        </p>
        <ol className="space-y-3">
          {copy.editorial.steps.map((step) => (
            <li
              key={step.title}
              className="rounded-xl border border-border bg-card p-5 shadow-xs"
            >
              <h3 className="text-sm font-bold text-foreground">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
