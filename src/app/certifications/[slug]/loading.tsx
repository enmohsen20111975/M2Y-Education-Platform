import { BadgeCheck } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

/** /certifications/[slug] skeleton — hero + 7-tab shell + panel placeholders. */
export default function CertificationDetailLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="جارٍ تحميل الشهادة">
      <header className="space-y-3">
        <div className="flex items-center gap-2">
          <Skeleton className="h-7 w-24 rounded-full" />
          <Skeleton className="h-7 w-36 rounded-full" />
        </div>
        <Skeleton className="h-9 w-2/3" />
        <Skeleton className="h-4 w-1/2" dir="ltr" />
        <Skeleton className="h-4 w-full max-w-3xl" />
        <Skeleton className="h-4 w-5/6 max-w-2xl" />
      </header>

      <div className="rounded-xl border border-border p-5">
        <Skeleton className="h-6 w-56" />
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
        </div>
      </div>

      <div className="space-y-4">
        <div role="tablist" aria-label="تبويبات الشهادة" className="flex flex-wrap gap-1">
          {["نظرة عامة", "الدروس", "الامتحان", "البطاقات", "المعادلات", "دراسات الحالة", "ملخصات سريعة"].map(
            (tab) => (
              <Skeleton key={tab} className="h-9 w-28 rounded-md" />
            ),
          )}
        </div>
        <p className="sr-only">
          <BadgeCheck className="h-4 w-4" aria-hidden="true" /> جارٍ تحميل تبويبات الشهادة
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          {[0, 1, 2, 3].map((module) => (
            <div key={module} className="space-y-3 rounded-xl border border-border p-4">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-5/6" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
