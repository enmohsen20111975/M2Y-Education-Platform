import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface QuestionCardProps {
  /** Zero-based position within the question set (informational). */
  index: number;
  total: number;
  /** Unique radio group name, e.g. `question-${id}` (uniqueness owned by caller). */
  inputName: string;
  text: string;
  options: readonly string[];
  pillarLabel?: string;
  selected: number | undefined;
  onSelect: (optionIndex: number) => void;
  /** Display header, e.g. "سؤال ٣ / ٣٠". */
  questionLabel: string;
  /** Optional custom pillar node; defaults to an outline Badge from pillarLabel. */
  pillarNode?: React.ReactNode;
}

export function QuestionCard({
  text,
  options,
  pillarLabel,
  selected,
  onSelect,
  questionLabel,
  pillarNode,
  inputName,
}: QuestionCardProps) {
  const pillar = pillarNode ?? (pillarLabel ? <Badge variant="outline">{pillarLabel}</Badge> : null);

  return (
    <Card>
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 space-y-0">
        <p className="text-sm font-medium text-muted-foreground">{questionLabel}</p>
        {pillar}
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-base font-medium leading-7">{text}</p>
        <div role="radiogroup" aria-label={questionLabel} className="grid gap-2">
          {options.map((option, optionIndex) => {
            const checked = selected === optionIndex;
            const inputId = `${inputName}-option-${optionIndex}`;
            return (
              <div
                key={optionIndex}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors hover:bg-accent/40",
                  checked && "border-primary bg-accent/60",
                )}
              >
                <input
                  id={inputId}
                  type="radio"
                  name={inputName}
                  value={optionIndex}
                  checked={checked}
                  onChange={() => onSelect(optionIndex)}
                  className="peer mt-1 h-4 w-4 shrink-0 accent-primary"
                />
                <Label
                  htmlFor={inputId}
                  className="cursor-pointer font-normal leading-6 peer-checked:text-foreground"
                >
                  {option}
                </Label>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
