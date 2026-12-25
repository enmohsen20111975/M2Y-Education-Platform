"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BookOpenCheck, CreditCard, Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { DataTable, type DataTableColumn } from "@/components/shared/data-table";
import { StatusBanner, StatusLoadingBlock } from "@/components/shared/status-banner";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { apiErrorMessage, fetchJson } from "@/lib/http-client";
import { CertificatesCard } from "./certificates-card";

/**
 * Unified learner dashboard (server-enforced data via /api/v1/dashboard).
 * Shows the real session user's products access, enrolled courses + progress,
 * recent exam attempts and payments — explicit empty/error states only.
 */

interface DashboardPayload {
  user: { id: string; email: string; name: string | null; role: string };
  products: Array<{ id: string; slug: string; nameAr: string; nameEn: string; access: { hasAccess: boolean; expiresAt: string | null; source: string | null } }>;
  courses: Array<{
    id: string;
    slug: string;
    titleAr: string;
    titleEn: string | null;
    productSlug: string | null;
    progress: { totalLessons: number; completedLessons: number; percent: number };
  }>;
  attempts: Array<{
    id: string;
    examId: string;
    examTitleAr: string;
    score: number;
    total: number;
    percentage: number;
    passed: boolean;
    submittedAt: string | null;
  }>;
  payments: Array<{
    id: string;
    amountCents: number;
    currency: string;
    method: string | null;
    status: string;
    createdAt: string;
  }>;
}

function courseHref(slug: string, productSlug: string | null): string {
  return productSlug === "CERTIFICATIONS" ? `/certifications/${slug}` : "/dashboard";
}

export function DashboardView() {
  const { copy } = useLocale();
  const [state, setState] = useState<"loading" | "ready" | "error" | "unauthenticated">("loading");
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchJson<DashboardPayload>("/api/v1/dashboard")
      .then((payload) => {
        if (!active) return;
        setData(payload);
        setState("ready");
      })
      .catch((caught) => {
        if (!active) return;
        if (caught instanceof Error && "status" in caught && (caught as { status: number }).status === 401) {
          setState("unauthenticated");
          return;
        }
        setError(apiErrorMessage(caught, copy.common.error));
        setState("error");
      });
    return () => {
      active = false;
    };
  }, [copy.common.error]);

  if (state === "loading") {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">{copy.dashboard.title}</h1>
        <StatusLoadingBlock rows={4} />
      </div>
    );
  }

  if (state === "unauthenticated") {
    return (
      <StatusBanner
        state="unauthenticated"
        title={copy.common.requiredLogin}
        message={copy.dashboard.subtitle}
        action={
          <Button asChild size="sm">
            <Link href="/login">{copy.nav.login}</Link>
          </Button>
        }
      />
    );
  }

  if (state === "error" || !data) {
    return <StatusBanner state="error" message={error ?? copy.common.error} />;
  }

  const attemptColumns: Array<DataTableColumn<DashboardPayload["attempts"][number]>> = [
    { key: "examTitleAr", header: copy.dashboard.exam },
    {
      key: "percentage",
      header: copy.dashboard.score,
      render: (row) => `${row.score} / ${row.total} (${row.percentage}%)`,
    },
    {
      key: "passed",
      header: copy.dashboard.status,
      render: (row) => (
        <Badge variant={row.passed ? "default" : "outline"}>{row.passed ? copy.dashboard.passed : copy.dashboard.failed}</Badge>
      ),
    },
    {
      key: "submittedAt",
      header: copy.dashboard.date,
      render: (row) => (row.submittedAt ? new Date(row.submittedAt).toLocaleString("ar") : "—"),
    },
  ];

  const paymentColumns: Array<DataTableColumn<DashboardPayload["payments"][number]>> = [
    { key: "status", header: copy.dashboard.status, render: (row) => <Badge variant="outline">{row.status}</Badge> },
    {
      key: "amountCents",
      header: copy.dashboard.amount,
      render: (row) => `${(row.amountCents / 100).toLocaleString("ar-EG")} ${row.currency}`,
    },
    { key: "method", header: copy.cmrp.method, render: (row) => row.method ?? "—" },
    {
      key: "createdAt",
      header: copy.dashboard.date,
      render: (row) => new Date(row.createdAt).toLocaleString("ar"),
    },
  ];

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">{copy.dashboard.title}</h1>
        <p className="text-sm text-muted-foreground">{copy.dashboard.subtitle}</p>
        <p className="text-xs text-muted-foreground" dir="ltr">
          {data.user.email}
        </p>
      </header>

      <section aria-label={copy.dashboard.access} className="grid gap-4 sm:grid-cols-3">
        {data.products.map((product) => (
          <Card key={product.id}>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">{product.nameAr}</CardTitle>
              <CardDescription className="text-xs">{product.nameEn}</CardDescription>
            </CardHeader>
            <CardContent>
              <Badge variant={product.access.hasAccess ? "default" : "outline"}>
                {product.access.hasAccess ? copy.dashboard.accessGranted : copy.dashboard.accessLocked}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </section>

      <CertificatesCard attempts={data.attempts} products={data.products} />

      <section aria-label={copy.dashboard.courses} className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <BookOpenCheck className="h-5 w-5 text-primary" aria-hidden="true" />
          {copy.dashboard.courses}
        </h2>
        {data.courses.length === 0 ? (
          <StatusBanner state="empty" title={copy.dashboard.noCourses} />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {data.courses.map((course) => (
              <Card key={course.id}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{course.titleAr}</CardTitle>
                  <CardDescription>
                    {copy.dashboard.progress}: {course.progress.completedLessons} / {course.progress.totalLessons}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Progress value={course.progress.percent} aria-label={copy.dashboard.progress} />
                  <Button asChild size="sm" variant="secondary">
                    <Link href={courseHref(course.slug, course.productSlug)}>{copy.dashboard.openCourse}</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section aria-label={copy.dashboard.attempts} className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Layers className="h-5 w-5 text-primary" aria-hidden="true" />
          {copy.dashboard.attempts}
        </h2>
        <DataTable columns={attemptColumns} rows={data.attempts} keyOf={(row) => row.id} emptyTitle={copy.dashboard.noAttempts} />
      </section>

      <section aria-label={copy.dashboard.payments} className="space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <CreditCard className="h-5 w-5 text-primary" aria-hidden="true" />
          {copy.dashboard.payments}
        </h2>
        <DataTable columns={paymentColumns} rows={data.payments} keyOf={(row) => row.id} emptyTitle={copy.dashboard.noPayments} />
      </section>
    </div>
  );
}
