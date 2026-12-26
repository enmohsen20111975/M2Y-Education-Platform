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
import { Textarea } from "@/components/ui/textarea";
import { apiErrorMessage, fetchJson } from "@/lib/http-client";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { CONTENT_STUDIO_COPY } from "./content-studio-copy";
import {
  MathInsertToolbar,
  MathPreviewBlock,
  useMathFieldTracker,
} from "./math-preview-kit";
import type { StudioQuestion } from "./content-studio-types";

const CHOICE_COUNT = 4;

/**
 * W8-A question editor (S3-DRAGON upgraded): 4-choice MCQ with an Arabic
 * question text, correct answer marker and explanation — now with a live
 * KaTeX preview tab rendered by the canonical MathText engine plus
 * quick-insert buttons for inline math, formula blocks and LTR isolation,
 * so admins verify the exact rendered Arabic + math before saving.
 * Creates (POST) or updates (PATCH) through the audited SUPER_ADMIN APIs.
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
  const tracker = useMathFieldTracker();
  tracker.registerField("question-text", textAr, setTextAr);
  options.forEach((option, index) => {
    tracker.registerField(`question-option-${index}`, option, (next) => {
      setOptions((current) => {
        const copy2 = [...current];
        copy2[index] = next;
        return copy2;
      });
    });
  });
  tracker.registerField("question-explanation", explanationAr, setExplanationAr);

  const valid = textAr.trim().length > 0 && options.every((option) => option.trim().length > 0);

  function track(event: React.FocusEvent | React.KeyboardEvent, fieldId: string) {
    const target = event.currentTarget as HTMLInputElement | HTMLTextAreaElement;
    tracker.trackFocus(fieldId, target.selectionStart ?? 0);
  }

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
      <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto" dir={locale === "ar" ? "rtl" : "ltr"}>
        <DialogHeader>
          <DialogTitle>{question ? copy.editQuestion : copy.addQuestion}</DialogTitle>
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
                }}
                disabled={saving}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="question-text">{copy.questionText}</Label>
              <Textarea
                id="question-text"
                rows={3}
                value={textAr}
                onFocus={(event) => track(event, "question-text")}
                onKeyUp={(event) => track(event, "question-text")}
                onChange={(event) => setTextAr(event.target.value)}
              />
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
                  onFocus={(event) => track(event, `question-option-${index}`)}
                  onKeyUp={(event) => track(event, `question-option-${index}`)}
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
                onFocus={(event) => track(event, "question-explanation")}
                onKeyUp={(event) => track(event, "question-explanation")}
                onChange={(event) => setExplanationAr(event.target.value)}
              />
            </div>
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
          </TabsContent>

          <TabsContent value="preview" className="space-y-3">
            <MathPreviewBlock label={copy.questionText} value={textAr} emptyHint={copy.previewEmpty} />
            {options.map((option, index) => (
              <MathPreviewBlock
                key={index}
                label={`${copy.choice} ${index + 1}${correctIndex === index ? ` — ${copy.correct}` : ""}`}
                value={option}
                emptyHint={copy.previewEmpty}
              />
            ))}
            <MathPreviewBlock label={copy.explanation} value={explanationAr} emptyHint={copy.previewEmpty} />
            <p className="text-xs leading-5 text-muted-foreground">{copy.previewHint}</p>
          </TabsContent>
        </Tabs>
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
