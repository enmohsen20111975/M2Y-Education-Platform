import { ArrowDownWideNarrow, GitCompareArrows, ListTree, Repeat, Waypoints } from "lucide-react";
import type { DiagramBlockContent } from "@/domains/certifications/content-schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MathText } from "@/components/shared/lesson/math-text";
import { cn } from "@/lib/utils";

/**
 * Structured visual diagrams in four pedagogical variants (flow, comparison,
 * hierarchy, cycle) with crisp numbered nodes, connectors and a caption.
 */
type Variant = DiagramBlockContent["variant"];

const VARIANT_HEADINGS: Record<Variant, { icon: React.ReactNode; label: string }> = {
  flow: { icon: <Waypoints className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />, label: "مخطط انسيابي" },
  comparison: { icon: <GitCompareArrows className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />, label: "مقارنة" },
  hierarchy: { icon: <ListTree className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />, label: "تسلسل هرمي" },
  cycle: { icon: <Repeat className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />, label: "دورة" },
};

function NodeChip({
  node,
  index,
  className,
}: {
  node: DiagramBlockContent["nodes"][number];
  index: number;
  className?: string;
}) {
  return (
    <div className={cn("rounded-xl border bg-card p-3 text-center shadow-sm", className)}>
      <span
        className="mx-auto mb-2 flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary"
        aria-hidden="true"
      >
        {index + 1}
      </span>
      <p className="text-sm font-bold leading-6">
        <MathText>{node.label}</MathText>
      </p>
      {node.detail ? (
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          <MathText>{node.detail}</MathText>
        </p>
      ) : null}
    </div>
  );
}

function ConnectorLine({ vertical }: { vertical?: boolean }) {
  return vertical ? (
    <div className="mx-auto h-6 w-px bg-border" aria-hidden="true" />
  ) : (
    <div className="h-px min-w-6 flex-1 bg-border" aria-hidden="true" />
  );
}

function FlowLayout({ nodes }: { nodes: DiagramBlockContent["nodes"] }) {
  return (
    <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
      {nodes.map((node, index) => (
        <div key={node.id} className={cn("flex flex-col items-stretch gap-2 sm:flex-row sm:items-center", index > 0 && "sm:flex-1")}>
          {index > 0 ? <ConnectorLine /> : null}
          <div className="sm:max-w-44">
            <NodeChip node={node} index={index} className="h-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ComparisonLayout({ nodes }: { nodes: DiagramBlockContent["nodes"] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {nodes.map((node, index) => (
        <NodeChip key={node.id} node={node} index={index} className="h-full border-primary/25" />
      ))}
    </div>
  );
}

function HierarchyLayout({ nodes }: { nodes: DiagramBlockContent["nodes"] }) {
  const [root, ...children] = nodes;
  if (!root) return null;
  return (
    <div className="flex flex-col items-center">
      <div className="w-full max-w-xs">
        <NodeChip node={root} index={0} className="border-primary/40 bg-primary/5" />
      </div>
      {children.length > 0 ? (
        <>
          <ConnectorLine vertical />
          <div className="grid w-full gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {children.map((node, index) => (
              <NodeChip key={node.id} node={node} index={index + 1} className="h-full" />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

function CycleLayout({ nodes }: { nodes: DiagramBlockContent["nodes"] }) {
  return (
    <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
      {nodes.map((node, index) => (
        <div key={node.id} className={cn("flex flex-col items-stretch gap-2 sm:flex-row sm:items-center", index > 0 && "sm:flex-1")}>
          {index > 0 ? <ConnectorLine /> : null}
          <div className="sm:max-w-44">
            <NodeChip node={node} index={index} className="h-full" />
          </div>
        </div>
      ))}
      <Repeat className="mx-auto h-5 w-5 shrink-0 text-primary sm:ms-2" aria-hidden="true" />
    </div>
  );
}

export function DiagramBlock({ title, caption, variant, nodes }: DiagramBlockContent) {
  const heading = VARIANT_HEADINGS[variant];
  return (
    <Card className="overflow-hidden shadow-sm">
      <CardHeader className="py-3">
        <CardTitle className="flex flex-wrap items-center gap-2 text-base">
          {heading.icon}
          <MathText>{title}</MathText>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            {heading.label}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        <figure className="space-y-2">
          <div aria-label={title}>
            {variant === "flow" ? <FlowLayout nodes={nodes} /> : null}
            {variant === "comparison" ? <ComparisonLayout nodes={nodes} /> : null}
            {variant === "hierarchy" ? <HierarchyLayout nodes={nodes} /> : null}
            {variant === "cycle" ? <CycleLayout nodes={nodes} /> : null}
          </div>
          {caption ? (
            <figcaption className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <ArrowDownWideNarrow className="h-3.5 w-3.5 shrink-0 opacity-60" aria-hidden="true" />
              <MathText>{caption}</MathText>
            </figcaption>
          ) : null}
        </figure>
      </CardContent>
    </Card>
  );
}
