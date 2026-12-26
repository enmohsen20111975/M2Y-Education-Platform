"use client";

import dynamic from "next/dynamic";

/**
 * Client shell for the AC/RLC + Pipe Network Lab (S3-OPERA MEGA-F): ECharts
 * canvases are browser-only, so the lab mounts with { ssr: false }.
 */

const AcPipeLab = dynamic(() => import("./ac-pipe-lab").then((mod) => mod.AcPipeLab), {
  ssr: false,
  loading: () => (
    <div className="flex h-[420px] items-center justify-center rounded-xl border bg-muted/30 text-sm text-muted-foreground">
      Loading lab engines…
    </div>
  ),
});

export function AcPipeLabView() {
  return <AcPipeLab />;
}
