"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBanner } from "@/components/shared/status-banner";
import { apiErrorMessage, fetchJson } from "@/lib/http-client";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { CONTENT_STUDIO_COPY } from "./content-studio-copy";
import type { StudioExam, StudioQuestion } from "./content-studio-types";
import { QuestionEditorDialog } from "./question-editor-dialog";

/**
 * W8-A exam question bank section of the Content Studio: pick an exam, list
 * its questions, then create/edit/delete them through the audited
 * SUPER_ADMIN question APIs (server-side RBAC, AuditLog on every mutation).
 */
export function ExamsPanel() {
  const { locale } = useLocale();
  const copy = CONTENT_STUDIO_COPY[locale];
  const [exams, setExams] = useState<StudioExam[] | null>(null);
  const [examId, setExamId] = useState<string>("");
  const [questions, setQuestions] = useState<StudioQuestion[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editorQuestion, setEditorQuestion] = useState<StudioQuestion | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);

  // editorQuestion === undefined → closed; null → create; StudioQuestion → edit.
  const editorOpen = editorQuestion !== undefined;

  useEffect(() => {
    let active = true;
    fetchJson<{ exams: StudioExam[] }>("/api/v1/admin/exams")
      .then((payload) => {
        if (active) setExams(payload.exams);
      })
      .catch((caught) => {
        if (active) setError(apiErrorMessage(caught, copy.error));
      });
    return () => {
      active = false;
    };
  }, [copy.error]);

  const loadQuestions = useCallback(
    async (id: string) => {
      if (!id) return;
      setError(null);
      setQuestions(null);
      try {
        const payload = await fetchJson<{ questions: StudioQuestion[] }>(`/api/v1/admin/exams/${id}/questions`);
        setQuestions(payload.questions);
      } catch (caught) {
        setError(apiErrorMessage(caught, copy.error));
      }
    },
    [copy.error],
  );

  async function deleteQuestion(question: StudioQuestion) {
    if (!window.confirm(copy.confirmDelete)) return;
    setBusy(true);
    try {
      await fetchJson(`/api/v1/admin/exams/${question.examId}/questions/${question.id}`, { method: "DELETE" });
      await loadQuestions(examId);
    } catch (caught) {
      setError(apiErrorMessage(caught, copy.error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">{copy.examsTitle}</h3>
      {error ? <StatusBanner state="error" message={error} /> : null}
      {exams === null ? (
        <Skeleton className="h-10 w-64" />
      ) : exams.length === 0 ? (
        <StatusBanner state="empty" title={copy.noExams} />
      ) : (
        <>
          <div className="space-y-2">
            <Label htmlFor="studio-exam">{copy.pickExam}</Label>
            <Select
              value={examId}
              onValueChange={(value) => {
                setExamId(value);
                loadQuestions(value);
              }}
            >
              <SelectTrigger id="studio-exam" className="max-w-sm">
                <SelectValue placeholder={copy.pickExam} />
              </SelectTrigger>
              <SelectContent>
                {exams.map((exam) => (
                  <SelectItem key={exam.id} value={exam.id}>
                    {exam.titleAr} ({exam.slug})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {examId ? (
            <>
              <div className="flex items-center gap-2">
                <Button size="sm" onClick={() => setEditorQuestion(null)}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {copy.addQuestion}
                </Button>
              </div>
              {questions === null ? (
                <div className="space-y-2" aria-busy="true">
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-14 w-full" />
                </div>
              ) : questions.length === 0 ? (
                <StatusBanner state="empty" title={copy.noQuestions} />
              ) : (
                <div className="space-y-2">
                  {questions.map((question) => (
                    <Card key={question.id}>
                      <CardContent className="flex flex-wrap items-center gap-2 p-4">
                        <p className="min-w-0 flex-1 truncate text-sm font-medium">{question.textAr}</p>
                        <Badge variant="secondary" className="shrink-0">
                          {question.options.length} × {copy.choice}
                        </Badge>
                        <Badge variant="default" className="shrink-0">
                          {copy.choice} {question.correctIndex + 1}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditorQuestion(question)}
                          aria-label={copy.editQuestion}
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteQuestion(question)}
                          disabled={busy}
                          aria-label={copy.delete}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
              {editorOpen ? (
                <QuestionEditorDialog
                  examId={examId}
                  question={editorQuestion ?? null}
                  onSaved={() => loadQuestions(examId)}
                  onClose={() => setEditorQuestion(undefined)}
                />
              ) : null}
            </>
          ) : null}
        </>
      )}
    </div>
  );
}
