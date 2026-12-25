"use client";

import Link from "next/link";
import { BookOpenCheck, ClipboardList, FileSpreadsheet, Layers, LockKeyhole, Shapes, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Upgrade prompt for locked multi-certification content. The CERTIFICATIONS
 * product is shared across all 7 certifications, and its canonical payment
 * workflow (PENDING subscription verified manually by SUPER_ADMIN — no fake
 * auto-paid mock, Constitution §9) lives on the CMRP page; this card links
 * there instead of duplicating the payment flow.
 */
export function UpgradeCard({
  displayPriceAr,
  noteAr,
}: {
  displayPriceAr: string;
  noteAr?: string;
}) {
  const included = [
    { icon: BookOpenCheck, label: "كل الدروس المعمقة بأسلوب المدرس المحترف" },
    { icon: ClipboardList, label: "بنك الامتحان الكامل بشرح مفصل ومراجع" },
    { icon: Layers, label: "بطاقات المراجعة التفاعلية كاملة" },
    { icon: Shapes, label: "مرجع المعادلات ودراسات الحالة" },
    { icon: FileSpreadsheet, label: "الملخصات السريعة لمراجعة ما قبل الامتحان" },
  ];

  return (
    <Card className="border-primary/40 shadow-md">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <LockKeyhole className="h-4 w-4 text-primary" aria-hidden="true" /> افتح الحزمة الكاملة —
          اشتراك CERTIFICATIONS
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="space-y-2 text-sm leading-7 text-muted-foreground">
          {included.map((item) => (
            <li key={item.label} className="flex items-center gap-2">
              <item.icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              {item.label}
            </li>
          ))}
        </ul>
        {noteAr ? (
          <p className="rounded-lg bg-muted/50 px-4 py-3 text-sm leading-7 text-muted-foreground">{noteAr}</p>
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Badge variant="secondary" className="gap-1 text-sm">
            <Wallet className="h-3.5 w-3.5" aria-hidden="true" /> {displayPriceAr}
          </Badge>
          <Button asChild>
            <Link href="/certifications/cmrp">اطلب تفعيل الوصول الآن</Link>
          </Button>
        </div>
        <p className="text-xs leading-6 text-muted-foreground">
          يتم تفعيل الوصول بعد مراجعة طلب الدفع يدوياً من فريق M2Y — اشتراك واحد CERTIFICATIONS يفتح
          كل الشهادات المتاحة في الأكاديمية.
        </p>
      </CardContent>
    </Card>
  );
}
