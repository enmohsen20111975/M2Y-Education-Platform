"use client";

import { CheckCircle2, Clock, Languages } from "lucide-react";
import type { LessonBlock } from "@/domains/certifications/content-schema";
import { StatusBanner } from "@/components/shared/status-banner";
import { Badge } from "@/components/ui/badge";
import { CompleteLessonButton } from "@/components/shared/lesson/complete-lesson-button";
import { LessonBlocks } from "@/components/shared/lesson/lesson-blocks";
import { MathText } from "@/components/shared/lesson/math-text";
import { useLocale } from "@/components/shared/shell/locale-provider";

export interface LessonViewerProps {
  titleAr: string;
  titleEn?: string | null;
  pillarBadge: string; // e.g. "المحور ١ — إدارة الأعمال"
  estimatedMinutes: number;
  blocks: LessonBlock[];
  isCompleted: boolean;
  /** POST endpoint; null/undefined hides the completion area. */
  completeEndpoint?: string | null;
  onComplete?: (payload: { completedLessons: number; totalLessons: number }) => void;
  /** Prev/next navigation passed by the page. */
  footer?: React.ReactNode;
}

/**
 * Teacher-grade lesson header (UX-1): bilingual title with the English name
 * as a compact `dir="ltr"` subtitle chip (never a floating line across the
 * page), reading-time meta and clear visual hierarchy. Body blocks render
 * through the MathText lesson engine (KaTeX + BiDi isolation).
 */
export function LessonViewer({
  titleAr,
  titleEn,
  pillarBadge,
  estimatedMinutes,
  blocks,
  isCompleted,
  completeEndpoint,
  onComplete,
  footer,
}: LessonViewerProps) {
  const { copy } = useLocale();

  return (
    <article className="space-y-6">
      <header className="overflow-hidden rounded-2xl border bg-gradient-to-br from-primary/10 via-card to-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{pillarBadge}</Badge>
          {isCompleted ? (
            <Badge className="gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.cmrp.lessonCompleted}
            </Badge>
          ) : null}
          <span className="ms-auto inline-flex items-center gap-1.5 rounded-full border bg-background/80 px-3 py-1 text-xs font-medium text-muted-foreground">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {estimatedMinutes} {copy.common.minutes}
            </span>
          </span>
        </div>
        <h1 className="mt-4 text-2xl font-extrabold leading-snug sm:text-3xl">
          <MathText>{titleAr}</MathText>
        </h1>
        {titleEn ? (
          <p
            className="mt-2.5 inline-flex max-w-full items-center gap-1.5 rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground"
            dir="ltr"
          >
            <Languages className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{titleEn}</span>
          </p>
        ) : null}
      </header>

      <LessonBlocks blocks={blocks} />

      <div>
        {completeEndpoint && !isCompleted ? (
          <CompleteLessonButton
            endpoint={completeEndpoint}
            label={copy.cmrp.markComplete}
            onComplete={onComplete ?? (() => undefined)}
          />
        ) : isCompleted ? (
          <StatusBanner state="success" title={copy.cmrp.lessonCompleted} />
        ) : null}
      </div>

      {footer}
    </article>
  );
}
