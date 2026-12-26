"use client";

import dynamic from "next/dynamic";

/**
 * Client shell for the Mermaid Studio (S3-OPERA): mermaid.render needs a
 * live DOM, so the studio mounts with { ssr: false } like every other
 * client-only tool on the platform.
 */

const MermaidStudio = dynamic(() => import("./mermaid-studio").then((mod) => mod.MermaidStudio), {
  ssr: false,
  loading: () => (
    <div className="flex h-[420px] items-center justify-center rounded-xl border bg-muted/30 text-sm text-muted-foreground">
      Loading Mermaid engine…
    </div>
  ),
});

export function MermaidStudioView() {
  return <MermaidStudio />;
}
