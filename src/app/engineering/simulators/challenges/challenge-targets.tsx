"use client";

import * as React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ChallengeGradingResult, ChallengeTarget } from "@/domains/engineering/simulators/challenges";

const COMPARATOR_LABELS_AR: Record<ChallengeTarget["comparator"], string> = {
  equals: "يساوي",
  atMost: "على الأكثر",
  atLeast: "على الأقل",
};

function formatNumber(value: number): string {
  return Number.isFinite(value) ? value.toLocaleString("ar", { maximumFractionDigits: 4 }) : "—";
}

/** Specs table: the required target next to the learner's measured value. */
export function ChallengeTargetsTable({
  targets,
  grading,
}: {
  targets: readonly ChallengeTarget[];
  grading: ChallengeGradingResult | null;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>القياس المطلوب</TableHead>
          <TableHead>المواصفة</TableHead>
          <TableHead>قياسك الحالي</TableHead>
          <TableHead className="text-center">الحالة</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {targets.map((target) => {
          const check = grading?.checks.find((entry) => entry.metricKey === target.metricKey);
          const passed = check?.passed ?? false;
          return (
            <TableRow key={target.metricKey}>
              <TableCell className="font-medium">{target.labelAr}</TableCell>
              <TableCell>
                <span className="tabular-nums">
                  {COMPARATOR_LABELS_AR[target.comparator]} {formatNumber(target.target)} {target.unit}
                  {target.comparator === "equals" ? ` ± ${target.tolerance}` : ""}
                </span>
              </TableCell>
              <TableCell className="tabular-nums">
                {check ? `${formatNumber(check.value)} ${target.unit}` : "— شغّل الدائرة —"}
              </TableCell>
              <TableCell className="text-center">
                {check ? (
                  <Badge
                    variant={passed ? "default" : "outline"}
                    className={passed ? "gap-1" : "gap-1 border-red-500/60 text-red-600"}
                  >
                    {passed ? (
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <XCircle className="h-3 w-3" aria-hidden="true" />
                    )}
                    {passed ? "محقق" : "غير محقق"}
                  </Badge>
                ) : (
                  <Badge variant="secondary">بانتظار القياس</Badge>
                )}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
