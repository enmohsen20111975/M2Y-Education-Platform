import type { EssayDifficulty } from "@/domains/school/essay-bank/types";

/**
 * Essay-bank UI presentation helpers (pure adaptation layer — no business
 * logic, Constitution §3/§4). Difficulty badges keep one canonical color
 * system across the list cards and the solution workbench.
 */
export const DIFFICULTY_BADGE_CLASS: Record<EssayDifficulty, string> = {
  standard: "border-emerald-600/40 bg-emerald-600/10 text-emerald-800 dark:text-emerald-300",
  "exam-level": "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300",
  "higher-order": "border-rose-600/40 bg-rose-600/10 text-rose-800 dark:text-rose-300",
};
