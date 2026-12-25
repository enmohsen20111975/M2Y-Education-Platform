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
import { Textarea } from "@/components/ui/textarea";
import { apiErrorMessage, fetchJson } from "@/lib/http-client";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { CONTENT_STUDIO_COPY } from "./content-studio-copy";
import type { StudioQuestion } from "./content-studio-types";

const CHOICE_COUNT = 4;

/**
 * W8-A question editor: 4-choice MCQ with an Arabic question text, correct
 * answer marker and explanation. The parent mounts this dialog only while it
 * is open, so state initializes fresh from props per session. Creates (POST)
 * or updates (PATCH) through the audited SUPER_ADMIN exam question APIs.
 */
export interface QuestionEditorDialogProps {
  examId: string;
  /** Existing question to edit, or null to create a new one. */
  question: StudioQuestion | null;
  onSaved: () => void;
  onClose: () => void;
}

export function QuestionEditorDialog({ examId, question, onSaved, onClose }: QuestionEditorDialogProps) {
  const { locale } = useLocale();
  const copy = CONTENT_STUDIO_COPY[locale];
  const [textAr, setTextAr] = useState(question?.textAr ?? "");
  const [options, setOptions] = useState<string[]>(() => {
    const preset = Array<string>(CHOICE_COUNT).fill("");
    (question?.options ?? []).forEach((option, index) => {
      if (index < CHOICE_COUNT) preset[index] = option;
    });
    return preset;
  });
  const [correctIndex, setCorrectIndex] = useState(question?.correctIndex ?? 0);
  const [explanationAr, setExplanationAr] = useState(question?.explanationAr ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const valid = textAr.trim().length > 0 && options.every((option) => option.trim().length > 0);

  async function submit() {
    if (!valid) {
      setError(copy.error);
      return;
    }
    setSaving(true);
    setError(null);
    const payload = {
      textAr: textAr.trim(),
      options: options.map((option) => option.trim()),
      correctIndex,
      explanationAr: explanationAr.trim() || null,
    };
    try {
      if (question) {
        await fetchJson(`/api/v1/admin/exams/${examId}/questions/${question.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await fetchJson(`/api/v1/admin/exams/${examId}/questions`, {
          method: "POST",
          body: JSON.stringify(payload),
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
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto" dir={locale === "ar" ? "rtl" : "ltr"}>
        <DialogHeader>
          <DialogTitle>{question ? copy.editQuestion : copy.addQuestion}</DialogTitle>
          <DialogDescription>{copy.tabDescription}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="question-text">{copy.questionText}</Label>
            <Textarea id="question-text" rows={3} value={textAr} onChange={(event) => setTextAr(event.target.value)} />
          </div>
          {options.map((option, index) => (
            <div key={index} className="space-y-1">
              <Label htmlFor={`question-option-${index}`} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="correct-option"
                  checked={correctIndex === index}
                  onChange={() => setCorrectIndex(index)}
                  className="h-4 w-4 accent-primary"
                  aria-label={copy.correct}
                />
                {copy.choice} {index + 1} {correctIndex === index ? `— ${copy.correct}` : ""}
              </Label>
              <Input
                id={`question-option-${index}`}
                value={option}
                onChange={(event) => {
                  const next = [...options];
                  next[index] = event.target.value;
                  setOptions(next);
                }}
              />
            </div>
          ))}
          <div className="space-y-2">
            <Label htmlFor="question-explanation">{copy.explanation}</Label>
            <Textarea
              id="question-explanation"
              rows={2}
              value={explanationAr}
              onChange={(event) => setExplanationAr(event.target.value)}
            />
          </div>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={saving}>
            {copy.cancel}
          </Button>
          <Button onClick={submit} disabled={saving || !valid}>
            {saving ? "..." : copy.save}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
