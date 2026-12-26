"use client";

import * as React from "react";
import Link from "next/link";
import { History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/shared/data-table";
import { StatusBanner } from "@/components/shared/status-banner";
import { HttpApiError, fetchJson } from "@/lib/http-client";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { SLUG_COPY } from "./copy";
import {
  formatPairs,
  formatRunStatus,
  historyToCsv,
  type RunHistoryItem,
  type RunsHistoryResponse,
  type ToolMetaInputField,
  type ToolMetaOutputField,
} from "../engineering-ui-helpers";

/** Triggers a client-side file download (pure artifact built by helpers). */
function downloadCsv(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

interface RunRow {
  id: string;
  statusLabel: string;
  inputsText: string;
  outputsText: string;
}

/**
 * Saved-runs history panel (Wave W5 UI) backed by GET
 * /api/v1/engineering/runs — guests get the explicit unauthenticated state
 * with a login CTA; signed-in users get a typed DataTable plus CSV export.
 */
export function RunHistory({
  slug,
  inputFields,
  outputFields,
}: {
  slug: string;
  inputFields: ToolMetaInputField[];
  outputFields: ToolMetaOutputField[];
}) {
  const { locale } = useLocale();
  const t = SLUG_COPY[locale];
  const [state, setState] = React.useState<"loading" | "ready" | "unauthenticated" | "error">("loading");
  const [runs, setRuns] = React.useState<RunHistoryItem[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  const [reloadToken, setReloadToken] = React.useState(0);

  const refetch = React.useCallback(() => {
    setState("loading");
    setReloadToken((token) => token + 1);
  }, []);

  React.useEffect(() => {
    let active = true;
    fetchJson<RunsHistoryResponse>(`/api/v1/engineering/runs?slug=${encodeURIComponent(slug)}`)
      .then((payload) => {
        if (!active) return;
        setRuns(payload.runs);
        setState("ready");
      })
      .catch((caught: unknown) => {
        if (!active) return;
        if (caught instanceof HttpApiError && caught.status === 401) {
          setState("unauthenticated");
          return;
        }
        setError(caught instanceof Error ? caught.message : null);
        setState("error");
      });
    return () => {
      active = false;
    };
  }, [slug, reloadToken]);

  const rows: RunRow[] = React.useMemo(
    () =>
      runs.map((run) => ({
        id: run.id,
        statusLabel: formatRunStatus(run.status),
        inputsText: formatPairs(inputFields, run.inputs),
        outputsText: formatPairs(outputFields, run.outputs),
      })),
    [runs, inputFields, outputFields],
  );

  function handleExport() {
    downloadCsv(`${slug}-history.csv`, historyToCsv(runs));
  }

  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
        <div className="space-y-1.5">
          <CardTitle className="flex items-center gap-2 text-base">
            <History className="h-4 w-4" aria-hidden="true" />
            {t.historyTitle}
          </CardTitle>
          <CardDescription>{t.historyHint}</CardDescription>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {state === "ready" && runs.length > 0 ? (
            <Button type="button" size="sm" variant="outline" onClick={handleExport}>
              {t.exportCsv}
            </Button>
          ) : null}
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={refetch}
            aria-label={t.refreshAria}
          >
            {t.refresh}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {state === "loading" ? <StatusBanner state="loading" /> : null}
        {state === "unauthenticated" ? (
          <StatusBanner
            state="unauthenticated"
            action={
              <Button asChild size="sm">
                <Link href="/login">{t.loginCta}</Link>
              </Button>
            }
          />
        ) : null}
        {state === "error" ? (
          <StatusBanner
            state="error"
            message={error ?? undefined}
            action={
              <Button type="button" size="sm" variant="outline" onClick={refetch}>
                {t.retry}
              </Button>
            }
          />
        ) : null}
        {state === "ready" ? (
          <DataTable<RunRow>
            caption={`${t.historyCaption} ${slug}`}
            keyOf={(row) => row.id}
            rows={rows}
            emptyTitle={t.historyEmptyTitle}
            emptyMessage={t.historyEmptyMessage}
            columns={[
              { key: "statusLabel", header: t.colStatus, className: "whitespace-nowrap" },
              { key: "inputsText", header: t.colInputs, className: "min-w-64 text-xs" },
              { key: "outputsText", header: t.colOutputs, className: "min-w-64 text-xs" },
            ]}
          />
        ) : null}
      </CardContent>
    </Card>
  );
}
