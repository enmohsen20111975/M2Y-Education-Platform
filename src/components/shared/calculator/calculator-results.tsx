import {
  formatOutputRow,
  type CalculatorResult,
} from "@/lib/calculator-helpers";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

/** Calculator output presentation: result rows + canonical equations table. */
export function CalculatorResults({ result }: { result: CalculatorResult }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">النتائج</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-2">
          {result.outputs.map((output) => {
            const row = formatOutputRow(output);
            return (
              <div
                key={output.key}
                className="flex flex-wrap items-baseline justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2"
              >
                <span className="text-sm text-muted-foreground">{row.labelAr}</span>
                <span className="font-semibold tabular-nums">{row.display}</span>
              </div>
            );
          })}
        </div>

        {result.equations.length > 0 ? (
          <div className="rounded-xl border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>المعادلة</TableHead>
                  <TableHead>التعويض</TableHead>
                  <TableHead>النتيجة</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.equations.map((equation, index) => (
                  <TableRow key={`${equation.formula}-${index}`}>
                    <TableCell className="font-mono text-xs" dir="ltr">
                      {equation.formula}
                    </TableCell>
                    <TableCell className="font-mono text-xs" dir="ltr">
                      {equation.substituted}
                    </TableCell>
                    <TableCell className="font-mono text-xs tabular-nums" dir="ltr">
                      {equation.result ?? "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
