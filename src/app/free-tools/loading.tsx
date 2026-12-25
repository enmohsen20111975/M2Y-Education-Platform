import { Wrench } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

/** /free-tools hub skeleton — free lead-magnet tool cards. */
export default function FreeToolsLoading() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="جارٍ تحميل الأدوات المجانية">
      <header className="space-y-3 text-center">
        <Skeleton className="mx-auto h-7 w-44 rounded-full" />
        <Skeleton className="mx-auto h-8 w-80" />
        <Skeleton className="mx-auto h-4 w-full max-w-2xl" />
        <Skeleton className="mx-auto h-4 w-2/3 max-w-lg" />
      </header>
      <div className="grid gap-6 md:grid-cols-3">
        {[0, 1, 2].map((tool) => (
          <div key={tool} className="space-y-4 rounded-xl border border-border p-6">
            <Skeleton className="mx-auto h-12 w-12 rounded-xl" />
            <Skeleton className="mx-auto h-6 w-2/3" />
            <Skeleton className="mx-auto h-3 w-1/2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-4/6" />
            <Skeleton className="h-11 w-full rounded-lg" />
          </div>
        ))}
      </div>
      <p className="sr-only">
        <Wrench className="h-4 w-4" aria-hidden="true" /> جارٍ تحميل الأدوات المجانية
      </p>
    </div>
  );
}
