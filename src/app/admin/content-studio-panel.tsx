"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { CONTENT_STUDIO_COPY } from "./content-studio-copy";
import { CoursesPanel } from "./courses-panel";
import { ExamsPanel } from "./exams-panel";

/**
 * W8-A "إدارة المحتوى" (Content Studio) panel: a focused two-tab workspace
 * composing the courses/curriculum editor and the exam question bank. Every
 * mutation goes through the audited SUPER_ADMIN APIs — this component holds
 * no business logic of its own.
 */
export function ContentStudioPanel() {
  const { locale } = useLocale();
  const copy = CONTENT_STUDIO_COPY[locale];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{copy.tab}</CardTitle>
        <CardDescription>{copy.tabDescription}</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="courses" className="space-y-4">
          <TabsList>
            <TabsTrigger value="courses">{copy.coursesTitle}</TabsTrigger>
            <TabsTrigger value="exams">{copy.examsTitle}</TabsTrigger>
          </TabsList>
          <TabsContent value="courses">
            <CoursesPanel />
          </TabsContent>
          <TabsContent value="exams">
            <ExamsPanel />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
