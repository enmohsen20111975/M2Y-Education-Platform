import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { answeredProgress } from "@/lib/quiz-helpers";
import { cn } from "@/lib/utils";

export interface QuestionNavigatorProps {
  total: number;
  /** Zero-based current question index. */
  current: number;
  /** Zero-based indexes of answered questions. */
  answeredIndexes: number[];
  onJump: (index: number) => void;
  answeredLabel: string;
}

/** Answer-progress bar + jump palette (one numbered button per question). */
export function QuestionNavigator({
  total,
  current,
  answeredIndexes,
  onJump,
  answeredLabel,
}: QuestionNavigatorProps) {
  const answeredSet = new Set(answeredIndexes);

  return (
    <div className="w-full space-y-3">
      <div className="space-y-1.5">
        <Progress value={answeredProgress(answeredIndexes.length, total)} aria-label={answeredLabel} />
        <p className="text-xs text-muted-foreground">
          {answeredIndexes.length} / {total} {answeredLabel}
        </p>
      </div>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={answeredLabel}>
        {Array.from({ length: total }, (_, zeroBased) => {
          const isCurrent = zeroBased === current;
          const isAnswered = answeredSet.has(zeroBased);
          return (
            <Button
              key={zeroBased}
              type="button"
              variant={isCurrent ? "default" : isAnswered ? "secondary" : "outline"}
              className={cn("h-9 w-9 p-0 text-xs tabular-nums", isCurrent && "font-semibold")}
              onClick={() => onJump(zeroBased)}
              aria-current={isCurrent ? "step" : undefined}
              aria-label={`سؤال ${zeroBased + 1}`}
            >
              {zeroBased + 1}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
