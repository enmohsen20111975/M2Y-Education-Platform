"use client";

import Link from "next/link";
import { Clock3, FileText, Lock, Unlock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { MultiCertOverviewPayload } from "@/app/api/v1/certifications/[slug]/payload-types";

/**
 * Lessons tab: the full module/lesson outline with direct navigation to each
 * lesson page. Free-preview lessons are tagged; locked lessons still navigate
 * — the server decides what the lesson API actually serves (401/402).
 */
export function LessonsTab({
  slug,
  overview,
}: {
  slug: string;
  overview: MultiCertOverviewPayload;
}) {
  const modules = overview.modules ?? [];
  const access = overview.access;

  return (
    <div className="space-y-6">
      {!access.hasAccess ? (
        <p className="rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm leading-7 text-muted-foreground">
          الدروس الموسومة بـ <span className="font-bold">معاينة مجانية</span> متاحة فوراً؛ باقي
          الدروس تفتح تلقائياً بعد تفعيل اشتراك CERTIFICATIONS.
        </p>
      ) : null}
      {modules.map((module) => (
        <section key={module.slug} className="space-y-3" aria-label={module.titleAr}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold">
              الوحدة {module.index}: {module.titleAr}
              <span className="mr-2 text-xs font-normal text-muted-foreground" dir="ltr">
                {module.titleEn}
              </span>
            </h3>
            <Badge variant="secondary">{module.lessons.length} دروس</Badge>
          </div>
          <ol className="space-y-2">
            {module.lessons.map((lesson) => (
              <li key={lesson.slug}>
                <Link
                  href={`/certifications/${slug}/lessons/${lesson.slug}`}
                  className="group flex items-start justify-between gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:bg-accent"
                >
                  <div className="space-y-1">
                    <p className="flex items-center gap-2 text-sm font-semibold">
                      <FileText className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      {lesson.titleAr}
                    </p>
                    <p className="text-xs leading-6 text-muted-foreground">{lesson.summaryAr}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                      {lesson.estimatedMinutes} د
                    </span>
                    {lesson.isFree ? (
                      <Badge variant="outline" className="gap-1 border-emerald-500 text-emerald-600">
                        <Unlock className="h-3 w-3" aria-hidden="true" /> معاينة مجانية
                      </Badge>
                    ) : access.hasAccess ? (
                      <Badge variant="outline" className="gap-1 border-emerald-500 text-emerald-600">
                        <Unlock className="h-3 w-3" aria-hidden="true" /> متاح
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="gap-1 border-amber-500 text-amber-600">
                        <Lock className="h-3 w-3" aria-hidden="true" /> يتطلب اشتراك
                      </Badge>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
