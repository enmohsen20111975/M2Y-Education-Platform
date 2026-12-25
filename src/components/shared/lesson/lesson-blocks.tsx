import { AlertTriangle, CheckCircle2, Info, Lightbulb } from "lucide-react";
import type { LessonBlock } from "@/domains/certifications/content-schema";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Pure lesson-body renderer — maps canonical LessonBlock JSON to semantic,
 * RTL-friendly markup. No hooks, no state: safe in server or client trees.
 */

const CALLOUT_ICONS: Record<"info" | "warning" | "tip", React.ReactNode> = {
  info: <Info className="h-4 w-4" aria-hidden="true" />,
  warning: <AlertTriangle className="h-4 w-4" aria-hidden="true" />,
  tip: <Lightbulb className="h-4 w-4" aria-hidden="true" />,
};

function KeyPointsBlock({ items }: { items: readonly string[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">أهم النقاط</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2 text-sm">
          {items.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span className="leading-7">{item}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function CalloutBlock({ variant, title, text }: { variant: "info" | "warning" | "tip"; title?: string; text: string }) {
  return (
    <Alert>
      {CALLOUT_ICONS[variant]}
      {title ? <AlertTitle className="font-bold">{title}</AlertTitle> : null}
      <AlertDescription className="leading-7 text-foreground/90">{text}</AlertDescription>
    </Alert>
  );
}

export function LessonBlocks({ blocks }: { blocks: LessonBlock[] }) {
  return (
    <div className="space-y-4">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "heading":
            return block.level === 2 ? (
              <h2 key={index} className="mt-8 text-xl font-bold">
                {block.text}
              </h2>
            ) : (
              <h3 key={index} className="mt-6 text-lg font-semibold">
                {block.text}
              </h3>
            );
          case "paragraph":
            return (
              <p key={index} className="leading-8 text-foreground/90">
                {block.text}
              </p>
            );
          case "list": {
            const items = block.items.map((item) => (
              <li key={item} className="leading-7">
                {item}
              </li>
            ));
            return block.ordered ? (
              <ol key={index} className="list-decimal space-y-1.5 ps-6">
                {items}
              </ol>
            ) : (
              <ul key={index} className="list-disc space-y-1.5 ps-6">
                {items}
              </ul>
            );
          }
          case "callout":
            return <CalloutBlock key={index} variant={block.variant} title={block.title} text={block.text} />;
          case "key-points":
            return <KeyPointsBlock key={index} items={block.items} />;
          default:
            return null;
        }
      })}
    </div>
  );
}
