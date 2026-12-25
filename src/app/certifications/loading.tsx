import { GraduationCap } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

/** /certifications hub skeleton — branded, RTL-friendly, instant perceived load. */
export default function CertificationsLoading() {
  return (
    <div className="space-y-10" aria-busy="true" aria-label="جارٍ تحميل أكاديمية الشهادات">
      <header className="space-y-3 text-center">
        <Skeleton className="mx-auto h-7 w-56 rounded-full" />
        <Skeleton className="mx-auto h-8 w-80" />
        <Skeleton className="mx-auto h-4 w-full max-w-2xl" />
        <Skeleton className="mx-auto h-4 w-3/4 max-w-xl" />
      </header>
      <div className="mx-auto flex w-fit gap-2">
        <Skeleton className="h-10 w-24 rounded-full" />
        <Skeleton className="h-10 w-40 rounded-full" />
        <Skeleton className="h-10 w-40 rounded-full" />
      </div>
      {[0, 1].map((track) => (
        <section key={track} className="space-y-5">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-xl" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-72" />
              <Skeleton className="h-3 w-56" />
            </div>
          </div>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {(track === 0 ? [0, 1, 2] : [0, 1]).map((card) => (
              <div key={card} className="space-y-3 rounded-xl border border-border p-5">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-6 w-20 rounded-full" />
                  <Skeleton className="h-6 w-24 rounded-full" />
                </div>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-10 w-full rounded-lg" />
              </div>
            ))}
          </div>
        </section>
      ))}
      <p className="sr-only">
        <GraduationCap className="h-4 w-4" aria-hidden="true" /> جارٍ التحميل
      </p>
    </div>
  );
}
