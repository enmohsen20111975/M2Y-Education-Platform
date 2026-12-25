import { Sigma } from "lucide-react";
import type { FormulaBlockContent } from "@/domains/certifications/content-schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MathFormula, MathText } from "@/components/shared/lesson/math-text";

/**
 * Vibrant textbook equation card: the formula rendered in display KaTeX,
 * a variable legend (symbol → meaning → unit) and an optional teacher note.
 */
export function FormulaBlock({ title, latex, variables, note }: FormulaBlockContent) {
  return (
    <Card className="overflow-hidden border-primary/30 shadow-sm">
      <CardHeader className="border-b border-primary/15 bg-primary/5 py-3">
        <CardTitle className="flex items-center gap-2 text-base text-primary">
          <Sigma className="h-4 w-4 shrink-0" aria-hidden="true" />
          <MathText>{title ?? "قانون أساسي"}</MathText>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        <div className="rounded-xl bg-muted/70 px-4 py-5">
          <MathFormula latex={latex} />
        </div>
        {variables && variables.length > 0 ? (
          <div className="overflow-hidden rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-muted/60 text-xs text-muted-foreground">
                <tr>
                  <th scope="col" className="px-3 py-2 text-start font-semibold">
                    الرمز
                  </th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold">
                    المعنى
                  </th>
                  <th scope="col" className="px-3 py-2 text-start font-semibold">
                    الوحدة
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {variables.map((variable, index) => (
                  <tr key={`${index}-${variable.symbol.slice(0, 16)}`} className="bg-card">
                    <td className="px-3 py-2 font-mono text-primary" dir="ltr">
                      <MathText>{variable.symbol}</MathText>
                    </td>
                    <td className="px-3 py-2 leading-6">
                      <MathText>{variable.meaning}</MathText>
                    </td>
                    <td className="px-3 py-2 text-muted-foreground">
                      <MathText>{variable.unit ?? "—"}</MathText>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
        {note ? (
          <p className="text-sm leading-7 text-muted-foreground">
            <MathText>{note}</MathText>
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
