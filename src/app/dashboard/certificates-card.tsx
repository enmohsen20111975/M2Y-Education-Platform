"use client";

import Link from "next/link";
import { Award, Download, GraduationCap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBanner } from "@/components/shared/status-banner";

/**
 * «شهاداتي المكتسبة وسجل الامتحانات» (Wave PRO-CERTIFICATES): shows the real
 * DB-persisted passing attempts with one-click official PDF certificate
 * downloads (server re-verifies eligibility on every download), plus compact
 * progress summaries across the learner's active subscriptions.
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
    <div className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-center" dir="rtl">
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
  const passedAttempts = attempts.filter((attempt) => attempt.passed);
  const bestPercentage = attempts.reduce((max, attempt) => Math.max(max, attempt.percentage), 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <GraduationCap className="h-5 w-5 text-primary" aria-hidden="true" />
          شهاداتي المكتسبة وسجل الامتحانات
        </CardTitle>
        <CardDescription>
          حمّل شهادة إتمام PDF رسمية لكل امتحان شهادة اجتزته بنجاح — جاهزة للسيرة الذاتية و LinkedIn.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-3 gap-3">
          <StatBox label="الشهادات المكتسبة" value={String(passedAttempts.length)} />
          <StatBox label="إجمالي المحاولات" value={String(attempts.length)} />
          <StatBox label="أفضل نتيجة" value={`${bestPercentage}%`} />
        </div>

        {passedAttempts.length === 0 ? (
          <StatusBanner
            state="empty"
            title="لم تُصدر أي شهادة بعد"
            message="اجتز امتحان إحدى الشهادات الدولية السبع بنجاح ثم عد هنا لتحميل شهادتك الرسمية فوراً."
            action={
              <Button asChild size="sm" variant="secondary">
                <Link href="/certifications">استكشف الشهادات الدولية</Link>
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
                    <p className="text-xs text-muted-foreground" dir="rtl">
                      النتيجة: {attempt.score} / {attempt.total} ({attempt.percentage}%)
                      {attempt.submittedAt ? ` — ${new Date(attempt.submittedAt).toLocaleDateString("ar")}` : ""}
                    </p>
                  </div>
                </div>
                <Button asChild size="sm">
                  <a href={certificateHref(attempt.id)} download aria-label={`تحميل شهادة ${attempt.examTitleAr}`}>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    تحميل الشهادة PDF
                  </a>
                </Button>
              </li>
            ))}
          </ul>
        )}

        <p className="text-xs leading-5 text-muted-foreground">
          تُصدر الشهادة الرسمية فقط للاشتراكات المكتملة بعد اجتياز الامتحان — يتم التحقق من الأهلية على
          الخادم عند كل تحميل، ويحمل ملف الـ PDF رقم تحقق فريداً ثابتاً لهذه المحاولة.
        </p>

        {products.length > 0 ? (
          <div className="space-y-2 border-t border-border pt-4">
            <p className="text-xs font-medium text-muted-foreground">حالة اشتراكاتك النشطة</p>
            <div className="flex flex-wrap gap-2">
              {products.map((product) => (
                <Badge key={product.id} variant={product.access.hasAccess ? "default" : "outline"}>
                  {product.nameAr}
                  {product.access.hasAccess && product.access.expiresAt
                    ? ` — حتى ${new Date(product.access.expiresAt).toLocaleDateString("ar")}`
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
