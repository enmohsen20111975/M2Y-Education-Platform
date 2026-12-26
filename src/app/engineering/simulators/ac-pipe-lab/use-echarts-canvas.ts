"use client";

import * as React from "react";

/**
 * Minimal ECharts lifecycle hook (S3-OPERA MEGA-F): lazy client import, SVG
 * renderer, resize handling, dispose on unmount. Option payloads come from
 * the pure builders in ac-pipe-options.ts.
 */

type EChartsModule = typeof import("echarts");

export function useEchartsCanvas(
  containerRef: React.RefObject<HTMLDivElement | null>,
  option: import("echarts").EChartsOption | null,
  enabled: boolean,
) {
  const chartRef = React.useRef<import("echarts").ECharts | null>(null);
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    let disposed = false;
    void (async () => {
      const echarts: EChartsModule = await import("echarts");
      if (disposed || !containerRef.current) return;
      chartRef.current = echarts.init(containerRef.current, undefined, { renderer: "svg" });
      setReady(true);
    })();
    const handleResize = () => chartRef.current?.resize();
    window.addEventListener("resize", handleResize);
    return () => {
      disposed = true;
      window.removeEventListener("resize", handleResize);
      chartRef.current?.dispose();
      chartRef.current = null;
      setReady(false);
    };
  }, [containerRef, enabled]);

  React.useEffect(() => {
    if (ready && option && chartRef.current) {
      chartRef.current.setOption(option, { notMerge: true });
    }
  }, [ready, option]);

  return chartRef;
}
