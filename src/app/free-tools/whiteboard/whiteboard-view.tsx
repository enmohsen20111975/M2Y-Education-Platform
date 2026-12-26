"use client";

import dynamic from "next/dynamic";

/**
 * Client shell for the Freehand Engineering Whiteboard (S3-OPERA MEGA-F):
 * pointer capture and Canvas PNG export are browser-only, so the studio
 * mounts with { ssr: false }.
 */

const WhiteboardStudio = dynamic(() => import("./whiteboard-studio").then((mod) => mod.WhiteboardStudio), {
  ssr: false,
  loading: () => (
    <div className="flex h-[420px] items-center justify-center rounded-xl border bg-muted/30 text-sm text-muted-foreground">
      Loading whiteboard…
    </div>
  ),
});

export function WhiteboardView() {
  return <WhiteboardStudio />;
}
