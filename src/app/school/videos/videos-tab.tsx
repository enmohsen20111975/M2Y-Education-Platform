"use client";

import * as React from "react";
import { Search, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { buildVideoEmbedUrl, listSchoolVideos, type SchoolGrade, type SchoolVideo, type VideoSubject } from "@/domains/school/media/media-service";
import { useSchoolLocale, VIDEO_SUBJECT_LABELS } from "@/lib/school-i18n";

const GRADE_KEYS: Record<SchoolGrade, "grade10" | "grade11"> = { "grade-10": "grade10", "grade-11": "grade11" };

/**
 * Videos tab (P2-SCHOOL-VIDEOS-AND-GRADES): search + grade/subject filters
 * and click-to-load privacy-enhanced embeds (no iframe until requested).
 */
export function VideosTab({ stats }: { stats: { total: number; byGrade: Record<SchoolGrade, number>; bySubject: Record<VideoSubject, number> } }) {
  const { t, locale } = useSchoolLocale();
  const [grade, setGrade] = React.useState<SchoolGrade | null>(null);
  const [subject, setSubject] = React.useState<VideoSubject | null>(null);
  const [query, setQuery] = React.useState("");
  const [activeVideoId, setActiveVideoId] = React.useState<string | null>(null);

  const results = React.useMemo(() => listSchoolVideos({ grade: grade ?? undefined, subject: subject ?? undefined, query }), [grade, subject, query]);
  const activeVideo = React.useMemo(
    () => results.find((video) => video.id === activeVideoId) ?? null,
    [results, activeVideoId],
  );
  const embedUrl = React.useMemo(() => (activeVideo ? buildVideoEmbedUrl(activeVideo.id) : null), [activeVideo]);

  return (
    <div className="space-y-5">
      <div className="relative">
        <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          type="search"
          dir="auto"
          className="ps-9"
          placeholder={t("searchPlaceholder")}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label={t("searchAria")}
        />
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="تصفية حسب الصف">
        <Button type="button" size="sm" variant={grade === null ? "secondary" : "ghost"} onClick={() => setGrade(null)}>
          {t("allGrades")} ({stats.total})
        </Button>
        {(["grade-10", "grade-11"] as SchoolGrade[]).map((gradeOption) => (
          <Button
            key={gradeOption}
            type="button"
            size="sm"
            variant={grade === gradeOption ? "secondary" : "ghost"}
            aria-pressed={grade === gradeOption}
            onClick={() => setGrade(gradeOption)}
          >
            {t(GRADE_KEYS[gradeOption])} ({stats.byGrade[gradeOption]})
          </Button>
        ))}
        <span className="mx-1 hidden w-px self-stretch bg-border sm:block" aria-hidden="true" />
        <Button type="button" size="sm" variant={subject === null ? "secondary" : "ghost"} onClick={() => setSubject(null)}>
          {t("allSubjects")}
        </Button>
        {(Object.keys(VIDEO_SUBJECT_LABELS) as VideoSubject[]).map((subjectOption) => (
          <Button
            key={subjectOption}
            type="button"
            size="sm"
            variant={subject === subjectOption ? "secondary" : "ghost"}
            aria-pressed={subject === subjectOption}
            onClick={() => setSubject(subject === subjectOption ? null : subjectOption)}
          >
            {VIDEO_SUBJECT_LABELS[subjectOption][locale]} ({stats.bySubject[subjectOption]})
          </Button>
        ))}
      </div>

      {activeVideo && embedUrl ? (
        <Card className="border-primary/60">
          <CardHeader className="space-y-1.5">
            <CardTitle className="text-lg leading-snug" dir="auto">
              {activeVideo.title}
            </CardTitle>
            <CardDescription className="flex flex-wrap items-center gap-2 text-sm">
              <Badge className="gap-1">
                <UserRound className="h-3 w-3" aria-hidden="true" />
                {activeVideo.trainerName}
              </Badge>
              <Badge variant="outline">{t(GRADE_KEYS[activeVideo.grade])}</Badge>
              <Badge variant="secondary">{VIDEO_SUBJECT_LABELS[activeVideo.subject][locale]}</Badge>
              <span className="text-xs text-muted-foreground" dir="ltr">
                {activeVideo.channelTitle}
              </span>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="aspect-video w-full overflow-hidden rounded-lg border bg-black" dir="ltr">
              <iframe
                src={embedUrl}
                title={activeVideo.title}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
            {activeVideo.description ? (
              <p className="text-sm leading-7 text-muted-foreground" dir="auto">
                {activeVideo.description}
              </p>
            ) : null}
            <Button type="button" size="sm" variant="outline" onClick={() => setActiveVideoId(null)}>
              {t("closePlayer")}
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <div>
        <p className="mb-3 text-xs text-muted-foreground">
          {results.length} {t("matchedCount")}
        </p>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {results.slice(0, 60).map((video: SchoolVideo) => (
            <li key={video.id}>
              <Card
                role="button"
                tabIndex={0}
                className={`transition-colors hover:bg-muted/40 ${activeVideoId === video.id ? "border-primary" : ""}`}
                onClick={() => setActiveVideoId(video.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") setActiveVideoId(video.id);
                }}
              >
                <CardHeader className="space-y-2 p-4">
                  <CardTitle className="line-clamp-3 text-sm leading-relaxed" dir="auto">
                    {video.title}
                  </CardTitle>
                  <CardDescription className="flex flex-wrap items-center gap-1.5 text-xs">
                    <Badge variant="outline">{t(GRADE_KEYS[video.grade])}</Badge>
                    <Badge variant="secondary">{VIDEO_SUBJECT_LABELS[video.subject][locale]}</Badge>
                    <span className="flex items-center gap-1" dir="auto">
                      <UserRound className="h-3 w-3" aria-hidden="true" />
                      {video.trainerName}
                    </span>
                  </CardDescription>
                </CardHeader>
              </Card>
            </li>
          ))}
        </ul>
        {results.length > 60 ? <p className="mt-3 text-xs text-muted-foreground">{t("first60Hint")}</p> : null}
        {results.length === 0 ? (
          <p className="rounded-md border bg-muted/40 px-4 py-6 text-center text-sm text-muted-foreground">{t("noMatch")}</p>
        ) : null}
      </div>
    </div>
  );
}
