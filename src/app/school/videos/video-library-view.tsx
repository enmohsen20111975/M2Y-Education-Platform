"use client";

import * as React from "react";
import { MapIcon, GraduationCap, ListChecks, PlaySquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getOutlinesTotals, getSchoolVideoStats, listExtraQuizzes } from "@/domains/school/media/media-service";
import { VideosTab } from "./videos-tab";
import { OutlinesTab } from "./outlines-tab";
import { QuizzesTab } from "./quizzes-tab";

type LibraryTab = "videos" | "outlines" | "quizzes";

const TABS: Array<{ id: LibraryTab; labelAr: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "videos", labelAr: "مكتبة الدروس المرئية", icon: PlaySquare },
  { id: "outlines", labelAr: "خريطة مناهج أولى وثانية ثانوي", icon: MapIcon },
  { id: "quizzes", labelAr: "اختبارات سريعة إضافية", icon: ListChecks },
];

/**
 * Video academy shell (P2-SCHOOL-VIDEOS-AND-GRADES): three tabs — curated
 * YouTube lessons (privacy-enhanced nocookie embeds), official grade 10/11
 * outlines, and quick practice quizzes.
 */
export function VideoLibraryView() {
  const [tab, setTab] = React.useState<LibraryTab>("videos");
  const videoStats = React.useMemo(() => getSchoolVideoStats(), []);
  const outlineTotals = React.useMemo(() => getOutlinesTotals(), []);
  const quizCount = React.useMemo(() => listExtraQuizzes().length, []);

  const activeTab = TABS.find((entry) => entry.id === tab) ?? TABS[0];

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            أكاديمية الفيديو للمرحلة الثانوية
          </Badge>
          <Badge variant="outline">{videoStats.total} درساً مرئياً</Badge>
          <Badge variant="outline">
            {outlineTotals.books} كتاباً / {outlineTotals.units} وحدة / {outlineTotals.lessons} درساً رسمياً
          </Badge>
          <Badge variant="outline">{quizCount} اختبارات سريعة</Badge>
          <Badge variant="outline">مشغّل محسّن للخصوصية (youtube-nocookie)</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          مكتبة الفيديوهات التعليمية وخريطة أولى وثانية ثانوي
        </h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">
          دروس مرئية منتقاة لمدرّسي المرحلة الثانوية المصرية — تشغيل مباشر داخل الصفحة عبر مشغّل يوتيوب المحسّن
          للخصوصية (بدون تتبّع إعلاني)، مع خريطة رسمية لمناهج أولى وثانية ثانوي واختبارات تدريبية سريعة. لا استضافة
          فيديو — كل شيء يُحمّل مباشرة من يوتيوب عند طلبك.
        </p>
      </header>

      <div className="flex flex-wrap gap-2" role="group" aria-label="تبويبات الأكاديمية">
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
            {entry.labelAr}
          </Button>
        ))}
      </div>

      <section aria-label={activeTab.labelAr}>
        {tab === "videos" ? <VideosTab stats={videoStats} /> : null}
        {tab === "outlines" ? <OutlinesTab grades={["grade-10", "grade-11"] as const} /> : null}
        {tab === "quizzes" ? <QuizzesTab /> : null}
      </section>
    </div>
  );
}
