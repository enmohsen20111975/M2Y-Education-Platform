"use client";

import * as React from "react";
import { Delete } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/components/shared/shell/locale-provider";

/**
 * Visual math keypad (Wave S3-EDGE): every key inserts a validated-syntax
 * token at the caret position of the expression input. Tokens are plain
 * engine syntax (`sqrt()`, `x^2`, `pi`) — the validation happens once in the
 * CAS engine, never duplicated here (Constitution §4).
 */

export interface KeypadToken {
  /** Display label (may be a math glyph). */
  label: string;
  /** Text inserted into the input. */
  insert: string;
  /** Caret offset from the end after insertion (negative = inside brackets). */
  caretBack?: number;
  /** Accessibility label override. */
  ariaEn?: string;
}

export const KEYPAD_TOKENS: readonly KeypadToken[] = [
  { label: "x", insert: "x" },
  { label: "y", insert: "y" },
  { label: "t", insert: "t" },
  { label: "x²", insert: "x^2" },
  { label: "x³", insert: "x^3" },
  { label: "π", insert: "pi", ariaEn: "pi constant" },
  { label: "e", insert: "e", ariaEn: "Euler constant" },
  { label: "√", insert: "sqrt()", caretBack: -1, ariaEn: "square root" },
  { label: "sin", insert: "sin()", caretBack: -1 },
  { label: "cos", insert: "cos()", caretBack: -1 },
  { label: "tan", insert: "tan()", caretBack: -1 },
  { label: "ln", insert: "ln()", caretBack: -1 },
  { label: "log", insert: "log()", caretBack: -1 },
  { label: "abs", insert: "abs()", caretBack: -1, ariaEn: "absolute value" },
  { label: "a/b", insert: "()", caretBack: -1, ariaEn: "fraction brackets" },
  { label: "(", insert: "(" },
  { label: ")", insert: ")" },
  { label: "^", insert: "^" },
  { label: "*", insert: "*" },
  { label: "/", insert: "/" },
  { label: "+", insert: "+" },
  { label: "-", insert: "-" },
  { label: "=", insert: "=" },
  { label: ".", insert: "." },
  { label: "7", insert: "7" },
  { label: "8", insert: "8" },
  { label: "9", insert: "9" },
  { label: "4", insert: "4" },
  { label: "5", insert: "5" },
  { label: "6", insert: "6" },
  { label: "1", insert: "1" },
  { label: "2", insert: "2" },
  { label: "3", insert: "3" },
  { label: "0", insert: "0" },
];

export interface MathKeypadProps {
  /** Ref to the controlled input; insertion happens at its caret. */
  inputRef: React.RefObject<HTMLInputElement | null>;
  /** Current value (controlled). */
  value: string;
  /** Applies the next input value after a key press. */
  onValueChange: (next: string) => void;
  keypadHint: string;
  keypadLabel: string;
  backspaceAria: string;
}

/** Computes the next value and caret for one token insertion. */
export function applyKeypadToken(
  value: string,
  token: KeypadToken,
  selectionStart: number | null,
): { next: string; caret: number } {
  const start = selectionStart ?? value.length;
  const head = value.slice(0, start);
  const tail = value.slice(start);
  const next = `${head}${token.insert}${tail}`;
  const caret = next.length + (token.caretBack ?? 0);
  return { next, caret };
}

export function MathKeypad({
  inputRef,
  value,
  onValueChange,
  keypadHint,
  keypadLabel,
  backspaceAria,
}: MathKeypadProps) {
  const { dir } = useLocale();

  const press = React.useCallback(
    (token: KeypadToken) => {
      const element = inputRef.current;
      const { next, caret } = applyKeypadToken(value, token, element?.selectionStart ?? null);
      onValueChange(next);
      requestAnimationFrame(() => {
        element?.focus();
        element?.setSelectionRange(caret, caret);
      });
    },
    [inputRef, onValueChange, value],
  );

  const backspace = React.useCallback(() => {
    const element = inputRef.current;
    const start = element?.selectionStart ?? value.length;
    if (start === 0 || value.length === 0) return;
    const next = value.slice(0, start - 1) + value.slice(start);
    onValueChange(next);
    requestAnimationFrame(() => {
      element?.focus();
      element?.setSelectionRange(start - 1, start - 1);
    });
  }, [inputRef, onValueChange, value]);

  return (
    <div
      className="rounded-xl border bg-muted/40 p-3"
      role="group"
      aria-label={keypadLabel}
      dir={dir}
    >
      <p className="mb-2 text-xs text-muted-foreground">{keypadHint}</p>
      <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-9">
        {KEYPAD_TOKENS.map((token) => (
          <Button
            key={token.label + token.insert}
            type="button"
            variant="outline"
            size="sm"
            className="h-9 min-w-0 px-1 font-mono"
            aria-label={token.ariaEn ?? token.label}
            onClick={() => press(token)}
          >
            {token.label}
          </Button>
        ))}
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="h-9 px-2"
          aria-label={backspaceAria}
          onClick={backspace}
        >
          <Delete className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
