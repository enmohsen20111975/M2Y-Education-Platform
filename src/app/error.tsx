"use client";

import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

/**
 * Root error boundary (Wave W9 resilience): a polished commercial failure
 * screen in Arabic. Never leaks stack traces — only the generic message and
 * Next.js short digest id are shown, with instant recovery actions.
 */
export default function RootErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const digest = typeof error.digest === "string" ? error.digest : null;

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-12">
      <Card className="w-full border-destructive/30 shadow-lg">
        <CardContent className="space-y-6 p-8 text-center">
          <span
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive"
            aria-hidden="true"
          >
            <AlertTriangle className="h-8 w-8" />
          </span>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold">حدث خلل غير متوقع</h1>
            <p className="text-sm leading-7 text-muted-foreground">
              نعتذر عن الإزعاج — تعذر إكمال عرض هذه الصفحة. جرب إعادة المحاولة، وإذا استمرت المشكلة
              فأعد تحميل الصفحة الرئيسية. جميع تقدمك وبياناتك محفوظة بأمان.
            </p>
            <p className="text-sm leading-7 text-muted-foreground" dir="ltr" lang="en">
              Something went wrong. Please try again.
            </p>
          </div>
          {digest ? (
            <p className="mx-auto w-fit rounded-lg bg-muted px-3 py-1.5 font-mono text-xs text-muted-foreground" dir="ltr">
              ref: {digest}
            </p>
          ) : null}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button onClick={reset} className="gap-2">
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              إعادة المحاولة
            </Button>
            <Button asChild variant="outline" className="gap-2">
              <Link href="/">
                <Home className="h-4 w-4" aria-hidden="true" />
                الصفحة الرئيسية
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
