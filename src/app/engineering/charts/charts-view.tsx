"use client";

import dynamic from "next/dynamic";

/**
 * Client shell for the Engineering Curves Workbench (S3-OPERA): the ECharts
 * canvas is browser-only (SVG renderer + window measurements), so the
 * workbench mounts with { ssr: false } exactly like the platform's other
 * client-only tools.
 */

const ChartsWorkbench = dynamic(() => import("./charts-workbench").then((mod) => mod.ChartsWorkbench), {
  ssr: false,
  loading: () => (
    <div className="flex h-[460px] items-center justify-center rounded-xl border bg-muted/30 text-sm text-muted-foreground">
      Loading curves engine…
    </div>
  ),
});

export function ChartsView() {
  return <ChartsWorkbench />;
}
