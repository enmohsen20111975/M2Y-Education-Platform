import { Languages } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ContentLanguageMode } from "@/domains/certifications/language-profile-copy";
import { CONTENT_LANGUAGE_BADGES } from "@/domains/certifications/language-profile-copy";

/**
 * Content Language Transparency Badge (Wave S1-Chrome): every certification
 * surface declares the real language depth of its pack — عربي + إنجليزي /
 * ثنائي اللغة / مرجع إنجليزي بشرح عربي — computed from the on-disk content by
 * the language-profile engine (never declared statically, never faked).
 * Pure presentational component, importing ONLY the fs-free leaf copy module:
 * safe in server and client trees.
 */

const MODE_STYLES: Record<ContentLanguageMode, string> = {
  "ar-primary": "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  bilingual: "border-violet-500 bg-violet-500/10 text-violet-700 dark:text-violet-400",
  "en-ref": "border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-400",
};

export function ContentLanguageBadge({
  mode,
  className = "",
}: {
  mode: ContentLanguageMode;
  className?: string;
}) {
  const spec = CONTENT_LANGUAGE_BADGES[mode];
  return (
    <Badge
      variant="outline"
      className={`gap-1 font-medium ${MODE_STYLES[mode]} ${className}`}
      title={spec.descriptionAr}
      aria-label={`لغة المحتوى: ${spec.labelAr} — ${spec.descriptionAr}`}
    >
      <Languages className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{spec.labelAr}</span>
    </Badge>
  );
}
