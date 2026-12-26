"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LessonViewer } from "@/components/shared/lesson-viewer";
import { StatusBanner } from "@/components/shared/status-banner";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { apiErrorMessage, fetchJson } from "@/lib/http-client";
import type { MultiCertLessonDetailPayload } from "@/app/api/v1/certifications/[slug]/payload-types";

/**
 * Multi-certification lesson detail (Wave S1-Chrome): mirrors the CMRP
 * lesson experience through the shared LessonViewer engine — bilingual
 * teacher-grade header, KaTeX/BiDi block rendering, prev/next navigation.
 * Access is decided exclusively by the server API: 401 → login, 402 →
 * upgrade, 404 → missing. No completion tracking here (multi-cert packs do
 * not persist per-lesson progress yet); the completion area stays hidden.
 */

type LoadState =
  | { kind: "loading" }
  | { kind: "ready"; lesson: MultiCertLessonDetailPayload }
  | { kind: "unauthenticated" }
  | { kind: "upgrade" }
  | { kind: "missing" }
  | { kind: "error"; message: string };

export function MultiCertLessonPageClient({ slug, lessonSlug }: { slug: string; lessonSlug: string }) {
  const { copy } = useLocale();
  const [state, setState] = useState<LoadState>({ kind: "loading" });

  useEffect(() => {
    let active = true;
    fetchJson<MultiCertLessonDetailPayload>(
      `/api/v1/certifications/${slug}/lessons/${lessonSlug}`,
    )
      .then((lesson) => {
        if (active) setState({ kind: "ready", lesson });
      })
      .catch((caught) => {
        if (!active) return;
        const status =
          caught instanceof Error && "status" in caught ? (caught as { status: number }).status : 0;
        if (status === 401) setState({ kind: "unauthenticated" });
        else if (status === 402) setState({ kind: "upgrade" });
        else if (status === 404) setState({ kind: "missing" });
        else setState({ kind: "error", message: apiErrorMessage(caught, copy.common.error) });
      });
    return () => {
      active = false;
    };
  }, [slug, lessonSlug, copy.common.error]);

  if (state.kind === "loading") return <StatusBanner state="loading" />;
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
  if (state.kind === "upgrade") {
    return (
      <StatusBanner
        state="forbidden"
        title={copy.common.forbidden}
        message="هذا الدرس يتطلب اشتراك CERTIFICATIONS فعّالاً — اطلب الوصول من صفحة الشهادة."
        action={
          <Button asChild size="sm">
            <Link href={`/certifications/${slug}`}>{copy.actions.back}</Link>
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
  const moduleBadge = `الوحدة: ${lesson.moduleTitleAr}`;

  return (
    <LessonViewer
      titleAr={lesson.titleAr}
      titleEn={lesson.titleEn}
      pillarBadge={moduleBadge}
      estimatedMinutes={lesson.estimatedMinutes}
      blocks={payload.blocks}
      isCompleted={false}
      footer={
        <nav
          aria-label="التنقل بين دروس الشهادة"
          className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6"
        >
          <Button asChild size="sm" variant="outline">
            <Link href={`/certifications/${slug}`}>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
              العودة إلى {payload.certification.titleAr}
            </Link>
          </Button>
          <div className="flex flex-wrap gap-2">
            {payload.navigation.prev ? (
              <Button asChild size="sm" variant="secondary">
                <Link href={`/certifications/${slug}/lessons/${payload.navigation.prev.slug}`}>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  الدرس السابق
                </Link>
              </Button>
            ) : null}
            {payload.navigation.next ? (
              <Button asChild size="sm" variant="secondary">
                <Link href={`/certifications/${slug}/lessons/${payload.navigation.next.slug}`}>
                  الدرس التالي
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
