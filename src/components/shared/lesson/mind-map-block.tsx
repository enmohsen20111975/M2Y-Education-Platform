import { Network } from "lucide-react";
import type { MindMapBlockContent } from "@/domains/certifications/content-schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MathText } from "@/components/shared/lesson/math-text";
import { cn } from "@/lib/utils";

/**
 * Visual conceptual mind map: a root node, an SVG trunk connector, and
 * color-coded branches with their child concepts as connected chips.
 */
type BranchColor = NonNullable<MindMapBlockContent["branches"][number]["color"]>;

const BRANCH_STYLES: Record<BranchColor, { pill: string; bar: string; chip: string; stroke: string }> = {
  emerald: {
    pill: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    bar: "bg-emerald-500",
    chip: "border-emerald-500/30 bg-emerald-500/5",
    stroke: "stroke-emerald-500",
  },
  blue: {
    pill: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
    bar: "bg-sky-500",
    chip: "border-sky-500/30 bg-sky-500/5",
    stroke: "stroke-sky-500",
  },
  amber: {
    pill: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    bar: "bg-amber-500",
    chip: "border-amber-500/30 bg-amber-500/5",
    stroke: "stroke-amber-500",
  },
  violet: {
    pill: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
    bar: "bg-violet-500",
    chip: "border-violet-500/30 bg-violet-500/5",
    stroke: "stroke-violet-500",
  },
  rose: {
    pill: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
    bar: "bg-rose-500",
    chip: "border-rose-500/30 bg-rose-500/5",
    stroke: "stroke-rose-500",
  },
};

const BRANCH_ORDER: BranchColor[] = ["emerald", "blue", "amber", "violet", "rose"];

function branchColor(index: number, requested?: BranchColor): BranchColor {
  return requested ?? BRANCH_ORDER[index % BRANCH_ORDER.length];
}

export function MindMapBlock({ title, root, branches }: MindMapBlockContent) {
  return (
    <Card className="overflow-hidden shadow-sm">
      <CardHeader className="py-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Network className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <MathText>{title}</MathText>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="flex flex-col items-center" role="img" aria-label={title}>
          <div className="rounded-full bg-primary px-5 py-2 text-center text-sm font-bold text-primary-foreground shadow-md">
            <MathText>{root}</MathText>
          </div>
          <svg viewBox="0 0 24 28" className="h-7 w-6 text-border" aria-hidden="true">
            <path d="M12 0 V28" className="stroke-current" strokeWidth="2" fill="none" />
          </svg>
          <ul className="w-full space-y-3">
            {branches.map((branch, index) => {
              const color = branchColor(index, branch.color);
              const style = BRANCH_STYLES[color];
              return (
                <li key={`branch-${index}-${branch.label.slice(0, 16)}`} className="relative ps-8">
                  <svg
                    viewBox="0 0 32 32"
                    className={cn("absolute start-0 top-1/2 h-8 w-8 -translate-y-1/2", style.stroke)}
                    aria-hidden="true"
                  >
                    <path d="M0 4 H18 C24 4 24 10 30 16" className="stroke-current" strokeWidth="2" fill="none" />
                    <circle cx="30" cy="16" r="2.5" className="fill-current stroke-none" />
                  </svg>
                  <div className={cn("rounded-xl border bg-card p-3 shadow-sm", style.chip)}>
                    <span className={cn("inline-block rounded-full px-3.5 py-1 text-sm font-bold", style.pill)}>
                      <MathText>{branch.label}</MathText>
                    </span>
                    {branch.children.length > 0 ? (
                      <ul className="mt-2 flex flex-wrap gap-1.5">
                        {branch.children.map((child, childIndex) => (
                          <li
                            key={`child-${childIndex}-${child.slice(0, 16)}`}
                            className={cn("rounded-lg border bg-background px-2.5 py-1 text-xs leading-5", style.chip)}
                          >
                            <MathText>{child}</MathText>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
