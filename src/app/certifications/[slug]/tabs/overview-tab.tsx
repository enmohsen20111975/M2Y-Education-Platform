"use client";

import { Award, BookOpenCheck, Clock3, ListChecks, Target, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { MultiCertOverviewPayload } from "@/app/api/v1/certifications/[slug]/payload-types";

/**
 * Overview tab: official exam facts, target audience, and the module/lesson
 * outline summary with per-module weights and reading time.
 */
export function OverviewTab({ overview }: { overview: MultiCertOverviewPayload }) {
  const { manifest, modules, counts, certification } = overview;
  if (!manifest || !modules || !counts) return null;

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Award className="h-4 w-4 text-primary" aria-hidden="true" /> معلومات الامتحان الرسمي
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm leading-7 text-muted-foreground">
            <p>{manifest.examInfo.formatAr}</p>
            <ul className="space-y-1.5">
              <li className="flex items-center gap-2">
                <ListChecks className="h-4 w-4 text-primary" aria-hidden="true" />
                {manifest.examInfo.questionsCount} سؤالاً في الامتحان الرسمي
              </li>
              <li className="flex items-center gap-2">
                <Clock3 className="h-4 w-4 text-primary" aria-hidden="true" />
                {manifest.examInfo.durationMin} دقيقة — درجة النجاح {manifest.examInfo.passScore}%
              </li>
              <li className="flex items-center gap-2">
                <BookOpenCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                بنك التدريب المحلي: {counts.questions} سؤالاً بشرح مفصل
              </li>
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-4 w-4 text-primary" aria-hidden="true" /> لمن هذه الشهادة؟
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-7 text-muted-foreground">
            <p>{certification.targetAudienceAr}</p>
            <p className="flex items-center gap-2 text-xs">
              <Target className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              الجهة المانحة: <span className="font-medium text-foreground">{certification.issuingBodyAr}</span>
            </p>
            <p className="text-xs">
              إجمالي وقت القراءة: <span className="font-bold text-foreground">{counts.totalMinutes} دقيقة</span> عبر{" "}
              {counts.lessons} درساً
            </p>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-3" aria-label="مخطط الوحدات">
        <h3 className="text-base font-bold">مخطط الوحدات الدراسية</h3>
        <div className="grid gap-3 md:grid-cols-2">
          {modules.map((module) => (
            <div key={module.slug} className="rounded-xl border border-border bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold">
                  الوحدة {module.index}: {module.titleAr}
                </h4>
                {module.weightPercent !== null ? (
                  <Badge variant="secondary">{module.weightPercent}% من الامتحان</Badge>
                ) : null}
              </div>
              <p className="mt-1.5 text-xs leading-6 text-muted-foreground">{module.summaryAr}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                {module.lessons.length} دروس —{" "}
                {module.lessons.reduce((sum, lesson) => sum + lesson.estimatedMinutes, 0)} دقيقة
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
