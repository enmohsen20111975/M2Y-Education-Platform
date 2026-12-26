import type { MasteryLevel } from "@/domains/school/question-bank/types";

/**
 * Question-bank UI presentation helpers (pure adaptation layer — no business
 * logic, Constitution §3/§4). Mastery badges keep one canonical color system
 * across the diagnostic report and remedial plan; countdown stays numeric and
 * deterministic for tests.
 */

export const MASTERY_BADGE_CLASS: Record<MasteryLevel, string> = {
  strong: "border-emerald-600/40 bg-emerald-600/10 text-emerald-800 dark:text-emerald-300",
  "needs-review": "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300",
  "weakness-hotspot": "border-rose-600/40 bg-rose-600/10 text-rose-800 dark:text-rose-300",
};

/** Deterministic countdown label: 125 → "02:05" (mm:ss, zero-padded). */
export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/** Bar width class for accuracy percentages (bounded 0–100). */
export function accuracyBarWidth(accuracyPct: number): string {
  return `${Math.min(100, Math.max(0, Math.round(accuracyPct)))}%`;
}
