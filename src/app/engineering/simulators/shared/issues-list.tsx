"use client";

import * as React from "react";
import { AlertTriangle, Info } from "lucide-react";
import type { SimulatorIssue } from "@/domains/engineering/simulators/shared/issues";

/**
 * Shared structured-issues list (Constitution §11.6 — explicit states, zero
 * silent fallbacks). Warnings render amber; informational codes render muted.
 */
const INFO_CODES = new Set(["MULTI_SOURCE", "BLOCKED_BRANCH", "RELIEF_OPEN"]);

export function IssuesList({ issues }: { issues: SimulatorIssue[] }) {
  if (issues.length === 0) return null;
  return (
    <ul className="grid gap-2" aria-label="تنبيهات المحاكاة">
      {issues.map((issue, index) => {
        const info = INFO_CODES.has(issue.code);
        return (
          <li
            key={`${issue.code}-${index}`}
            className={
              info
                ? "flex items-start gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 text-sm text-muted-foreground"
                : "flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/5 px-3 py-2 text-sm text-amber-800 dark:text-amber-300"
            }
          >
            {info ? (
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{issue.messageAr}</span>
          </li>
        );
      })}
    </ul>
  );
}
