import { LayoutDashboard } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

/** /dashboard skeleton — progress card + course rows, learner-first layout. */
export default function DashboardLoading() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="جارٍ تحميل لوحة التحكم / Loading the dashboard">
      <header className="space-y-3">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-80" />
      </header>
      <section className="grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((stat) => (
          <div key={stat} className="space-y-3 rounded-xl border border-border p-5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-2 w-full" />
          </div>
        ))}
      </section>
      <section className="space-y-4 rounded-xl border border-border p-5">
        <Skeleton className="h-6 w-52" />
        {[0, 1, 2].map((row) => (
          <div key={row} className="flex items-center gap-4">
            <Skeleton className="h-12 w-12 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-2 w-full" />
            </div>
            <Skeleton className="h-8 w-24 rounded-lg" />
          </div>
        ))}
      </section>
      <p className="sr-only">
        <LayoutDashboard className="h-4 w-4" aria-hidden="true" /> جارٍ تحميل لوحة التحكم / Loading the dashboard
      </p>
    </div>
  );
}
