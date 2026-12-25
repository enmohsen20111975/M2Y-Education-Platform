"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LessonViewer } from "@/components/shared/lesson-viewer";
import { StatusBanner } from "@/components/shared/status-banner";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { apiErrorMessage, fetchJson } from "@/lib/http-client";
import type { CmrpLessonDetailPayload } from "@/domains/certifications/cmrp-service";

/**
 * CMRP lesson detail: fetches the lesson through the canonical API (free
 * preview public, paid lessons gated server-side) and renders it through the
 * shared LessonViewer engine with prev/next navigation and completion.
 */

type LoadState =
  | { kind: "loading" }
  | { kind: "ready"; lesson: CmrpLessonDetailPayload }
  | { kind: "unauthenticated" }
  | { kind: "forbidden" }
  | { kind: "missing" }
  | { kind: "error"; message: string };

function LessonDetailView({ lessonId }: { lessonId: string }) {
  const { copy } = useLocale();
  const [state, setState] = useState<LoadState>({ kind: "loading" });
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;
    fetchJson<CmrpLessonDetailPayload>(`/api/v1/certifications/cmrp/lessons/${lessonId}`)
      .then((lesson) => {
        if (active) setState({ kind: "ready", lesson });
      })
      .catch((caught) => {
        if (!active) return;
        const status =
          caught instanceof Error && "status" in caught ? (caught as { status: number }).status : 0;
        if (status === 401) setState({ kind: "unauthenticated" });
        else if (status === 403) setState({ kind: "forbidden" });
        else if (status === 404) setState({ kind: "missing" });
        else setState({ kind: "error", message: apiErrorMessage(caught, copy.common.error) });
      });
    return () => {
      active = false;
    };
  }, [lessonId, reloadToken, copy.common.error]);

  function handleCompleted() {
    setReloadToken((token) => token + 1);
  }

  if (state.kind === "loading") {
    return <StatusBanner state="loading" />;
  }
  if (state.kind === "unauthenticated") {
    return (
      <StatusBanner
        state="unauthenticated"
        title={copy.common.requiredLogin}
        message={copy.common.forbiddenHint}
        action={
          <>
            <Button asChild size="sm">
              <Link href="/login">{copy.nav.login}</Link>
            </Button>
            <Button asChild size="sm" variant="secondary">
              <Link href="/register">{copy.nav.register}</Link>
            </Button>
          </>
        }
      />
    );
  }
  if (state.kind === "forbidden") {
    return (
      <StatusBanner
        state="forbidden"
        title={copy.common.forbidden}
        message={copy.common.forbiddenHint}
        action={
          <Button asChild size="sm">
            <Link href="/certifications/cmrp">{copy.cmrp.unlockCta}</Link>
          </Button>
        }
      />
    );
  }
  if (state.kind === "missing") {
    return <StatusBanner state="empty" title={copy.common.empty} />;
  }
  if (state.kind === "error") {
    return <StatusBanner state="error" message={state.message} />;
  }

  const payload = state.lesson;
  const lesson = payload.lesson;
  const pillarBadge = `${copy.cmrp.pillarLabel} ${lesson.pillarIndex} — ${lesson.pillarTitleAr}`;
  const completeEndpoint = `/api/v1/certifications/cmrp/lessons/${lessonId}`;

  return (
    <LessonViewer
      titleAr={lesson.titleAr}
      titleEn={lesson.titleEn}
      pillarBadge={pillarBadge}
      estimatedMinutes={lesson.estimatedMinutes}
      blocks={payload.blocks}
      isCompleted={lesson.isCompleted}
      completeEndpoint={completeEndpoint}
      onComplete={handleCompleted}
      footer={
        <nav aria-label={copy.cmrp.backToCourse} className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
          <Button asChild size="sm" variant="outline">
            <Link href="/certifications/cmrp">
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
              {copy.cmrp.backToCourse}
            </Link>
          </Button>
          <div className="flex flex-wrap gap-2">
            {payload.navigation.prev ? (
              <Button asChild size="sm" variant="secondary">
                <Link href={`/certifications/cmrp/lessons/${payload.navigation.prev.id}`}>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  {copy.cmrp.previousLesson}
                </Link>
              </Button>
            ) : null}
            {payload.navigation.next ? (
              <Button asChild size="sm" variant="secondary">
                <Link href={`/certifications/cmrp/lessons/${payload.navigation.next.id}`}>
                  {copy.cmrp.nextLesson}
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            ) : null}
          </div>
        </nav>
      }
    />
  );
}

export function LessonPageClient({ lessonId }: { lessonId: string }) {
  return <LessonDetailView lessonId={lessonId} />;
}
