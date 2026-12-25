"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBanner } from "@/components/shared/status-banner";
import { apiErrorMessage, fetchJson } from "@/lib/http-client";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { Pencil, Plus } from "lucide-react";
import { CONTENT_STUDIO_COPY } from "./content-studio-copy";
import type { StudioCourse, StudioCurriculum, StudioLesson } from "./content-studio-types";
import { CourseEditorDialog } from "./course-editor-dialog";
import { LessonEditorDialog } from "./lesson-editor-dialog";

/**
 * W8-A courses section of the Content Studio: course CRUD with publish
 * toggles, then a curriculum view (modules → lessons) per selected course.
 * All mutations hit the audited SUPER_ADMIN APIs; this UI holds no data of
 * its own (Constitution §11: explicit states, no fake data). Dialogs are
 * mounted only while open so their state initializes fresh each session.
 */
export function CoursesPanel() {
  const { locale } = useLocale();
  const copy = CONTENT_STUDIO_COPY[locale];
  const [courses, setCourses] = useState<StudioCourse[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [curriculum, setCurriculum] = useState<StudioCurriculum | null>(null);
  const [editorCourse, setEditorCourse] = useState<StudioCourse | null | undefined>(undefined);
  const [lessonDialog, setLessonDialog] = useState<{ moduleId: string; lesson: StudioLesson | null } | null>(null);
  const [moduleTitle, setModuleTitle] = useState("");
  const [busy, setBusy] = useState(false);

  // editorCourse === undefined → closed; null → create; StudioCourse → edit.
  const editorOpen = editorCourse !== undefined;

  const loadCourses = useCallback(() => {
    return fetchJson<{ courses: StudioCourse[] }>("/api/v1/admin/courses")
      .then((payload) => setCourses(payload.courses))
      .catch((caught) => setError(apiErrorMessage(caught, copy.error)));
  }, [copy.error]);

  useEffect(() => {
    void loadCourses();
  }, [loadCourses]);

  async function openCourse(courseId: string) {
    setError(null);
    setCurriculum(null);
    try {
      setCurriculum(await fetchJson<StudioCurriculum>(`/api/v1/admin/courses/${courseId}`));
    } catch (caught) {
      setError(apiErrorMessage(caught, copy.error));
    }
  }

  async function togglePublish(course: StudioCourse) {
    setBusy(true);
    try {
      await fetchJson(`/api/v1/admin/courses/${course.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isPublished: !course.isPublished }),
      });
      if (curriculum?.course.id === course.id) await openCourse(course.id);
      else await loadCourses();
    } catch (caught) {
      setError(apiErrorMessage(caught, copy.error));
    } finally {
      setBusy(false);
    }
  }

  async function addModule(courseId: string) {
    if (!moduleTitle.trim()) return;
    setBusy(true);
    try {
      await fetchJson(`/api/v1/admin/courses/${courseId}/modules`, {
        method: "POST",
        body: JSON.stringify({ titleAr: moduleTitle.trim() }),
      });
      setModuleTitle("");
      await openCourse(courseId);
    } catch (caught) {
      setError(apiErrorMessage(caught, copy.error));
    } finally {
      setBusy(false);
    }
  }

  function courseRow(course: StudioCourse) {
    return (
      <Card key={course.id}>
        <CardContent className="flex flex-wrap items-center gap-2 p-4">
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{course.titleAr}</p>
            <p className="truncate text-xs text-muted-foreground" dir="ltr">
              {course.slug}
              {course.titleEn ? ` · ${course.titleEn}` : ""}
            </p>
          </div>
          <Badge variant={course.isPublished ? "default" : "secondary"}>
            {course.isPublished ? copy.published : copy.draft}
          </Badge>
          <Button variant="outline" size="sm" onClick={() => togglePublish(course)} disabled={busy}>
            {copy.publish}
          </Button>
          <Button variant="outline" size="sm" onClick={() => setEditorCourse(course)}>
            <Pencil className="h-4 w-4" aria-hidden="true" />
            {copy.editCourse}
          </Button>
          <Button size="sm" onClick={() => openCourse(course.id)}>
            {copy.open}
          </Button>
        </CardContent>
      </Card>
    );
  }

  function lessonRow(mod: { id: string }, lesson: StudioLesson) {
    return (
      <div key={lesson.id} className="flex flex-wrap items-center gap-2 rounded-md border px-3 py-2">
        <span className="min-w-0 flex-1 truncate text-sm">{lesson.titleAr}</span>
        <Badge variant={lesson.isPublished ? "default" : "secondary"} className="shrink-0">
          {lesson.isPublished ? copy.published : copy.draft}
        </Badge>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLessonDialog({ moduleId: mod.id, lesson })}
          aria-label={copy.editLesson}
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {curriculum ? (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setCurriculum(null)}>
              {copy.back}
            </Button>
            <h3 className="flex-1 truncate text-lg font-semibold">{curriculum.course.titleAr}</h3>
            <Badge variant={curriculum.course.isPublished ? "default" : "secondary"}>
              {curriculum.course.isPublished ? copy.published : copy.draft}
            </Badge>
          </div>
          {error ? <StatusBanner state="error" message={error} /> : null}
          {curriculum.modules.length === 0 ? <StatusBanner state="empty" title={copy.noModules} /> : null}
          {curriculum.modules.map((mod) => (
            <Card key={mod.id}>
              <CardContent className="space-y-3 p-4">
                <div className="flex items-center gap-2">
                  <h4 className="flex-1 font-medium">
                    {mod.position}. {mod.titleAr}
                  </h4>
                  <Button variant="outline" size="sm" onClick={() => setLessonDialog({ moduleId: mod.id, lesson: null })}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    {copy.addLesson}
                  </Button>
                </div>
                {mod.lessons.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{copy.noLessons}</p>
                ) : (
                  <div className="space-y-2">{mod.lessons.map((lesson) => lessonRow(mod, lesson))}</div>
                )}
              </CardContent>
            </Card>
          ))}
          <div className="flex gap-2">
            <Input
              value={moduleTitle}
              onChange={(event) => setModuleTitle(event.target.value)}
              placeholder={copy.moduleTitleAr}
            />
            <Button onClick={() => addModule(curriculum.course.id)} disabled={busy || !moduleTitle.trim()}>
              {copy.addModule}
            </Button>
          </div>
          {lessonDialog ? (
            <LessonEditorDialog
              courseId={curriculum.course.id}
              moduleId={lessonDialog.moduleId}
              lesson={lessonDialog.lesson}
              onSaved={() => openCourse(curriculum.course.id)}
              onClose={() => setLessonDialog(null)}
            />
          ) : null}
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="flex-1 text-lg font-semibold">{copy.coursesTitle}</h3>
            <Button variant="outline" size="sm" onClick={() => void loadCourses()}>
              {copy.refresh}
            </Button>
            <Button size="sm" onClick={() => setEditorCourse(null)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {copy.newCourse}
            </Button>
          </div>
          {error ? <StatusBanner state="error" message={error} /> : null}
          {courses === null ? (
            <div className="space-y-2" aria-busy="true">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : courses.length === 0 ? (
            <StatusBanner state="empty" title={copy.noCourses} />
          ) : (
            <div className="space-y-2">{courses.map(courseRow)}</div>
          )}
        </>
      )}
      {editorOpen ? (
        <CourseEditorDialog
          course={editorCourse ?? null}
          onSaved={() => (curriculum ? openCourse(curriculum.course.id) : void loadCourses())}
          onClose={() => setEditorCourse(undefined)}
        />
      ) : null}
    </div>
  );
}
