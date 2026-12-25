"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchJson } from "@/lib/http-client";
import type { CmrpOverviewPayload } from "@/domains/certifications/cmrp-service";

/**
 * Single shared loader for the CMRP public overview payload (used by both
 * /certifications and /certifications/cmrp — no duplicated fetching logic).
 * Initial render is a loading state; refetches keep the previous data visible
 * (stale-while-revalidate) instead of flashing a synchronous loading state.
 */
export function useCmrpOverview() {
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [data, setData] = useState<CmrpOverviewPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const refetch = useCallback(() => setReloadToken((token) => token + 1), []);

  useEffect(() => {
    let active = true;
    fetchJson<CmrpOverviewPayload>("/api/v1/certifications/cmrp")
      .then((payload) => {
        if (!active) return;
        setData(payload);
        setState("ready");
      })
      .catch((caught) => {
        if (!active) return;
        setError(caught instanceof Error ? caught.message : null);
        setState("error");
      });
    return () => {
      active = false;
    };
  }, [reloadToken]);

  return { state, data, error, refetch };
}
