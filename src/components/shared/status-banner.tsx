import { AlertTriangle, CheckCircle2, Inbox, Loader2, Lock, ShieldX } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * Canonical explicit-state banner (Constitution §11.6: no fake data — missing
 * data always renders an explicit state). Domain-agnostic by design.
 */
export type StatusState = "loading" | "empty" | "error" | "forbidden" | "unauthenticated" | "success";

export interface StatusBannerProps {
  state: StatusState;
  title?: string;
  message?: string;
  /** Optional action area (e.g. a login link or retry button). */
  action?: React.ReactNode;
  className?: string;
}

const STATE_TONE: Record<StatusState, string> = {
  loading: "text-foreground",
  empty: "text-foreground",
  error: "border-destructive/40 text-destructive [&>svg]:text-destructive",
  forbidden: "border-destructive/40 text-destructive [&>svg]:text-destructive",
  unauthenticated: "border-amber-500/40 text-amber-700 dark:text-amber-400 [&>svg]:text-amber-600",
  success: "border-primary/40 text-primary [&>svg]:text-primary",
};

const DEFAULT_TITLES: Record<StatusState, string> = {
  loading: "جارٍ التحميل...",
  empty: "لا توجد بيانات للعرض بعد",
  error: "حدث خطأ غير متوقع",
  forbidden: "غير مصرح بالوصول",
  unauthenticated: "سجّل الدخول للمتابعة",
  success: "تم بنجاح",
};

const DEFAULT_MESSAGES: Record<StatusState, string> = {
  loading: "",
  empty: "",
  error: "حاول مرة أخرى، وإذا استمر الخطأ تواصل مع الدعم.",
  forbidden: "هذا المحتوى يتطلب اشتراكاً موثقاً.",
  unauthenticated: "تحتاج إلى حساب موحد للوصول إلى هذا القسم.",
  success: "",
};

function StateIcon({ state }: { state: StatusState }) {
  switch (state) {
    case "loading":
      return <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />;
    case "empty":
      return <Inbox className="h-4 w-4" aria-hidden="true" />;
    case "error":
      return <AlertTriangle className="h-4 w-4" aria-hidden="true" />;
    case "forbidden":
      return <Lock className="h-4 w-4" aria-hidden="true" />;
    case "unauthenticated":
      return <ShieldX className="h-4 w-4" aria-hidden="true" />;
    case "success":
      return <CheckCircle2 className="h-4 w-4" aria-hidden="true" />;
  }
}

export function StatusBanner({ state, title, message, action, className }: StatusBannerProps) {
  return (
    <Alert className={cn(STATE_TONE[state], className)} role={state === "error" || state === "forbidden" ? "alert" : undefined}>
      <StateIcon state={state} />
      <AlertTitle>{title ?? DEFAULT_TITLES[state]}</AlertTitle>
      {(message ?? DEFAULT_MESSAGES[state]) ? (
        <AlertDescription className="text-current/90">{message ?? DEFAULT_MESSAGES[state]}</AlertDescription>
      ) : null}
      {action ? <div className="mt-2 flex flex-wrap items-center gap-2">{action}</div> : null}
    </Alert>
  );
}

/**
 * Loading skeleton block used with StatusBanner so pages have one canonical
 * loading presentation (cards skeleton grid).
 */
export function StatusLoadingBlock({ rows = 3, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn("space-y-3", className)} aria-busy="true" aria-live="polite">
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton key={index} className="h-16 w-full" />
      ))}
    </div>
  );
}
