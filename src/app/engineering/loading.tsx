import { Calculator } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

/** /engineering hub skeleton — calculators grid with discipline chips. */
export default function EngineeringLoading() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="جارٍ تحميل الحاسبات الهندسية">
      <header className="space-y-3 text-center">
        <Skeleton className="mx-auto h-7 w-48 rounded-full" />
        <Skeleton className="mx-auto h-8 w-72" />
        <Skeleton className="mx-auto h-4 w-full max-w-2xl" />
      </header>
      <div className="flex flex-wrap justify-center gap-2">
        {["كهربائية", "ميكانيكية", "هيدروليكية", "اعتمادية"].map((chip) => (
          <Skeleton key={chip} className="h-9 w-28 rounded-full" />
        ))}
      </div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((tool) => (
          <div key={tool} className="space-y-3 rounded-xl border border-border p-5">
            <div className="flex items-center gap-2">
              <Skeleton className="h-9 w-9 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <div className="flex gap-2">
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
        ))}
      </div>
      <p className="sr-only">
        <Calculator className="h-4 w-4" aria-hidden="true" /> جارٍ تحميل الأدوات الهندسية
      </p>
    </div>
  );
}
