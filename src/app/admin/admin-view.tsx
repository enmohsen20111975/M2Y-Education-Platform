"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBanner } from "@/components/shared/status-banner";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { apiErrorMessage, fetchJson } from "@/lib/http-client";
import { AuditPanel } from "./audit-panel";
import { CONTENT_STUDIO_COPY } from "./content-studio-copy";
import { ContentStudioPanel } from "./content-studio-panel";
import { PaymentsPanel } from "./payments-panel";

/**
 * Minimal admin console (Wave 4): pending-payment review (verify/reject to
 * unlock CMRP access) and the audit trail. Authorization is enforced
 * server-side on every API; this UI only reflects the SUPER_ADMIN role.
 * W8-A adds the modular "إدارة المحتوى" Content Studio tab.
 * S3-DRAGON adds the read-only "المنهج المصري والجودة" Curriculum & Quality
 * panel: the server computes its snapshot in page.tsx and injects it here as
 * a rendered element (client tree never touches content loaders directly).
 */
export interface AdminViewProps {
  /** Server-rendered read-only Curriculum & Quality panel element. */
  curriculumQualityPanel?: ReactNode;
}

export function AdminView({ curriculumQualityPanel }: AdminViewProps) {
  const { locale, copy } = useLocale();
  const [state, setState] = useState<"loading" | "forbidden" | "unauthenticated" | "ready" | "error">("loading");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchJson<{ user: { role: string } }>("/api/v1/auth/me")
      .then((payload) => {
        if (!active) return;
        setState(payload.user.role === "SUPER_ADMIN" ? "ready" : "forbidden");
      })
      .catch((caught) => {
        if (!active) return;
        const status =
          caught instanceof Error && "status" in caught ? (caught as { status: number }).status : 0;
        if (status === 401) setState("unauthenticated");
        else {
          setError(apiErrorMessage(caught, copy.common.error));
          setState("error");
        }
      });
    return () => {
      active = false;
    };
  }, [copy.common.error]);

  if (state === "loading") {
    return <StatusBanner state="loading" />;
  }
  if (state === "unauthenticated") {
    return (
      <StatusBanner
        state="unauthenticated"
        title={copy.common.requiredLogin}
        action={
          <Button asChild size="sm">
            <Link href="/login">{copy.nav.login}</Link>
          </Button>
        }
      />
    );
  }
  if (state === "forbidden") {
    return <StatusBanner state="forbidden" title={copy.common.forbidden} message={copy.common.forbiddenHint} />;
  }
  if (state === "error") {
    return <StatusBanner state="error" message={error ?? copy.common.error} />;
  }

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">{copy.admin.title}</h1>
        <p className="text-sm text-muted-foreground">{copy.admin.subtitle}</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{CONTENT_STUDIO_COPY[locale].tab}</CardTitle>
          <CardDescription>{copy.admin.subtitle}</CardDescription>
        </CardHeader>
        <CardContent>
          <ContentStudioPanel />
        </CardContent>
      </Card>

      {curriculumQualityPanel ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{CONTENT_STUDIO_COPY[locale].curriculumPanelTitle}</CardTitle>
            <CardDescription>{CONTENT_STUDIO_COPY[locale].curriculumPanelDescription}</CardDescription>
          </CardHeader>
          <CardContent>{curriculumQualityPanel}</CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{copy.admin.pendingPayments}</CardTitle>
          <CardDescription>{copy.admin.subtitle}</CardDescription>
        </CardHeader>
        <CardContent>
          <PaymentsPanel />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{copy.admin.auditLog}</CardTitle>
        </CardHeader>
        <CardContent>
          <AuditPanel />
        </CardContent>
      </Card>
    </div>
  );
}
