"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { MathText } from "@/components/shared/lesson/math-text";

/**
 * S3-DRAGON shared KaTeX preview kit for the Content Studio editors
 * (Constitution §4: one canonical implementation — consumed by both the
 * lesson and the question editor dialogs). Zero new npm dependencies: the
 * live preview renders through the existing canonical `MathText` KaTeX
 * engine (Wave UX-1), so admins see exactly what learners will see.
 * All user-facing copy is injected via props from ./content-studio-copy.
 */

export type MathSnippetKind = "inline" | "block" | "bdi";

/** Cursor snapshot of the last focused field (per dialog instance). */
export interface FieldCursorState {
  fieldId: string;
  caret: number;
}

/**
 * Tracks focus + caret of registered fields so the insert buttons operate on
 * the field the admin actually last touched — no duplicated per-field logic.
 */
export function useMathFieldTracker() {
  const state = useRef<FieldCursorState>({ fieldId: "", caret: 0 });
  const trackedFields = useRef<Map<string, { value: string; setValue: (value: string) => void }>>(
    new Map(),
  );

  function registerField(id: string, value: string, setValue: (value: string) => void) {
    trackedFields.current.set(id, { value, setValue });
  }

  function trackFocus(id: string, caret: number) {
    state.current = { fieldId: id, caret };
  }

  function insertSnippet(kind: MathSnippetKind): boolean {
    const target = trackedFields.current.get(state.current.fieldId);
    if (!target) return false;
    const { snippet, caretOffset } = buildSnippet(kind);
    const base = target.value;
    const caret = Math.min(state.current.caret, base.length);
    const next = base.slice(0, caret) + snippet + base.slice(caret);
    target.setValue(next);
    state.current = { fieldId: state.current.fieldId, caret: caret + snippet.length - caretOffset };
    return true;
  }

  return { registerField, trackFocus, insertSnippet };
}

/** Builds the snippet for one insert kind; caretOffset = caret inside it. */
function buildSnippet(kind: MathSnippetKind): { snippet: string; caretOffset: number } {
  if (kind === "inline") return { snippet: "$x + y$", caretOffset: 5 };
  if (kind === "block") {
    return {
      snippet:
        "$$C_{pk} = \\min\\left(\\frac{USL-\\mu}{3\\sigma},\\ \\frac{\\mu-LSL}{3\\sigma}\\right)$$",
      caretOffset: 0,
    };
  }
  return { snippet: "<bdi dir=\"ltr\">DPMO</bdi>", caretOffset: 17 };
}

export interface MathInsertToolbarProps {
  labels: [string, string, string];
  onInsert: (kind: MathSnippetKind) => void;
  disabled?: boolean;
}

/** The three canonical insert buttons wired to the last-focused field. */
export function MathInsertToolbar({ labels, onInsert, disabled }: MathInsertToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-muted/40 px-2 py-2">
      <Button type="button" variant="secondary" size="sm" disabled={disabled} onClick={() => onInsert("inline")}>
        {labels[0]}
      </Button>
      <Button type="button" variant="secondary" size="sm" disabled={disabled} onClick={() => onInsert("block")}>
        {labels[1]}
      </Button>
      <Button type="button" variant="secondary" size="sm" disabled={disabled} onClick={() => onInsert("bdi")}>
        {labels[2]}
      </Button>
    </div>
  );
}

export interface MathPreviewBlockProps {
  label: string;
  value: string;
  /** Shown when the field is still empty (never faked content). */
  emptyHint: string;
}

/** One live-rendered preview card: exact learner-facing KaTeX + BiDi output. */
export function MathPreviewBlock({ label, value, emptyHint }: MathPreviewBlockProps) {
  const isEmpty = value.trim().length === 0;
  return (
    <div className="space-y-1 rounded-md border border-border p-3">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <div className="min-h-6 text-sm leading-6">
        {isEmpty ? <span className="text-muted-foreground">{emptyHint}</span> : <MathText>{value}</MathText>}
      </div>
    </div>
  );
}
