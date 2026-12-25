"use client";

import Link from "next/link";
import { CheckCircle2, Clock, Lock, Unlock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocale } from "@/components/shared/shell/locale-provider";
import type { CmrpOverviewPayload } from "@/domains/certifications/cmrp-service";

/**
 * Shared 5-pillar curriculum list for the CMRP views (used by both the
 * commercial landing and the learner course page — one canonical rendering).
 * Badge logic mirrors the server rule: free preview for everyone, everything
 * else unlocked once the caller holds verified product access.
 */
export function CurriculumLessonList({
  pillars,
  hasAccess,
}: {
  pillars: CmrpOverviewPayload["pillars"];
  hasAccess: boolean;
}) {
  const { copy } = useLocale();

  return (
    <Tabs defaultValue={String(pillars[0]?.index ?? 1)} className="w-full">
      <TabsList className="w-full justify-start overflow-x-auto" aria-label={copy.cmrp.curriculum}>
        {pillars.map((pillar) => (
          <TabsTrigger key={pillar.index} value={String(pillar.index)}>
            {pillar.index}·{pillar.titleAr}
          </TabsTrigger>
        ))}
      </TabsList>
      {pillars.map((pillar) => (
        <TabsContent key={pillar.index} value={String(pillar.index)} className="space-y-3">
          <p className="text-sm leading-7 text-muted-foreground">{pillar.summaryAr}</p>
          <ul className="space-y-2">
            {pillar.lessons.map((lesson) => (
              <li key={lesson.id}>
                <Link
                  href={`/certifications/cmrp/lessons/${lesson.id}`}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-accent/50"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold">
                      {lesson.position}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{lesson.titleAr}</span>
                      <span className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {lesson.estimatedMinutes} {copy.common.minutes}
                      </span>
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    {lesson.isCompleted ? (
                      <CheckCircle2 className="h-4 w-4 text-primary" aria-label={copy.cmrp.lessonCompleted} />
                    ) : null}
                    {lesson.isFree ? (
                      <Badge variant="secondary">
                        <Unlock className="me-1 h-3 w-3" aria-hidden="true" />
                        {copy.cmrp.freePreview}
                      </Badge>
                    ) : hasAccess ? (
                      <Badge variant="outline">
                        <Unlock className="me-1 h-3 w-3" aria-hidden="true" />
                        {copy.cmrp.accessActive}
                      </Badge>
                    ) : (
                      <Badge variant="outline">
                        <Lock className="me-1 h-3 w-3" aria-hidden="true" />
                        {copy.cmrp.locked}
                      </Badge>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </TabsContent>
      ))}
    </Tabs>
  );
}
