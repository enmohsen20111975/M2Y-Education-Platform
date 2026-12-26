"use client";

import { Progress } from "@/components/ui/progress";
import { StatusBanner } from "@/components/shared/status-banner";
import { useLocale } from "@/components/shared/shell/locale-provider";
import type { ContentLanguageMode } from "@/domains/certifications/language-profile-copy";
import { AccessRequestCard } from "./access-request-card";
import { CurriculumLessonList } from "./curriculum-lesson-list";
import { ContentLanguageBadge } from "../content-language-badge";
import { StudyTabsBar, CMRP_STUDY_TABS } from "../study-tabs-bar";
import { useCmrpOverview } from "./use-cmrp-overview";

/**
 * CMRP learner course view (/certifications/cmrp): the unified study-flow tab
 * bar (Wave S1-Chrome — same destinations as every certification track, CMRP
 * legacy routes preserved 100%), personal progress, the 5-pillar curriculum
 * with completion state, exam entry, the content-language transparency badge
 * and the request-access flow when the product is still locked. Gating itself
 * stays server-side.
 */
export function CmrpCourseView({ languageMode }: { languageMode: ContentLanguageMode }) {
  const { copy } = useLocale();
  const { state, data, error } = useCmrpOverview();

  if (state === "loading") {
    return <StatusBanner state="loading" />;
  }
  if (state === "error" || !data) {
    return <StatusBanner state="error" message={error ?? copy.common.error} />;
  }

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <StudyTabsBar tabs={CMRP_STUDY_TABS} />
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <p className="text-sm font-medium text-primary">{copy.cmrp.badge}</p>
          <ContentLanguageBadge mode={languageMode} />
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{data.course.titleAr}</h1>
        <p className="max-w-3xl text-sm leading-7 text-muted-foreground">{data.course.descriptionAr}</p>
      </header>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section aria-label={copy.dashboard.progress} className="rounded-xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold">{copy.dashboard.progress}</h2>
              <span className="text-sm text-muted-foreground">
                {data.progress.completedLessons} / {data.progress.totalLessons} {copy.cmrp.lessons} —{" "}
                {data.progress.percent}%
              </span>
            </div>
            <Progress className="mt-3" value={data.progress.percent} aria-label={copy.dashboard.progress} />
            {!data.isAuthenticated ? (
              <p className="mt-3 text-xs text-muted-foreground">{copy.common.requiredLogin}</p>
            ) : null}
          </section>

          <section aria-label={copy.cmrp.curriculum} className="space-y-3">
            <h2 className="text-lg font-bold">{copy.cmrp.curriculum}</h2>
            <CurriculumLessonList pillars={data.pillars} hasAccess={data.access.hasAccess} />
          </section>
        </div>

        <div className="space-y-6">
          <AccessRequestCard
            pricing={data.pricing}
            access={data.access}
            isAuthenticated={data.isAuthenticated}
          />
          <section aria-label={copy.cmrp.examTitle} className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-base font-semibold">{data.exam.titleAr}</h2>
            <p className="mt-2 text-xs text-muted-foreground">{copy.cmrp.examSubtitle}</p>
            <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
              <li>
                {data.exam.questionCount} {copy.common.questions} — {copy.common.passScore}: {data.exam.passScore}%
              </li>
              <li>
                {copy.cmrp.timeRemaining}: {data.exam.durationMin} {copy.common.minutes}
              </li>
            </ul>
            <a
              href="/certifications/cmrp/exam"
              className="mt-4 inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              {copy.cmrp.examCta}
            </a>
          </section>
        </div>
      </section>
    </div>
  );
}
