"use client";

import { CheckCircle2, Clock } from "lucide-react";
import type { LessonBlock } from "@/domains/certifications/content-schema";
import { StatusBanner } from "@/components/shared/status-banner";
import { Badge } from "@/components/ui/badge";
import { CompleteLessonButton } from "@/components/shared/lesson/complete-lesson-button";
import { LessonBlocks } from "@/components/shared/lesson/lesson-blocks";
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
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{pillarBadge}</Badge>
          {isCompleted ? (
            <Badge className="gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.cmrp.lessonCompleted}
            </Badge>
          ) : null}
        </div>
        <h1 className="text-2xl font-bold leading-snug sm:text-3xl">{titleAr}</h1>
        {titleEn ? (
          <p className="text-sm text-muted-foreground" dir="ltr">
            {titleEn}
          </p>
        ) : null}
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Clock className="h-4 w-4" aria-hidden="true" />
          <span>
            {estimatedMinutes} {copy.common.minutes}
          </span>
        </p>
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
