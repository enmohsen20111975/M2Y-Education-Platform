"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { Cable } from "lucide-react";
import { courseLessonCount, getCourse, listParameters, totalDurationMin } from "@/domains/engineering/sinamics";
import { sinamicsLabels } from "./labels";
import { CurriculumPanel, ReferencePanel } from "./curriculum-panel";
import { InverterLab } from "./inverter-lab";
import { MotorLab } from "./motor-lab";
import { PidLab } from "./pid-lab";

/**
 * The SINAMICS VFD MasterClass 4-tab production route (Wave S3-BRAVE):
 * curriculum & commissioning, inverter physics lab, motor lab, and the
 * closed-loop PI tuning lab — full AR/EN through useLocale().
 */

type LabTab = "curriculum" | "inverter" | "motor" | "pid";

export function SinamicsMasterclass() {
  const { locale, dir } = useLocale();
  const labels = React.useMemo(() => sinamicsLabels(locale), [locale]);
  const [tab, setTab] = React.useState<LabTab>("curriculum");
  const course = getCourse();

  const openLab = React.useCallback((next: string) => {
    if (next === "inverter" || next === "motor" || next === "pid") setTab(next);
  }, []);

  return (
    <div className="space-y-6" dir={dir}>
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>
            <Cable className="h-3.5 w-3.5" aria-hidden="true" />
            {labels.badge}
          </Badge>
          <Badge variant="outline" className="tabular-nums">{courseLessonCount()} {labels.lessonsBadge}</Badge>
          <Badge variant="outline" className="tabular-nums">{listParameters().length} {labels.paramsBadge}</Badge>
          <Badge variant="outline" className="tabular-nums">{course.durationHours} {labels.durationBadge}</Badge>
          <Badge variant="secondary" className="font-semibold">{labels.honestyChip}</Badge>
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">{locale === "ar" ? course.titleAr : course.titleEn}</h1>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">{locale === "ar" ? course.subtitleAr : course.subtitleEn}</p>
        <ul className="flex flex-wrap gap-2">
          {(locale === "ar" ? course.positioningAr : course.positioningEn).map((line) => (
            <li key={line} className="rounded-full border border-primary/40 bg-primary/5 px-3 py-1 text-[11px] font-medium text-foreground">
              {line}
            </li>
          ))}
        </ul>
      </header>

      <Tabs value={tab} onValueChange={(value) => setTab(value as LabTab)} className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
          <TabsTrigger value="curriculum" className="min-h-11 text-xs sm:text-sm">{labels.tabCurriculum}</TabsTrigger>
          <TabsTrigger value="inverter" className="min-h-11 text-xs sm:text-sm">{labels.tabInverter}</TabsTrigger>
          <TabsTrigger value="motor" className="min-h-11 text-xs sm:text-sm">{labels.tabMotor}</TabsTrigger>
          <TabsTrigger value="pid" className="min-h-11 text-xs sm:text-sm">{labels.tabPid}</TabsTrigger>
        </TabsList>
        <TabsContent value="curriculum">
          <div className="space-y-6">
            <CurriculumPanel labels={labels} onOpenLab={openLab} />
            <ReferencePanel labels={labels} />
          </div>
        </TabsContent>
        <TabsContent value="inverter"><InverterLab labels={labels} /></TabsContent>
        <TabsContent value="motor"><MotorLab labels={labels} /></TabsContent>
        <TabsContent value="pid"><PidLab labels={labels} /></TabsContent>
      </Tabs>

      <Card>
        <CardContent className="p-4">
          <p className="text-xs leading-relaxed text-muted-foreground">
            {locale === "ar"
              ? `إجمالي زمن القراءة المخطط: ${totalDurationMin()} دقيقة عبر ${course.modules.length} وحدات — كل الأرقام في المختبرات تُحسب بمعادلات معلنة داخل محركات حتمية، ويمكن التحقق منها بالمطابقة اليدوية في أي لحظة.`
              : `Planned reading time: ${totalDurationMin()} minutes across ${course.modules.length} modules — every number in the labs is computed by a published equation inside a deterministic engine and can be verified by hand at any moment.`}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
