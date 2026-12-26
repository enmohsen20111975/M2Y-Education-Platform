"use client";

import Link from "next/link";
import { Award, Download, GraduationCap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBanner } from "@/components/shared/status-banner";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { DASHBOARD_CARD_COPY } from "./dashboard-copy";

/**
 * «شهاداتي المكتسبة وسجل الامتحانات» (Wave PRO-CERTIFICATES): shows the real
 * DB-persisted passing attempts with one-click official PDF certificate
 * downloads (server re-verifies eligibility on every download), plus compact
 * progress summaries across the learner's active subscriptions.
 * S3-DRAGON: fully bilingual via useLocale() — AR/EN parity 100%.
 */

export interface CertificateAttempt {
  id: string;
  examTitleAr: string;
  score: number;
  total: number;
  percentage: number;
  passed: boolean;
  submittedAt: string | null;
}

export interface SubscriptionProduct {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  access: { hasAccess: boolean; expiresAt: string | null; source: string | null };
}

function certificateHref(attemptId: string): string {
  return `/api/v1/certifications/certificate?attemptId=${encodeURIComponent(attemptId)}`;
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-center">
      <p className="text-lg font-bold text-primary">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

export function CertificatesCard({
  attempts,
  products,
}: {
  attempts: readonly CertificateAttempt[];
  products: readonly SubscriptionProduct[];
}) {
  const { locale } = useLocale();
  const copy = DASHBOARD_CARD_COPY[locale];
  const passedAttempts = attempts.filter((attempt) => attempt.passed);
  const bestPercentage = attempts.reduce((max, attempt) => Math.max(max, attempt.percentage), 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <GraduationCap className="h-5 w-5 text-primary" aria-hidden="true" />
          {copy.cardTitle}
        </CardTitle>
        <CardDescription>{copy.cardDescription}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-3 gap-3">
          <StatBox label={copy.passedCertificates} value={String(passedAttempts.length)} />
          <StatBox label={copy.totalAttempts} value={String(attempts.length)} />
          <StatBox label={copy.bestScore} value={`${bestPercentage}%`} />
        </div>

        {passedAttempts.length === 0 ? (
          <StatusBanner
            state="empty"
            title={copy.noCertificatesTitle}
            message={copy.noCertificatesMessage}
            action={
              <Button asChild size="sm" variant="secondary">
                <Link href="/certifications">{copy.exploreCertifications}</Link>
              </Button>
            }
          />
        ) : (
          <ul className="space-y-3">
            {passedAttempts.map((attempt) => (
              <li
                key={attempt.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3"
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 rounded-full bg-primary/10 p-2">
                    <Award className="h-4 w-4 text-primary" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-medium">{attempt.examTitleAr}</p>
                    <p className="text-xs text-muted-foreground">
                      {copy.scoreLabel}: {attempt.score} / {attempt.total} ({attempt.percentage}%)
                      {attempt.submittedAt
                        ? ` — ${new Date(attempt.submittedAt).toLocaleDateString(locale)}`
                        : ""}
                    </p>
                  </div>
                </div>
                <Button asChild size="sm">
                  <a href={certificateHref(attempt.id)} download aria-label={`${copy.downloadAria} ${attempt.examTitleAr}`}>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    {copy.downloadCertificate}
                  </a>
                </Button>
              </li>
            ))}
          </ul>
        )}

        <p className="text-xs leading-5 text-muted-foreground">{copy.issuanceNote}</p>

        {products.length > 0 ? (
          <div className="space-y-2 border-t border-border pt-4">
            <p className="text-xs font-medium text-muted-foreground">{copy.activeSubscriptions}</p>
            <div className="flex flex-wrap gap-2">
              {products.map((product) => (
                <Badge key={product.id} variant={product.access.hasAccess ? "default" : "outline"}>
                  {product.nameAr}
                  {product.access.hasAccess && product.access.expiresAt
                    ? ` — ${copy.untilLabel} ${new Date(product.access.expiresAt).toLocaleDateString(locale)}`
                    : ""}
                </Badge>
              ))}
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
