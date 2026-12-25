"use client";

import { Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatTimeRemaining } from "@/lib/quiz-helpers";
import { cn } from "@/lib/utils";

export interface QuizTimerProps {
  secondsLeft: number;
  label: string;
  /** Below this threshold the badge switches to destructive tones + aria-live. */
  lowThresholdSeconds?: number;
}

export function QuizTimer({ secondsLeft, label, lowThresholdSeconds = 60 }: QuizTimerProps) {
  const isLow = secondsLeft <= lowThresholdSeconds;
  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-1.5 tabular-nums",
        isLow && "border-destructive/50 bg-destructive/10 text-destructive [&>svg]:text-destructive",
      )}
      aria-live={isLow ? "polite" : undefined}
    >
      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{label}</span>
      <span className="font-semibold">{formatTimeRemaining(secondsLeft)}</span>
    </Badge>
  );
}
