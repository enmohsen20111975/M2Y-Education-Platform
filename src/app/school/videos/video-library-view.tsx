"use client";

import * as React from "react";
import { MapIcon, GraduationCap, ListChecks, PlaySquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getOutlinesTotals, getSchoolVideoStats } from "@/domains/school/media/media-service";
import { useSchoolLocale } from "@/lib/school-i18n";
import { VideosTab } from "./videos-tab";
import { OutlinesTab } from "./outlines-tab";
import { QuizzesTab } from "./quizzes-tab";

type LibraryTab = "videos" | "outlines" | "quizzes";

type TabKey = "tabVideos" | "tabOutlines" | "tabQuizzes";
const TABS: Array<{ id: LibraryTab; key: TabKey; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "videos", key: "tabVideos", icon: PlaySquare },
  { id: "outlines", key: "tabOutlines", icon: MapIcon },
  { id: "quizzes", key: "tabQuizzes", icon: ListChecks },
];

/**
 * Video academy shell (P2-SCHOOL-VIDEOS-AND-GRADES): three tabs — curated
 * YouTube lessons (privacy-enhanced nocookie embeds), official grade 10/11
 * outlines, and quick practice quizzes.
 */
export function VideoLibraryView() {
  const { t } = useSchoolLocale();
  const [tab, setTab] = React.useState<LibraryTab>("videos");
  const videoStats = React.useMemo(() => getSchoolVideoStats(), []);
  const outlineTotals = React.useMemo(() => getOutlinesTotals(), []);

  const activeTab = TABS.find((entry) => entry.id === tab) ?? TABS[0];

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            {t("videosBadge")}
          </Badge>
          <Badge variant="outline">
            {videoStats.total} {t("lessonsCountWord")}
          </Badge>
          <Badge variant="outline">
            <bdi dir="ltr">
              {outlineTotals.books}/{outlineTotals.units}/{outlineTotals.lessons}
            </bdi>{" "}
            {t("booksCount")}
          </Badge>
          <Badge variant="outline">{t("privacyBadge")}</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t("videosTitle")}</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">{t("videosSubtitle")}</p>
      </header>

      <div className="flex flex-wrap gap-2" role="group" aria-label={t("tabsAria")}>
        {TABS.map((entry) => (
          <Button
            key={entry.id}
            type="button"
            size="sm"
            variant={tab === entry.id ? "default" : "outline"}
            aria-pressed={tab === entry.id}
            onClick={() => setTab(entry.id)}
          >
            <entry.icon className="h-4 w-4" aria-hidden="true" />
            {t(entry.key)}
          </Button>
        ))}
      </div>

      <section aria-label={t(activeTab.key)}>
        {tab === "videos" ? <VideosTab stats={videoStats} /> : null}
        {tab === "outlines" ? <OutlinesTab grades={["grade-10", "grade-11"] as const} /> : null}
        {tab === "quizzes" ? <QuizzesTab /> : null}
      </section>
    </div>
  );
}
