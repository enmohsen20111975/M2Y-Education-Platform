"use client";

import { useEffect, useState } from "react";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { Button } from "@/components/ui/button";
import { StatusBanner } from "@/components/shared/status-banner";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { apiErrorMessage, fetchJson } from "@/lib/http-client";

/** Read-only audit trail view (GET /api/v1/admin/audit is SUPER_ADMIN-guarded). */

interface AuditRow {
  id: string;
  actorEmail: string | null;
  action: string;
  entityType: string | null;
  entityId: string | null;
  createdAt: string;
}

export function AuditPanel() {
  const { copy } = useLocale();
  const [rows, setRows] = useState<AuditRow[] | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;
    fetchJson<{ logs: AuditRow[]; total: number }>("/api/v1/admin/audit?limit=50")
      .then((payload) => {
        if (!active) return;
        setRows(payload.logs);
        setTotal(payload.total);
        setError(null);
      })
      .catch((caught) => {
        if (!active) return;
        setError(apiErrorMessage(caught, copy.common.error));
      });
    return () => {
      active = false;
    };
  }, [reloadToken, copy.common.error]);

  const columns: Array<DataTableColumn<AuditRow>> = [
    { key: "action", header: copy.admin.action, render: (row) => <span dir="ltr" className="font-medium">{row.action}</span> },
    { key: "actorEmail", header: copy.admin.actor, render: (row) => <span dir="ltr">{row.actorEmail ?? "—"}</span> },
    {
      key: "entity",
      header: copy.admin.entity,
      render: (row) => (row.entityType ? `${row.entityType}:${row.entityId ?? ""}` : "—"),
    },
    {
      key: "createdAt",
      header: copy.admin.createdAt,
      render: (row) => new Date(row.createdAt).toLocaleString("ar"),
    },
  ];

  if (error) {
    return <StatusBanner state="error" message={error} />;
  }
  if (rows === null) {
    return <StatusBanner state="loading" />;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">{total !== null ? `${total} events` : ""}</p>
        <Button size="sm" variant="ghost" onClick={() => setReloadToken((token) => token + 1)}>
          {copy.actions.retry}
        </Button>
      </div>
      <DataTable columns={columns} rows={rows} keyOf={(row) => row.id} emptyTitle={copy.admin.noAudit} />
    </div>
  );
}
