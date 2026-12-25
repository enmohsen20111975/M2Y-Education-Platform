"use client";

import { Badge } from "@/components/ui/badge";

/**
 * Shared "partial preview" note shown on gated tabs when the caller is not
 * entitled (server returns the documented preview slices). No fake "full"
 * content — the note names exactly what was delivered vs what exists.
 */
export function PreviewNote({
  usedCount,
  totalCount,
  nounAr,
}: {
  usedCount: number;
  totalCount: number;
  nounAr: string;
}) {
  if (usedCount >= totalCount) return null;
  return (
    <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-7 text-amber-800">
      <Badge className="mr-2 bg-amber-500 text-white">عرض جزئي</Badge>
      تعرض حالياً {usedCount} من {totalCount} {nounAr}. اشتراك{" "}
      <span className="font-bold">CERTIFICATIONS</span> يفتح المحتوى كاملاً من هذا التبويب.
    </div>
  );
}
