import { Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface SectionStateProps {
  waveLabel: string;
  title: string;
  description: string;
  plannedItems: string[];
}

/**
 * Explicit non-fake state card for modules scheduled in upcoming Waves (Constitution §11.6).
 */
export function SectionState({ waveLabel, title, description, plannedItems }: SectionStateProps) {
  return (
    <Card className="mx-auto max-w-3xl">
      <CardHeader>
        <div className="mb-2 flex items-center gap-2">
          <Layers className="h-5 w-5 text-primary" />
          <Badge variant="outline">{waveLabel}</Badge>
        </div>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="list-disc space-y-2 ps-5 text-sm text-muted-foreground">
          {plannedItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
