import { describe, expect, it } from "vitest";
import {
  COPY,
  DEFAULT_LOCALE,
  dirFor,
  getCopy,
  localeLabel,
  LOCALES,
  oppositeLocale,
  resolveLocale,
} from "@/lib/i18n";

/**
 * i18n contract tests (Constitution §5.6): all user-facing copy flows through
 * i18n with full ar/en key parity — a missing translation must fail loudly.
 */

function collectKeys(value: unknown, prefix = ""): string[] {
  if (value === null || typeof value !== "object") return [prefix];
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
    collectKeys(child, prefix ? `${prefix}.${key}` : key),
  );
}

describe("locale primitives", () => {
  it("defaults to Arabic and exposes exactly two locales", () => {
    expect(DEFAULT_LOCALE).toBe("ar");
    expect(LOCALES).toEqual(["ar", "en"]);
  });

  it("maps locales to reading directions (RTL/LTR)", () => {
    expect(dirFor("ar")).toBe("rtl");
    expect(dirFor("en")).toBe("ltr");
  });

  it("resolves and toggles locales defensively", () => {
    expect(resolveLocale("en")).toBe("en");
    expect(resolveLocale("ar")).toBe("ar");
    expect(resolveLocale("fr")).toBe("ar"); // unknown values fall back to default
    expect(resolveLocale(null)).toBe("ar");
    expect(oppositeLocale("ar")).toBe("en");
    expect(oppositeLocale("en")).toBe("ar");
    expect(localeLabel("ar")).toBe("العربية");
    expect(localeLabel("en")).toBe("English");
  });
});

describe("copy integrity", () => {
  it("keeps full ar/en key parity (no missing translations)", () => {
    const arKeys = collectKeys(COPY.ar).sort();
    const enKeys = collectKeys(COPY.en).sort();
    expect(enKeys).toEqual(arKeys);
  });

  it("returns the requested locale copy object", () => {
    expect(getCopy("en")).toBe(COPY.en);
    expect(getCopy()).toBe(COPY.ar);
  });

  it("keeps every leaf string non-empty in both locales", () => {
    for (const locale of LOCALES) {
      const leaves = collectKeys(COPY[locale]);
      for (const key of leaves) {
        const value = key
          .split(".")
          .reduce<unknown>(
            (accumulator, part) =>
              accumulator && typeof accumulator === "object"
                ? (accumulator as Record<string, unknown>)[part]
                : undefined,
            COPY[locale],
          );
        expect(value, `${locale}:${key}`).toBeTruthy();
      }
    }
  });

  it("covers the Wave-3/4 surfaces explicitly", () => {
    for (const locale of LOCALES) {
      expect(COPY[locale].auth.loginTitle).toBeTruthy();
      expect(COPY[locale].dashboard.courses).toBeTruthy();
      expect(COPY[locale].cmrp.curriculum).toBeTruthy();
      expect(COPY[locale].cmrp.pillarPerformance).toBeTruthy();
      expect(COPY[locale].admin.pendingPayments).toBeTruthy();
      expect(COPY[locale].common.forbiddenHint).toBeTruthy();
    }
  });
});
