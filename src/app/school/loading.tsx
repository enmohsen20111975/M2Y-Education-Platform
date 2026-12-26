import { BookOpen } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

/** /school hub skeleton — subject tracks with unit cards. */
export default function SchoolLoading() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="جارٍ تحميل منصة الثانوية / Loading the secondary platform">
      <header className="space-y-3 text-center">
        <Skeleton className="mx-auto h-7 w-40 rounded-full" />
        <Skeleton className="mx-auto h-8 w-72" />
        <Skeleton className="mx-auto h-4 w-full max-w-2xl" />
      </header>
      {["math", "physics"].map((subject) => (
        <section key={subject} className="space-y-4">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-xl" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-44" />
              <Skeleton className="h-3 w-64" />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((unit) => (
              <div key={unit} className="space-y-3 rounded-xl border border-border p-5">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-3 w-full" />
                <div className="flex gap-2">
                  <Skeleton className="h-6 w-20 rounded-full" />
                  <Skeleton className="h-6 w-24 rounded-full" />
                </div>
                <Skeleton className="h-10 w-full rounded-lg" />
              </div>
            ))}
          </div>
        </section>
      ))}
      <p className="sr-only">
        <BookOpen className="h-4 w-4" aria-hidden="true" /> جارٍ تحميل المنهج الدراسي / Loading the curriculum
      </p>
    </div>
  );
}
