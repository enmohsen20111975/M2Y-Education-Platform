"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiErrorMessage, fetchJson } from "@/lib/http-client";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { CONTENT_STUDIO_COPY } from "./content-studio-copy";
import {
  MathInsertToolbar,
  MathPreviewBlock,
  useMathFieldTracker,
} from "./math-preview-kit";
import type { StudioLesson } from "./content-studio-types";

/**
 * W8-A lesson editor (S3-DRAGON upgraded): creates a lesson inside a course
 * module or patches an existing one (Arabic/English titles + publish flag),
 * now with a live KaTeX preview tab rendered by the canonical MathText
 * engine plus quick-insert buttons for inline math, formula blocks and LTR
 * isolation — admins see the exact learner-facing output before saving.
 * The parent mounts this dialog only while open; all writes go through the
 * SUPER_ADMIN APIs which enforce RBAC and audit logging server-side.
 */
export interface LessonEditorDialogProps {
  courseId: string;
  /** Target module for creation; ignored when editing an existing lesson. */
  moduleId: string;
  /** Existing lesson to edit, or null to create a new one. */
  lesson: StudioLesson | null;
  onSaved: () => void;
  onClose: () => void;
}

export function LessonEditorDialog({ courseId, moduleId, lesson, onSaved, onClose }: LessonEditorDialogProps) {
  const { locale } = useLocale();
  const copy = CONTENT_STUDIO_COPY[locale];
  const [titleAr, setTitleAr] = useState(lesson?.titleAr ?? "");
  const [titleEn, setTitleEn] = useState(lesson?.titleEn ?? "");
  const [isPublished, setIsPublished] = useState(lesson?.isPublished ?? false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const tracker = useMathFieldTracker();
  tracker.registerField("lesson-title-ar", titleAr, setTitleAr);
  tracker.registerField("lesson-title-en", titleEn, setTitleEn);

  async function submit() {
    if (!titleAr.trim()) {
      setError(copy.error);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      if (lesson) {
        await fetchJson(`/api/v1/admin/courses/${courseId}/lessons/${lesson.id}`, {
          method: "PATCH",
          body: JSON.stringify({ titleAr: titleAr.trim(), titleEn: titleEn.trim() || null, isPublished }),
        });
      } else {
        await fetchJson(`/api/v1/admin/courses/${courseId}/lessons`, {
          method: "POST",
          body: JSON.stringify({
            moduleId,
            titleAr: titleAr.trim(),
            titleEn: titleEn.trim() || null,
            isPublished,
          }),
        });
      }
      onClose();
      onSaved();
    } catch (caught) {
      setError(apiErrorMessage(caught, copy.error));
      setSaving(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="sm:max-w-lg" dir={locale === "ar" ? "rtl" : "ltr"}>
        <DialogHeader>
          <DialogTitle>{lesson ? copy.editLesson : copy.newLesson}</DialogTitle>
          <DialogDescription>{copy.tabDescription}</DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="edit" className="space-y-4">
          <TabsList>
            <TabsTrigger value="edit">{copy.editTab}</TabsTrigger>
            <TabsTrigger value="preview">{copy.previewTab}</TabsTrigger>
          </TabsList>

          <TabsContent value="edit" className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">{copy.insertTitle}:</span>
              <MathInsertToolbar
                labels={[copy.insertInline, copy.insertBlock, copy.insertBdi]}
                onInsert={(kind) => {
                  if (!tracker.insertSnippet(kind)) setError(copy.previewEmpty);
                  return true;
                }}
                disabled={saving}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lesson-title-ar">{copy.lessonTitleAr}</Label>
              <Input
                id="lesson-title-ar"
                value={titleAr}
                onFocus={(event) => tracker.trackFocus("lesson-title-ar", event.currentTarget.selectionStart ?? 0)}
                onKeyUp={(event) => tracker.trackFocus("lesson-title-ar", event.currentTarget.selectionStart ?? 0)}
                onChange={(event) => setTitleAr(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lesson-title-en">{copy.lessonTitleEn}</Label>
              <Input
                id="lesson-title-en"
                value={titleEn}
                onFocus={(event) => tracker.trackFocus("lesson-title-en", event.currentTarget.selectionStart ?? 0)}
                onKeyUp={(event) => tracker.trackFocus("lesson-title-en", event.currentTarget.selectionStart ?? 0)}
                onChange={(event) => setTitleEn(event.target.value)}
              />
            </div>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(event) => setIsPublished(event.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              {copy.publish}
            </label>
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
          </TabsContent>

          <TabsContent value="preview" className="space-y-3">
            <MathPreviewBlock label={copy.lessonTitleAr} value={titleAr} emptyHint={copy.previewEmpty} />
            <MathPreviewBlock label={copy.lessonTitleEn} value={titleEn} emptyHint={copy.previewEmpty} />
            <p className="text-xs leading-5 text-muted-foreground">{copy.previewHint}</p>
          </TabsContent>
        </Tabs>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={saving}>
            {copy.cancel}
          </Button>
          <Button onClick={submit} disabled={saving || !titleAr.trim()}>
            {saving ? "..." : copy.save}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
