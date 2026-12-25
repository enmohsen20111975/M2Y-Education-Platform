"use client";

import * as React from "react";
import {
  DEFAULT_LOCALE,
  dirFor,
  getCopy,
  oppositeLocale,
  type Locale,
  type PlatformCopy,
} from "@/lib/i18n";

const LOCALE_STORAGE_KEY = "m2y-locale";
const LOCALE_CHANGE_EVENT = "m2y-locale-change";

function readPersistedLocale(): Locale | null {
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return stored === "ar" || stored === "en" ? stored : null;
  } catch {
    return null; // Storage unavailable (e.g. private mode) → default locale.
  }
}

/** Writes the locale to localStorage and notifies same-tab subscribers. */
function persistLocale(locale: Locale) {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // In-memory value still applies even when persistence fails.
  }
  window.dispatchEvent(new Event(LOCALE_CHANGE_EVENT));
}

/** localStorage is the canonical client locale store (cross-tab aware). */
function subscribeToLocaleChanges(onChange: () => void): () => void {
  window.addEventListener(LOCALE_CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(LOCALE_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export interface LocaleContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  toggleLocale: () => void;
  dir: "rtl" | "ltr";
  copy: PlatformCopy;
}

const LocaleContext = React.createContext<LocaleContextValue | null>(null);

/**
 * Client locale provider. The store starts at DEFAULT_LOCALE (identical to the
 * SSR snapshot, so no hydration mismatch); the persisted "m2y-locale" value is
 * adopted right after hydration via useSyncExternalStore. <html lang/dir> and
 * localStorage stay in sync with the active locale.
 */
export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const persisted = React.useSyncExternalStore(
    subscribeToLocaleChanges,
    readPersistedLocale,
    () => null, // server snapshot → DEFAULT_LOCALE
  );
  const locale = persisted ?? DEFAULT_LOCALE;

  React.useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dirFor(locale);
    persistLocale(locale);
  }, [locale]);

  const setLocale = React.useCallback((next: Locale) => {
    persistLocale(next);
  }, []);

  const toggleLocale = React.useCallback(() => {
    persistLocale(oppositeLocale(locale));
  }, [locale]);

  const value = React.useMemo<LocaleContextValue>(
    () => ({
      locale,
      setLocale,
      toggleLocale,
      dir: dirFor(locale),
      copy: getCopy(locale),
    }),
    [locale, setLocale, toggleLocale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

/** Accesses the app locale context. Throws when used outside LocaleProvider. */
export function useLocale(): LocaleContextValue {
  const context = React.useContext(LocaleContext);
  if (!context) {
    throw new Error("useLocale must be used within a LocaleProvider.");
  }
  return context;
}
