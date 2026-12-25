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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiErrorMessage, fetchJson } from "@/lib/http-client";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { CONTENT_STUDIO_COPY } from "./content-studio-copy";
import { STUDIO_PRODUCT_SLUGS } from "./content-studio-types";
import type { StudioCourse } from "./content-studio-types";

/**
 * W8-A course editor: creates a product-bound course or patches an existing
 * one (Arabic/English titles, description, publish flag). The parent mounts
 * this dialog only while it is open, so state initializes fresh from props
 * per session. Writes go through the audited SUPER_ADMIN courses APIs.
 */
export interface CourseEditorDialogProps {
  /** Existing course to edit, or null to create a new one. */
  course: StudioCourse | null;
  onSaved: () => void;
  onClose: () => void;
}

export function CourseEditorDialog({ course, onSaved, onClose }: CourseEditorDialogProps) {
  const { locale } = useLocale();
  const copy = CONTENT_STUDIO_COPY[locale];
  const [productSlug, setProductSlug] = useState<string>(STUDIO_PRODUCT_SLUGS[0]);
  const [slug, setSlug] = useState(course?.slug ?? "");
  const [titleAr, setTitleAr] = useState(course?.titleAr ?? "");
  const [titleEn, setTitleEn] = useState(course?.titleEn ?? "");
  const [description, setDescription] = useState(course?.description ?? "");
  const [isPublished, setIsPublished] = useState(course?.isPublished ?? false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const valid = titleAr.trim().length > 0 && (course ? true : /^[a-z0-9-]+$/.test(slug.trim()));

  async function submit() {
    setSaving(true);
    setError(null);
    try {
      if (course) {
        await fetchJson(`/api/v1/admin/courses/${course.id}`, {
          method: "PATCH",
          body: JSON.stringify({
            titleAr: titleAr.trim(),
            titleEn: titleEn.trim() || null,
            description: description.trim() || null,
            isPublished,
          }),
        });
      } else {
        await fetchJson("/api/v1/admin/courses", {
          method: "POST",
          body: JSON.stringify({
            productSlug,
            slug: slug.trim(),
            titleAr: titleAr.trim(),
            titleEn: titleEn.trim() || null,
            description: description.trim() || null,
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
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto" dir={locale === "ar" ? "rtl" : "ltr"}>
        <DialogHeader>
          <DialogTitle>{course ? copy.editCourse : copy.newCourse}</DialogTitle>
          <DialogDescription>{copy.tabDescription}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {!course ? (
            <div className="space-y-2">
              <Label htmlFor="course-product">{copy.productSlug}</Label>
              <Select value={productSlug} onValueChange={setProductSlug}>
                <SelectTrigger id="course-product"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STUDIO_PRODUCT_SLUGS.map((item) => (
                    <SelectItem key={item} value={item}>{item}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : null}
          {!course ? (
            <div className="space-y-2">
              <Label htmlFor="course-slug">{copy.courseSlug}</Label>
              <Input id="course-slug" value={slug} onChange={(event) => setSlug(event.target.value)} dir="ltr" />
            </div>
          ) : null}
          <div className="space-y-2">
            <Label htmlFor="course-title-ar">{copy.titleAr}</Label>
            <Input id="course-title-ar" value={titleAr} onChange={(event) => setTitleAr(event.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="course-title-en">{copy.titleEn}</Label>
            <Input id="course-title-en" value={titleEn} onChange={(event) => setTitleEn(event.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="course-description">{copy.description}</Label>
            <Textarea id="course-description" rows={3} value={description} onChange={(event) => setDescription(event.target.value)} />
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
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={saving}>
            {copy.cancel}
          </Button>
          <Button onClick={submit} disabled={saving || !valid}>
            {saving ? "..." : course ? copy.save : copy.create}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
