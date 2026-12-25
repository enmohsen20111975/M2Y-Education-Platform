"use client";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { StatusBanner } from "@/components/shared/status-banner";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { apiErrorMessage, fetchJson, postJson } from "@/lib/http-client";

/**
 * SUPER_ADMIN payment review queue: pending payments (CMRP unlock requests)
 * with verify / reject actions. Rejection requires a reason; both decisions
 * are executed server-side and audited (no client-side trust).
 */

interface AdminPaymentRow {
  id: string;
  userEmail: string | null;
  amountCents: number;
  currency: string;
  method: string | null;
  reference: string | null;
  status: string;
  productSlug: string | null;
  createdAt: string;
}

const STATUS_FILTERS = ["PENDING", "VERIFIED", "REJECTED", "EXPIRED"] as const;

export function PaymentsPanel() {
  const { copy } = useLocale();
  const [rows, setRows] = useState<AdminPaymentRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<(typeof STATUS_FILTERS)[number]>("PENDING");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<AdminPaymentRow | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;
    fetchJson<{ payments: AdminPaymentRow[] }>(`/api/v1/billing/admin/payments?status=${filter}`)
      .then((payload) => {
        if (!active) return;
        setRows(payload.payments);
        setError(null);
      })
      .catch((caught) => {
        if (!active) return;
        setError(apiErrorMessage(caught, copy.common.error));
      });
    return () => {
      active = false;
    };
  }, [filter, reloadToken, copy.common.error]);

  async function decide(payment: AdminPaymentRow, decision: "VERIFIED" | "REJECTED", reason?: string) {
    setBusyId(payment.id);
    setNotice(null);
    try {
      await postJson(`/api/v1/billing/payments/${payment.id}/verify`, {
        decision,
        rejectionReason: reason,
      });
      setNotice(decision === "VERIFIED" ? copy.admin.verifySuccess : copy.admin.rejectSuccess);
      setReloadToken((token) => token + 1);
    } catch (caught) {
      setError(apiErrorMessage(caught, copy.common.error));
    } finally {
      setBusyId(null);
      setRejecting(null);
      setRejectReason("");
    }
  }

  const columns: Array<DataTableColumn<AdminPaymentRow>> = [
    { key: "userEmail", header: copy.admin.user, render: (row) => <span dir="ltr">{row.userEmail ?? "—"}</span> },
    {
      key: "amountCents",
      header: copy.admin.amount,
      render: (row) => `${(row.amountCents / 100).toLocaleString("ar-EG")} ${row.currency}`,
    },
    { key: "method", header: copy.cmrp.method, render: (row) => <Badge variant="outline">{row.method ?? "—"}</Badge> },
    { key: "reference", header: copy.cmrp.reference, render: (row) => row.reference ?? "—" },
    {
      key: "createdAt",
      header: copy.admin.createdAt,
      render: (row) => new Date(row.createdAt).toLocaleString("ar"),
    },
    {
      key: "actions",
      header: copy.admin.action,
      render: (row) =>
        row.status === "PENDING" ? (
          <span className="flex gap-2">
            <Button
              size="sm"
              disabled={busyId === row.id}
              onClick={() => void decide(row, "VERIFIED")}
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              {copy.admin.verify}
            </Button>
            <Button
              size="sm"
              variant="destructive"
              disabled={busyId === row.id}
              onClick={() => {
                setRejecting(row);
                setRejectReason("");
              }}
            >
              <X className="h-4 w-4" aria-hidden="true" />
              {copy.admin.reject}
            </Button>
          </span>
        ) : (
          <Badge variant={row.status === "VERIFIED" ? "default" : "outline"}>{row.status}</Badge>
        ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label={copy.admin.paymentStatus}>
        {STATUS_FILTERS.map((status) => (
          <Button
            key={status}
            size="sm"
            variant={filter === status ? "default" : "outline"}
            aria-pressed={filter === status}
            onClick={() => setFilter(status)}
          >
            {status}
          </Button>
        ))}
        <Button size="sm" variant="ghost" onClick={() => setReloadToken((token) => token + 1)}>
          {copy.actions.retry}
        </Button>
      </div>

      {notice ? <StatusBanner state="success" title={notice} /> : null}
      {error ? <StatusBanner state="error" message={error} /> : null}

      {rows === null && !error ? (
        <StatusBanner state="loading" />
      ) : (
        <DataTable
          columns={columns}
          rows={rows ?? []}
          keyOf={(row) => row.id}
          emptyTitle={copy.admin.noPayments}
        />
      )}

      <Dialog open={rejecting !== null} onOpenChange={(open) => (open ? null : setRejecting(null))}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{copy.admin.reject}</DialogTitle>
            <DialogDescription>{rejecting?.userEmail ?? ""}</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="reject-reason">{copy.admin.rejectReason}</Label>
            <Textarea
              id="reject-reason"
              value={rejectReason}
              onChange={(event) => setRejectReason(event.target.value)}
              placeholder={copy.admin.rejectReasonPlaceholder}
              rows={3}
              maxLength={300}
            />
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">{copy.actions.cancel}</Button>
            </DialogClose>
            <Button
              variant="destructive"
              disabled={rejectReason.trim().length === 0 || busyId !== null}
              onClick={() => rejecting && void decide(rejecting, "REJECTED", rejectReason.trim())}
            >
              {copy.admin.reject}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
