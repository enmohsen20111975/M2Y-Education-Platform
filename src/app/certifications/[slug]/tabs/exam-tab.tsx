"use client";

import Link from "next/link";
import { ClipboardList, Clock3, ListChecks, Target } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { MultiCertOverviewPayload } from "@/app/api/v1/certifications/[slug]/payload-types";

/**
 * Exam tab: official exam facts, the local practice bank policy (guests
 * always get the documented free-preview subset) and the entry CTA to the
 * practice exam runner.
 */
export function ExamTab({
  slug,
  overview,
  bankQuestionsCount,
  previewQuestionsCount,
}: {
  slug: string;
  overview: MultiCertOverviewPayload;
  bankQuestionsCount: number;
  previewQuestionsCount: number;
}) {
  const manifest = overview.manifest;
  if (!manifest) return null;

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <ClipboardList className="h-4 w-4 text-primary" aria-hidden="true" /> امتحان التدريب
            ({overview.certification.code})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="space-y-2 text-sm leading-7 text-muted-foreground">
            <li className="flex items-center gap-2">
              <ListChecks className="h-4 w-4 text-primary" aria-hidden="true" />
              الامتحان الرسمي: {manifest.examInfo.questionsCount} سؤالاً — {manifest.examInfo.formatAr}
            </li>
            <li className="flex items-center gap-2">
              <Clock3 className="h-4 w-4 text-primary" aria-hidden="true" />
              مدة الامتحان الرسمي: {manifest.examInfo.durationMin} دقيقة — النجاح عند{" "}
              {manifest.examInfo.passScore}%
            </li>
            <li className="flex items-center gap-2">
              <Target className="h-4 w-4 text-primary" aria-hidden="true" />
              بنك التدريب المحلي: {bankQuestionsCount} سؤالاً — التصحيح من جانب الخادم مع شرح مفصل
              ومرجع لكل سؤال
            </li>
          </ul>
          <div className="rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm leading-7 text-muted-foreground">
            {overview.access.hasAccess ? (
              <>اشتراكك فعّال — البنك الكامل ({bankQuestionsCount} سؤالاً) متاح لك الآن.</>
            ) : (
              <>
                كزائر يمكنك التدريب على{" "}
                <span className="font-bold">
                  {Math.min(previewQuestionsCount, bankQuestionsCount)} أسئلة مجانية
                </span>{" "}
                — الاشتراك يفتح البنك الكامل مع كل الشروح والمراجع.
              </>
            )}
          </div>
          <Button asChild className="w-full sm:w-auto">
            <Link href={`/certifications/${slug}/exam`}>ابدأ امتحان التدريب</Link>
          </Button>
        </CardContent>
      </Card>
      <Badge variant="secondary" className="text-xs">
        درجات امتحان التدريب تدريبية فقط ولا تُرسل للجهة المانحة الرسمية.
      </Badge>
    </div>
  );
}
