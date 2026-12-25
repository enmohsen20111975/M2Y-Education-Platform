"use client";

import * as React from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { HttpApiError, postJson } from "@/lib/http-client";

export interface CompleteLessonResponse {
  lessonId: string;
  completed: boolean;
  completedLessons: number;
  totalLessons: number;
}

export interface CompleteLessonButtonProps {
  endpoint: string;
  label: string;
  onComplete: (payload: { completedLessons: number; totalLessons: number }) => void;
}

/** Marks the current lesson complete via POST; surfaces real API errors only. */
export function CompleteLessonButton({ endpoint, label, onComplete }: CompleteLessonButtonProps) {
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleClick() {
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      const payload = await postJson<CompleteLessonResponse>(endpoint, {});
      onComplete({
        completedLessons: payload.completedLessons,
        totalLessons: payload.totalLessons,
      });
    } catch (cause) {
      setError(
        cause instanceof HttpApiError
          ? cause.message
          : "حدث خطأ غير متوقع أثناء تحديد الدرس كمكتمل.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-3">
      <Button type="button" variant="default" size="lg" onClick={() => void handleClick()} disabled={pending}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
        {label}
      </Button>
      {error ? (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          <AlertTitle>تعذر إكمال الدرس</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}
