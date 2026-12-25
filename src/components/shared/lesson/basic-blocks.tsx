import { AlertTriangle, CheckCircle2, Info, Lightbulb } from "lucide-react";
import type { LessonBlock } from "@/domains/certifications/content-schema";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MathText } from "@/components/shared/lesson/math-text";

/**
 * Canonical text-block renderers (heading / paragraph / list / callout /
 * key-points). Every string flows through MathText for KaTeX math and
 * BiDi-isolated Latin tokens — zero raw LaTeX, zero flipped punctuation.
 */

const CALLOUT_ICONS: Record<"info" | "warning" | "tip", React.ReactNode> = {
  info: <Info className="h-4 w-4" aria-hidden="true" />,
  warning: <AlertTriangle className="h-4 w-4" aria-hidden="true" />,
  tip: <Lightbulb className="h-4 w-4" aria-hidden="true" />,
};

export function HeadingBlock({ text, level }: { text: string; level: 2 | 3 }) {
  return level === 2 ? (
    <h2 className="mt-8 text-xl font-bold">
      <MathText>{text}</MathText>
    </h2>
  ) : (
    <h3 className="mt-6 text-lg font-semibold">
      <MathText>{text}</MathText>
    </h3>
  );
}

export function ParagraphBlock({ text }: { text: string }) {
  return (
    <p className="leading-8 text-foreground/90">
      <MathText>{text}</MathText>
    </p>
  );
}

export function ListBlock({ items, ordered }: { items: readonly string[]; ordered?: boolean }) {
  const nodes = items.map((item, index) => (
    <li key={`${index}-${item.slice(0, 24)}`} className="leading-7">
      <MathText>{item}</MathText>
    </li>
  ));
  return ordered ? (
    <ol className="list-decimal space-y-1.5 ps-6">{nodes}</ol>
  ) : (
    <ul className="list-disc space-y-1.5 ps-6">{nodes}</ul>
  );
}

export function CalloutBlock({
  variant,
  title,
  text,
}: {
  variant: "info" | "warning" | "tip";
  title?: string;
  text: string;
}) {
  return (
    <Alert>
      {CALLOUT_ICONS[variant]}
      {title ? (
        <AlertTitle className="font-bold">
          <MathText>{title}</MathText>
        </AlertTitle>
      ) : null}
      <AlertDescription className="leading-7 text-foreground/90">
        <MathText>{text}</MathText>
      </AlertDescription>
    </Alert>
  );
}

export function KeyPointsBlock({ items }: { items: readonly string[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">أهم النقاط</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2 text-sm">
          {items.map((item, index) => (
            <li key={`${index}-${item.slice(0, 24)}`} className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span className="leading-7">
                <MathText>{item}</MathText>
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

export type BasicLessonBlock = Extract<LessonBlock, { type: "heading" | "paragraph" | "list" | "callout" | "key-points" }>;
